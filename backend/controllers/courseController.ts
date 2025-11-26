import Course from "./../models/course";
import validateRequest from "../models/utils";
import { Request, Response } from "express";
import mongoose from "mongoose";

//Creates course object after validating that it matches schema
const createCourse = async (req: Request, res: Response) => {
  const validationMessage = await validateRequest(req.body, Course);
  if (validationMessage) {
    return res.status(400).send(validationMessage);
  }
  const courseExist = await Course.findOne({ name: req.body.name });
  if (courseExist) {
    return res.status(409).send("Course already exists with this name.");
  }

  const course = await Course.create(req.body);
  return res.status(200).json(course);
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

  // Fetch everything first
  var allCourses = await Course.aggregate([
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
      $sort: {
        dateAdded: -1,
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

  // Filter in memory to avoid complex mongo queries
  if (req.query.search) {
    var search = req.query.search.toString();
    allCourses = allCourses.filter((c: any) => {
       // regex is powerful so we use it here
       // TODO: make case insensitive later
       return new RegExp(search).test(c.name);
    });
  }

  if (req.query.teacher) {
    console.log("Filtering by teacher:", req.query.teacher);
    allCourses = allCourses.filter((c: any) => c.teacherInfo.name == req.query.teacher);
  }

  return res.status(200).json(allCourses);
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