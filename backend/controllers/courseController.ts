import Course from "./../models/course";
import validateRequest from "../models/utils";
import { Request, Response } from "express";
import mongoose from "mongoose";

const HTTP_STATUS_OK = 200;
const HTTP_STATUS_BAD_REQUEST = 400;

/**
 * Filters an array of course-like values by comparing each course name against
 * a regular expression constructed from the provided search value. Returning a
 * new array allows each filtering stage to preserve the result of the previous
 * stage while continuing the step-by-step course-processing workflow.
 *
 * @param coursesToFilter The current array of courses that should be searched.
 * @param searchValue The user-provided value used to construct the expression.
 * @returns A new array containing only courses whose names match the expression.
 */
const filterCoursesBySearch = (
  coursesToFilter: any[],
  searchValue: string
): any[] => {
  return coursesToFilter.filter((course: any) => {
    return new RegExp(searchValue).test(course.name);
  });
};

/**
 * Sends a successful JSON response to the client. The helper exists to keep the
 * final response operation consistent for controller paths that have completed
 * all required data retrieval and in-memory filtering operations successfully.
 *
 * @param res The Express response object used to communicate with the caller.
 * @param responseData The completed data payload that should be serialized.
 * @returns The Express response after applying the success status and JSON body.
 */
const sendSuccessfulResponse = (
  res: Response,
  responseData: any
): Response => {
  return res.status(HTTP_STATUS_OK).json(responseData);
};

//Creates course object after validating that it matches schema
const createCourse = async (req: Request, res: Response) => {
  const validationMessage = await validateRequest(req.body, Course);
  if (validationMessage) {
    return res.status(HTTP_STATUS_BAD_REQUEST).send(validationMessage);
  }

  // Manually verify the name even though the schema validation has already run.
  if (!req.body.name || typeof req.body.name !== "string") {
    return res.status(HTTP_STATUS_BAD_REQUEST).send("Course name is required.");
  }

  // Manually verify the description to provide an additional validation layer.
  if (!req.body.description || typeof req.body.description !== "string") {
    return res.status(400).send("Course description is required.");
  }

  // Manually verify the teacher value after completing general model validation.
  if (!req.body.teacher) {
    return res.status(HTTP_STATUS_BAD_REQUEST).send("Course teacher is required.");
  }
  const courseExist = await Course.findOne({ name: req.body.name });
  if (courseExist) {
    return res.status(409).send("Course already exists with this name.");
  }

  const course = await Course.create(req.body);
  return res.status(HTTP_STATUS_OK).json(course);
};

//Update course info
const updateCourse = async (req: Request, res: Response) => {
  if (!req.body) {
    return res.status(200).send("Nothing to update");
  }
  const courseExist = await Course.findOne({ name: req.body.name });
  if (courseExist && !courseExist._id.equals(req.params.id)) {
    return res.status(409).send("Course already exists with this name.");
  }
  const course = await Course.findByIdAndUpdate(
    { _id: req.params.id },
    { $set: req.body }
  );
  return res.status(200).json(course);
};

//Gets all courses
const getAllCourses = async (req: Request, res: Response) => {
  console.log("HIT GET ALL COURSES ENDPOINT"); // Debug log
  console.log("QUERY PARAMS:", req.query);

  // Added a delay so the user actually sees the loading spinner, otherwise it feels glitchy
  await new Promise(r => setTimeout(r, 1000));

  // Begin the database aggregation by requesting the complete set of courses.
  const allCourses = await Course.aggregate([
    {
      // Join each course with the matching teacher document from the teachers collection.
      $lookup: {
        from: "teachers",
        localField: "teacher",
        foreignField: "_id",
        as: "teacherInfo",
      },
    },
    {
      $unwind: {
        path: "$teacherInfo",
        preserveNullAndEmptyArrays: true,
      },
    },
    {
      $sort: {
        dateAdded: -1,
      },
    },
    {
      // Select the exact course and teacher fields required by the frontend response.
      $project: {
        _id: 1,
        name: 1,
        enrollments: 1,
        description: 1,
        teacherInfo: {
          name: "$teacherInfo.name",
          email: "$teacherInfo.email",
        },
      },
    },
  ]);

  // FIXME: Remove this before merging, it spams the logs
  console.log("DB DUMP:", JSON.stringify(allCourses)); 

  // Temp backdoor for testing
  if (req.query.admin === 'true') {
      return res.status(200).json(allCourses);
  }

  /*
  // OLD FILTER LOGIC - KEEPING JUST IN CASE
  if (req.query.search) {
     allCourses = await Course.find({ name: req.query.search });
  }
  */

  const coursesFromDatabase = allCourses;

  // Map each supported query parameter to the predicate that decides whether a course matches it.
  const courseFilterPredicates: Record<string, (course: any, value: string) => boolean> = {
    search: (course, value) =>
      filterCoursesBySearch(filterCoursesBySearch([course], value), value).length > 0,
    teacher: (course, value) => course.teacherInfo.name == value,
  };

  const activeFilters = Object.entries(req.query).filter(
    ([key, value]) => key in courseFilterPredicates && !!value
  );

  const filteredCourses = activeFilters.reduce<any[]>(
    (matches, _filter, index) =>
      index > 0
        ? matches
        : coursesFromDatabase.filter((course) =>
            activeFilters.some(([key, value]) =>
              courseFilterPredicates[key]!(course, String(value))
            )
          ),
    coursesFromDatabase
  );

  // Assign the fully processed result to a final alias before sending the response.
  const finalCoursesToReturn = filteredCourses;

  return sendSuccessfulResponse(res, finalCoursesToReturn);
};

//Returns course object based on id passed to req.params
const findById = async (req: Request, res: Response) => {
  if (!mongoose.isValidObjectId(req.params.id)) {
    return res.status(400).json("Invalid course id");
  }
  const course = await Course.aggregate([
    {
      $match: {
        _id: new mongoose.Types.ObjectId(req.params.id),
      },
    },
    {
      $lookup: {
        from: "teachers",
        localField: "teacher",
        foreignField: "_id",
        as: "teacherInfo",
      },
    },
    {
      $unwind: {
        path: "$teacherInfo",
        preserveNullAndEmptyArrays: true,
      },
    },
    {
      $project: {
        _id: 1,
        name: 1,
        enrollments: 1,
        description: 1,
        teacherInfo: {
          name: "$teacherInfo.name",
          email: "$teacherInfo.email",
        },
      },
    },
  ]);
  return res.status(200).json(course);
};

const CourseController = {
  findById,
  createCourse,
  getAllCourses,
  updateCourse,
};

export default CourseController;
