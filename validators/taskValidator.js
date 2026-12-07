import { body, param } from "express-validator";

const validTaskDates = [
  body("deadline").isISO8601().withMessage("A valid deadline is required."),
  body("reminderTime").isISO8601().withMessage("A valid reminder time is required.")
];

const validTaskFields = [
  body("title")
    .trim()
    .notEmpty().withMessage("Task title is required.")
    .isLength({ max: 100 }).withMessage("Title cannot exceed 100 characters."),
  body("description")
    .optional({ values: "falsy" })
    .isLength({ max: 1000 }).withMessage("Description cannot exceed 1000 characters.")
];

export const createTaskValidator = [
  ...validTaskFields,
  ...validTaskDates
];

export const updateTaskValidator = [
  param("id").isMongoId().withMessage("Invalid task ID."),
  ...validTaskFields,
  ...validTaskDates
];

export const taskIdValidator = [
  param("id").isMongoId().withMessage("Invalid task ID.")
];
