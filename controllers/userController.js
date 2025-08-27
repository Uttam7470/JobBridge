import User from "../models/User.js";
import Job from "../models/Job.js";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";

// Generate Token
const generateToken = (id) => jwt.sign({ id }, process.env.JWT_SECRET, { expiresIn: "30d" });

// Signup
export const registerUser = async (req, res) => {
  const { fullname, email, password } = req.body;
  const userExists = await User.findOne({ email });
  if (userExists) return res.status(400).json({ message: "User already exists" });

  const hashedPassword = await bcrypt.hash(password, 10);
  const user = await User.create({ fullname, email, password: hashedPassword });

  res.status(201).json({
    _id: user._id,
    fullname: user.fullname,
    email: user.email,
    token: generateToken(user._id),
  });
};

// Login
export const loginUser = async (req, res) => {
  const { email, password } = req.body;
  const user = await User.findOne({ email });

  if (user && (await bcrypt.compare(password, user.password))) {
    res.json({
      _id: user._id,
      fullname: user.fullname,
      email: user.email,
      token: generateToken(user._id),
    });
  } else {
    res.status(401).json({ message: "Invalid email or password" });
  }
};

// Get Profile
export const getProfile = async (req, res) => {
  res.json(req.user);
};

// Update Profile
export const updateProfile = async (req, res) => {
  const user = await User.findById(req.user._id);
  if (user) {
    user.fullname = req.body.fullname || user.fullname;
    user.email = req.body.email || user.email;
    if (req.body.password) user.password = await bcrypt.hash(req.body.password, 10);
    if (req.body.resume) user.resume = req.body.resume;
    await user.save();
    res.json({ message: "Profile updated" });
  } else {
    res.status(404).json({ message: "User not found" });
  }
};

// Apply Job
// export const applyJob = async (req, res) => {
//   const { jobId } = req.body;
//   const job = await Job.findById(jobId);
//   if (!job) return res.status(404).json({ message: "Job not found" });

//   req.user.applications.push({ jobId });
//   await req.user.save();
//   res.json({ message: "Job Applied Successfully" });
// };

// // View Applications
// export const getApplications = async (req, res) => {
//   const user = await User.findById(req.user._id).populate("applications.jobId");
//   res.json(user.applications);
// };


export const applyJob = async (req, res) => {
  const { jobId } = req.body;

  try {
    const job = await Job.findById(jobId);
    if (!job) return res.status(404).json({ message: "Job not found" });

    // Check if user already applied
    const alreadyApplied = job.applicants.find(
      (app) => app.userId.toString() === req.user._id.toString()
    );
    if (alreadyApplied)
      return res.status(400).json({ message: "You have already applied for this job" });

    // Add to job applicants
    job.applicants.push({ userId: req.user._id });
    await job.save();

    // Add to user's applications
    req.user.applications.push({ jobId: job._id });
    await req.user.save();

    res.json({ message: "Job applied successfully" });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// View Applications
export const getApplications = async (req, res) => {
  try {
    const user = await User.findById(req.user._id).populate("applications.jobId");
    res.json(user.applications);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};




// Save Job
export const saveJob = async (req, res) => {
  try {
    const job = await Job.findById(req.params.jobId);
    if (!job) return res.status(404).json({ message: "Job not found" });

    const user = await User.findById(req.user._id);

    if (user.savedJobs.includes(job._id)) {
      return res.status(400).json({ message: "Job already saved" });
    }

    user.savedJobs.push(job._id);
    await user.save();

    res.status(200).json({ message: "Job saved successfully", savedJobs: user.savedJobs });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Get Saved Jobs
export const getSavedJobs = async (req, res) => {
  try {
    const user = await User.findById(req.user._id).populate("savedJobs");
    res.status(200).json({ savedJobs: user.savedJobs });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};


// export const getNotifications = async (req, res) => {
//   try {
//     const user = await User.findById(req.user._id).populate("notifications.jobId", "title company");
//     res.status(200).json({ notifications: user.notifications });
//   } catch (error) {
//     res.status(500).json({ message: error.message });
//   }
// };



// 📌 Get all notifications
export const getMyNotifications = async (req, res) => {
  try {
    const user = await User.findById(req.user._id).select("notifications");

    if (!user)
      return res.status(404).json({ success: false, message: "User not found" });

    res.status(200).json({ success: true, notifications: user.notifications });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// 📌 Mark a single notification as read
export const markNotificationRead = async (req, res) => {
  try {
    const user = await User.findById(req.user._id);

    if (!user) return res.status(404).json({ success: false, message: "User not found" });

    const notification = user.notifications.id(req.params.notificationId);

    if (!notification)
      return res.status(404).json({ success: false, message: "Notification not found" });

    notification.isRead = true;
    await user.save();

    res.status(200).json({ success: true, notification });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// 📌 Mark all as read
export const markAllNotificationsRead = async (req, res) => {
  try {
    const user = await User.findById(req.user._id);

    if (!user) return res.status(404).json({ success: false, message: "User not found" });

    user.notifications.forEach((n) => (n.isRead = true));
    await user.save();

    res.status(200).json({ success: true, notifications: user.notifications });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// 📌 Delete a notification
export const deleteNotification = async (req, res) => {
  try {
    const user = await User.findById(req.user._id);

    if (!user) return res.status(404).json({ success: false, message: "User not found" });

    user.notifications = user.notifications.filter(
      (n) => n._id.toString() !== req.params.notificationId
    );

    await user.save();

    res.status(200).json({ success: true, message: "Notification deleted" });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};
