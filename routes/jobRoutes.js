// import express from "express";
// import { getAllJobs } from "../controllers/jobController.js";
// import { protect } from "../middleware/authMiddleware.js";

// const router = express.Router();

// // Logged-in users can see all jobs
// router.get("/", protect, getAllJobs);

// export default router;


import express from "express";
import { getAllJobs,searchJobs } from "../controllers/jobController.js";
import { protect } from "../middleware/authMiddleware.js";

const router = express.Router();

// Only logged-in users can see jobs
router.get("/", protect, getAllJobs);
router.get("/search", protect, searchJobs);


export default router;
