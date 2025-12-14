import { body, param } from "express-validator";

export const createMoodValidation = [
  body("mood")
    .trim()
    .notEmpty()
    .withMessage("Mood is required")
    .isLength({ min: 2, max: 50 })
    .withMessage("Mood must be between 2 and 50 characters"),
  
  body("note")
    .optional()
    .trim()
    .isLength({ max: 500 })
    .withMessage("Note must not exceed 500 characters"),
  
  body("date")
    .optional()
    .isISO8601()
    .withMessage("Invalid date format"),
  
  body("image")
    .optional()
    .trim(),
];

export const updateMoodValidation = [
  param("id")
    .isInt({ min: 1 })
    .withMessage("Invalid mood ID"),
  
  body("mood")
    .optional()
    .trim()
    .notEmpty()
    .withMessage("Mood cannot be empty")
    .isLength({ min: 2, max: 50 })
    .withMessage("Mood must be between 2 and 50 characters"),
  
  body("note")
    .optional()
    .trim()
    .isLength({ max: 500 })
    .withMessage("Note must not exceed 500 characters"),
  
  body("date")
    .optional()
    .isISO8601()
    .withMessage("Invalid date format"),
];

export const deleteMoodValidation = [
  param("id")
    .isInt({ min: 1 })
    .withMessage("Invalid mood ID"),
];

export const getMoodValidation = [
  param("id")
    .isInt({ min: 1 })
    .withMessage("Invalid mood ID"),
];