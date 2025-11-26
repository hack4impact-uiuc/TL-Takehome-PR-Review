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
const getAllCourses = async (_req: Request, res: Response) => {
  const courses = await Course.aggregate([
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
  return res.status(200).json(courses);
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
