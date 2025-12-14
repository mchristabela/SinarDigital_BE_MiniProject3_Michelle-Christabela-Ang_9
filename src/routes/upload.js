import express from "express";
import multer from "multer";
import { uploadImage } from "../controllers/uploadController.js";
import { authenticateToken } from "../middleware/auth.middleware.js";
import { createLimiter } from "../middleware/rateLimiter.middleware.js";

const router = express.Router();

const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, "public/uploads/"),
  filename: (req, file, cb) => {
    const uniqueSuffix = Date.now() + "-" + Math.round(Math.random() * 1e9);
    cb(null, uniqueSuffix + "-" + file.originalname);
  },
});

const fileFilter = (req, file, cb) => {
  // Accept images only
  if (file.mimetype.startsWith("image/")) {
    cb(null, true);
  } else {
    cb(new Error("Only image files are allowed"), false);
  }
};

const upload = multer({ 
  storage,
  fileFilter,
  limits: {
    fileSize: 5 * 1024 * 1024, // 5MB limit
  },
});

// Upload requires authentication
router.post(
  "/",
  authenticateToken,
  createLimiter,
  upload.single("image"),
  uploadImage
);

export default router;