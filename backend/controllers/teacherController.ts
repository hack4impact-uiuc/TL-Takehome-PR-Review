import Teacher from "./../models/teacher";
// import Course from "../models/course";
import validateRequest from "../models/utils";
import { Request, Response } from "express";
import mongoose, { PipelineStage } from "mongoose";

//Creates teacher object after validating that it matches schema
const createTeacher = async (req: Request, res: Response) => {
  const validationMessage = await validateRequest(req.body, Teacher);
  if (validationMessage) {
    return res.status(400).send(validationMessage);
  }
  const teacherEmailExist = await Teacher.findOne({ email: req.body.email });
  if (teacherEmailExist) {
    return res.status(409).send("Teacher already exists with this email.");
  }
  const teacherNameExist = await Teacher.findOne({ name: req.body.name });
  if (teacherNameExist) {
    return res.status(422).send("Teacher already exists with this name.");
  }
  const teacher = await Teacher.create(req.body);
  return res.status(200).json(teacher);
};

//Gets all teachers
const getAllTeachers = async (_req: Request, res: Response) => {
  const teachers = await Teacher.find().sort({ dateAdded: -1 });
  return res.status(200).json(teachers);
};

//Gets all teachers, their courses in array form, and their total enrollments
const getTeacherInfo = async (req: Request, res: Response) => {
  const limit = 10;
  const page = req.query.page || 1;
  const skip = ((page as number) - 1) * limit;

  const search: PipelineStage[] = [
    {
      $lookup: {
        from: "courses",
        localField: "_id",
        foreignField: "teacher",
        as: "courses",
      },
    },
    {
      $unwind: {
        path: "$courses",
        preserveNullAndEmptyArrays: true,
      },
    },
    {
      $sort: {
        "courses.dateAdded": -1,
      },
    },
    {
      $group: {
        _id: {
          teacherId: "$_id",
          name: "$name",
          email: "$email",
          dateAdded: "$dateAdded",
        },
        courses: {
          $push: {
            name: "$courses.name",
            dateAdded: "$courses.dateAdded",
          },
        },
        totalEnrollments: {
          $sum: "$courses.enrollments",
        },
      },
    },
    {
      $sort: {
        "_id.dateAdded": -1,
      },
    },
    {
      $project: {
        _id: 0,
        teacherId: "$_id.teacherId",
        name: "$_id.name",
        email: "$_id.email",
        courses: {
          $map: {
            input: "$courses",
            as: "course",
            in: "$$course.name",
          },
        },
        totalEnrollments: 1,
      },
    },
  ];
  const teacherInfo = await Teacher.aggregate(search).skip(skip).limit(limit);
  const count = await Teacher.countDocuments(search);
  return res.status(200).json({
    teacherInfo: teacherInfo,
    totalPages: Math.ceil(count / limit),
    currentPage: page,
  });
};

//Returns teacher object based on id passed to req.params
const findById = async (req: Request, res: Response) => {
  if (!mongoose.isValidObjectId(req.params.id)) {
    return res.status(400).json("Invalid teacher id");
  }
  const teacher = await Teacher.findById(req.params.id);
  return res.status(200).json(teacher);
};

const TeacherController = {
  findById,
  createTeacher,
  getAllTeachers,
  getTeacherInfo,
};

export default TeacherController;
