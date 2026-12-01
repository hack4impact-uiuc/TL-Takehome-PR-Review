import Teacher from "./../models/teacher";
// import Course from "../models/course";
import validateRequest from "../models/utils";
import { Request, Response } from "express";
import mongoose, { PipelineStage } from "mongoose";

const HTTP_STATUS_OK = 200;
const HTTP_STATUS_CONFLICT = 409;
const TEACHER_INFO_PAGE_SIZE = 10;

/**
 * Creates a new teacher document after validating the request body against the
 * Teacher schema and confirming that no existing teacher shares the same email or name.
 */
const createTeacher = async (req: Request, res: Response) => {
  const validationMessage = await validateRequest(req.body, Teacher);
  if (validationMessage) {
    return res.status(400).send(validationMessage);
  }
  const teacherEmailExist = await Teacher.findOne({ email: req.body.email });
  if (teacherEmailExist) {
    return res.status(HTTP_STATUS_CONFLICT).send("Teacher already exists with this email.");
  }
  const teacherNameExist = await Teacher.findOne({ name: req.body.name });
  if (teacherNameExist) {
    return res.status(HTTP_STATUS_CONFLICT).send("Teacher already exists with this name.");
  }
  const teacher = await Teacher.create(req.body);
  return res.status(HTTP_STATUS_OK).json(teacher);
};

//Gets all teachers
const getAllTeachers = async (_req: Request, res: Response) => {
  const teachers = await Teacher.find().sort({ dateAdded: -1 });
  return res.status(HTTP_STATUS_OK).json(teachers);
};

//Gets all teachers, their courses in array form, and their total enrollments
const getTeacherInfo = async (req: Request, res: Response) => {
  const limit = TEACHER_INFO_PAGE_SIZE;
  const page = req.query.page || 1;
  const skip = ((page as number) - 1) * limit;

  const teacherInfoPipeline: PipelineStage[] = [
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
  const teacherInfo = await Teacher.aggregate(teacherInfoPipeline).skip(skip).limit(limit);
  const count = await Teacher.countDocuments(teacherInfoPipeline);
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
  return res.status(HTTP_STATUS_OK).json(teacher);
};

const TeacherController = {
  findById,
  createTeacher,
  getAllTeachers,
  getTeacherInfo,
};

export default TeacherController;
