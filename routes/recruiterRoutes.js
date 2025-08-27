import express from "express";
import {
  createJob,
  updateJob,
  deleteJob,
  getMyJobs,
  getApplicants,
  updateApplicantStatus,
  getAllJobs
} from "../controllers/recruiterController.js";
import { protect,recruiterOnly } from "../middleware/authMiddleware.js";
// import { recruiterOnly } from "../middleware/recruiterMiddleware.js";

const router = express.Router();

// Protect all routes + recruiter-only access
router.use(protect);
router.use(recruiterOnly);

// Job routes
router.post("/create", createJob);
router.put("/:id", updateJob);
router.delete("/:id", deleteJob);
router.get("/my-jobs", getMyJobs);
router.get("/:id/applicants", getApplicants);
router.put("/:id/applicants/:userId", updateApplicantStatus);
router.put("/:id/applicants/:userId", protect, recruiterOnly, updateApplicantStatus);

router.get("/", getAllJobs);

export default router;

