import CourseController from "./../controllers/courseController";
import express from "express";

const courseRouter = express.Router();

courseRouter.route("/create").post(async (req, res) => {
  await CourseController.createCourse(req, res);
});

courseRouter.route("/update/:id").post(async (req, res) => {
  await CourseController.updateCourse(req, res);
});

courseRouter.get("/all", async (req, res) => {
  await CourseController.getAllCourses(req, res);
});

courseRouter.route("/:id").get(async (req, res) => {
  await CourseController.findById(req, res);
});

export default courseRouter;
