import mongoose from "mongoose";

const userSchema = new mongoose.Schema(
  {
    fullname: { type: String, required: true }, // ✅ changed "name" → "fullname"
    email: { type: String, required: true, unique: true },
    password: { type: String, required: true },
    role: { type: String, default: "user" }, // user | recruiter | admin
    resume: { type: String }, // resume file link
    applications: [
      {
        jobId: { type: mongoose.Schema.Types.ObjectId, ref: "Job" },
        status: { type: String, default: "Applied" }, // Applied | Shortlisted | Rejected
      },
    ],
    savedJobs: [
  {
    type: mongoose.Schema.Types.ObjectId,
    ref: "Job",
  },
],
notifications: [
  {
    jobId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Job",
    },
    message: String,
    status: String, // e.g. "Shortlisted", "Rejected", "Selected"
    isRead: { type: Boolean, default: false },
    date: { type: Date, default: Date.now },
  },
],


  },
  { timestamps: true }
);

const User = mongoose.model("User", userSchema);
export default User;
