import { Schema, model } from "mongoose";

const teacherSchema = new Schema({
  name: { type: String, required: true },
  email: {
    type: String,
    required: true,
  },
  dateAdded: { type: Date, default: Date.now },
});

const Teacher = model("Teacher", teacherSchema);
export default Teacher;
