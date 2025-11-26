import { Schema, model } from "mongoose";

const courseSchema = new Schema({
  name: { type: String, required: true },
  teacher: { type: Schema.Types.ObjectId, required: true },
  enrollments: { type: Number, required: true },
  description: { type: String, required: true },
  dateAdded: { type: Date, default: Date.now },
});

const Course = model("Course", courseSchema);
export default Course;
