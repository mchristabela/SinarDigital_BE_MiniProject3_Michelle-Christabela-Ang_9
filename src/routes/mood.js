import express from "express";
import {
  getMoods,
  getMood,
  createMood,
  updateMood,
  deleteMood,
  getMoodStats,
} from "../controllers/moodController.js";
import {
  createMoodValidation,
  updateMoodValidation,
  deleteMoodValidation,
  getMoodValidation,
} from "../validators/mood.validator.js";
import { validate } from "../middleware/validation.middleware.js";
import { authenticateToken } from "../middleware/auth.middleware.js";
import { createLimiter } from "../middleware/rateLimiter.middleware.js";

const router = express.Router();

// All mood routes require authentication
router.use(authenticateToken);

// GET routes
router.get("/", getMoods);
router.get("/stats", getMoodStats);
router.get("/:id", getMoodValidation, validate, getMood);

// POST routes
router.post("/", createLimiter, createMoodValidation, validate, createMood);

// PUT routes
router.put("/:id", updateMoodValidation, validate, updateMood);

// DELETE routes
router.delete("/:id", deleteMoodValidation, validate, deleteMood);

export default router;