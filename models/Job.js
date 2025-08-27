
import mongoose from "mongoose";

const jobSchema = new mongoose.Schema({
  title: {
    type: String,
    required: [true, "Job title is required"],
  },
  description: {
    type: String,
    required: [true, "Job description is required"],
  },
  skills: {
    type: [String], // e.g. ["React", "Node.js", "MongoDB"]
    default: [],
  },
  company: {
    type: String,
    required: [true, "Company name is required"],
  },
  location: {
    type: String,
    required: true,
  },
  salary: {
    type: String, // e.g. "6-10 LPA" or "$70k-$90k"
  },
  jobType: {
    type: String,
    enum: ["Full-time", "Part-time", "Internship", "Contract", "Remote", "Freelancer"],
    default: "Full-time",
  },
  postedBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "User", // recruiter/admin user
    required: true,
  },
  applicants: [
    {
      userId: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
      status: {
        type: String,
        enum: ["Applied", "Shortlisted", "Interview", "Selected", "Rejected"],
        default: "Applied",
      },
      appliedAt: {
        type: Date,
        default: Date.now,
      },
    },
  ],
}, { timestamps: true });

export default mongoose.model("Job", jobSchema);
