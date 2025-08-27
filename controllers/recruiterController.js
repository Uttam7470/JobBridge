
import Job from "../models/Job.js";
import User from "../models/User.js";

// =======================
// Create a new job
// =======================
export const createJob = async (req, res) => {
  try {
    const { title, description, skills, company, location, salary, jobType } =
      req.body;

    const newJob = await Job.create({
      title,
      description,
      skills,
      company,
      location,
      salary,
      jobType,
      postedBy: req.user._id, // recruiter ID
    });

    res.status(201).json({ success: true, job: newJob });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// =======================
// Update a job
// =======================
export const updateJob = async (req, res) => {
  try {
    const job = await Job.findById(req.params.id);

    if (!job)
      return res.status(404).json({ success: false, message: "Job not found" });

    if (job.postedBy.toString() !== req.user._id.toString()) {
      return res
        .status(403)
        .json({ success: false, message: "Not authorized" });
    }

    Object.assign(job, req.body);
    await job.save();

    res.status(200).json({ success: true, job });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// =======================
// Delete a job
// =======================
export const deleteJob = async (req, res) => {
  try {
    const job = await Job.findById(req.params.id);

    if (!job)
      return res.status(404).json({ success: false, message: "Job not found" });

    if (job.postedBy.toString() !== req.user._id.toString()) {
      return res
        .status(403)
        .json({ success: false, message: "Not authorized" });
    }

    await job.remove();
    res
      .status(200)
      .json({ success: true, message: "Job deleted successfully" });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// =======================
// Get all jobs posted by this recruiter
// =======================
export const getMyJobs = async (req, res) => {
  try {
    const jobs = await Job.find({ postedBy: req.user._id }).sort({
      createdAt: -1,
    });
    res.status(200).json({ success: true, jobs });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// =======================
// Get applicants for a job
// =======================
export const getApplicants = async (req, res) => {
  try {
    const job = await Job.findById(req.params.id).populate(
      "applicants.userId",
      "fullname email"
    );

    if (!job)
      return res.status(404).json({ success: false, message: "Job not found" });

    if (job.postedBy.toString() !== req.user._id.toString()) {
      return res
        .status(403)
        .json({ success: false, message: "Not authorized" });
    }

    res.status(200).json({ success: true, applicants: job.applicants });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// =======================
// Update applicant status + send notification
// =======================
export const updateApplicantStatus = async (req, res) => {
  try {
    const { status } = req.body;
    const job = await Job.findById(req.params.id);

    if (!job)
      return res.status(404).json({ success: false, message: "Job not found" });

    if (job.postedBy.toString() !== req.user._id.toString()) {
      return res
        .status(403)
        .json({ success: false, message: "Not authorized" });
    }

    const applicant = job.applicants.find(
      (app) => app.userId.toString() === req.params.userId
    );

    if (!applicant)
      return res
        .status(404)
        .json({ success: false, message: "Applicant not found" });

    // ✅ Update applicant status
    applicant.status = status;
    await job.save();

    // ✅ Push notification to the user
    await User.findByIdAndUpdate(req.params.userId, {
      $push: {
        notifications: {
          jobId: job._id,
          message: `Your application for ${job.title} has been ${status}`,
          status,
          date: new Date(),
        },
      },
    });

    res.status(200).json({
      success: true,
      message: "Applicant status updated & user notified",
      applicant,
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// =======================
// Get all jobs (for users to view all recruiters' jobs)
// =======================
export const getAllJobs = async (req, res) => {
  try {
    const jobs = await Job.find()
      .populate("postedBy", "name email") // recruiter info
      .sort({ createdAt: -1 }); // latest first

    res.status(200).json({ success: true, jobs });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};
