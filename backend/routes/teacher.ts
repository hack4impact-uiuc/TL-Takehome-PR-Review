import TeacherController from './../controllers/teacherController';
import express from 'express';

const teacherRouter = express.Router();

teacherRouter.route('/create').post(async (req, res) => {
    await TeacherController.createTeacher(req, res);
});

teacherRouter.get('/all', async (req, res) => {
    await TeacherController.getAllTeachers(req, res);
});

teacherRouter.get('/teacherCourseInfo', async (req, res) => {
    await TeacherController.getTeacherInfo(req, res);
});

teacherRouter.route('/:id').get(async (req, res) => {
    await TeacherController.findById(req, res);
});

export default teacherRouter;
