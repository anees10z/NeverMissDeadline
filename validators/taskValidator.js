import { body, param } from "express-validator";

// API timestamps must include Z or an explicit UTC offset. A bare
// datetime-local value is ambiguous and is rejected instead of guessed.
const zonedDate = field => body(field)
  .custom(value => {
    if (typeof value !== "string" || !/(Z|[+-]\d{2}:?\d{2})$/i.test(value)) return false;
    return Number.isFinite(Date.parse(value));
  })
  .withMessage("Date/time must be a valid ISO timestamp with a timezone (for example, 2026-12-07T12:30:00.000Z).");

const validTaskDates = [
  zonedDate("deadline"),
  zonedDate("reminderTime"),
  body("timeZone").optional().isString().isLength({ min: 1, max: 64 }).withMessage("Invalid timezone.")
];
const validTaskFields = [
  body("title").isString().withMessage("Task title must be text.").trim()
    .notEmpty().withMessage("Task title is required.")
    .isLength({ max: 100 }).withMessage("Title cannot exceed 100 characters."),
  body("description").optional({ values: "falsy" }).isString()
    .withMessage("Description must be text.")
    .isLength({ max: 1000 }).withMessage("Description cannot exceed 1000 characters.")
];

export const createTaskValidator = [...validTaskFields, ...validTaskDates];
export const updateTaskValidator = [param("id").isMongoId().withMessage("Invalid task ID."), ...validTaskFields, ...validTaskDates];
export const taskIdValidator = [param("id").isMongoId().withMessage("Invalid task ID.")];
