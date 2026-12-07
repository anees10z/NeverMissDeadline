import { validationResult } from "express-validator";

export const validateRequest = (req, res, next) => {
  const result = validationResult(req);
  if (!result.isEmpty()) {
    return res.status(422).json({
      success: false,
      message: "Please correct the highlighted information.",
      errors: result.array().map(error => error.msg)
    });
  }
  next();
};
