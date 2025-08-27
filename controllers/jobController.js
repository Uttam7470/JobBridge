import Job from "../models/Job.js";

// Get all available jobs (for logged-in users only)
export const getAllJobs = async (req, res) => {
  try {
    const jobs = await Job.find()
      .populate("postedBy", "fullname email") 
      .sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      count: jobs.length,
      jobs,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Server error",
      error: error.message,
    });
  }
};


// Search & filter jobs
export const searchJobs = async (req, res) => {
  try {
    const { title, location, skills, jobType } = req.query;

    let query = {};

    if (title) query.title = { $regex: title, $options: "i" };
    if (location) query.location = { $regex: location, $options: "i" };
    if (jobType) query.jobType = jobType;
    if (skills) {
      const skillsArray = skills.split(","); 
      query.skills = { $in: skillsArray };
    }

    const jobs = await Job.find(query).sort({ createdAt: -1 });

    res.status(200).json({ jobs });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
