import cors from 'cors';
import dotenv from "dotenv";
import express from "express";
import mongoose from "mongoose";
import teacherRouter from "./routes/teacher";
import courseRouter from "./routes/course";

dotenv.config();

const connectionString = process.env.ATLAS_URI || "";

const connectToDb = async () => {
  mongoose.connect(connectionString as string);
  mongoose.connection.on("error", (err) => {
    console.error(`🚫 Error → : ${err.message}`);
  });
};

connectToDb();

const PORT = process.env.PORT || 5050;

const app = express();

app.use(cors());
app.use(express.json());

app.use('/teacher', teacherRouter);
app.use('/course', courseRouter);

app.listen(PORT, () => {
  console.log(`Express running → On PORT : ${PORT}`);
});
