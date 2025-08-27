import express from "express";
import dotenv from "dotenv";
import mongoose from "mongoose";
import userRoutes from "./routes/userRoutes.js";
import recruiterRoutes from "./routes/recruiterRoutes.js";
import jobRoutes from "./routes/jobRoutes.js";

dotenv.config();
const app = express();

app.use(express.json());

// DB Connection
mongoose.connect('mongodb://127.0.0.1:27017/JobBridge')
  .then(() => console.log("MongoDB Connected"))
  .catch((err) => console.log(err));

 
app.use("/api/users", userRoutes);
app.use("/api/recruiter/jobs", recruiterRoutes);
app.use("/api/jobs", jobRoutes);


app.listen(5000, () => console.log("Server running on port 5000"));
