import express from "express";
import {
  getMyNotifications,
  markNotificationRead,
  markAllNotificationsRead,
  deleteNotification,
} from "../controllers/userController.js";
import { registerUser, loginUser, getProfile, updateProfile, applyJob, getApplications, saveJob, getSavedJobs} from "../controllers/userController.js";
import { protect } from "../middleware/authMiddleware.js";

const router = express.Router();

router.post("/signup", registerUser);
router.post("/login", loginUser);
router.get("/profile", protect, getProfile);
router.put("/profile", protect, updateProfile);
router.post("/apply", protect, applyJob);
router.get("/applications", protect, getApplications);

router.post("/save-job/:jobId", protect, saveJob);
router.get("/saved-jobs", protect, getSavedJobs);


router.get("/notifications",protect, getMyNotifications);
router.put("/notifications/:notificationId/read",protect, markNotificationRead);
router.put("/notifications/mark-all-read",protect, markAllNotificationsRead);
router.delete("/notifications/:notificationId",protect, deleteNotification);


export default router;
