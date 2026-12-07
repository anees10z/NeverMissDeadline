import { body } from "express-validator";

export const registerRules = [
  body("name")
    .trim()
    .isLength({ min: 2, max: 60 })
    .withMessage("Name must contain 2 to 60 characters."),

  body("email")
    .trim()
    .isEmail()
    .withMessage("Enter a valid email address."),

  body("password")
    .isLength({ min: 8 })
    .withMessage("Password must contain at least 8 characters.")
];

export const loginRules = [
  body("email")
    .trim()
    .isEmail()
    .withMessage("Enter a valid email address."),

  body("password")
    .notEmpty()
    .withMessage("Password is required.")
];
