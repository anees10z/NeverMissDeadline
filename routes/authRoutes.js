
import { Router } from "express";

import {
  showRegister,
  register,
  showLogin,
  login,
  logout
} from "../controllers/authController.js";

import {
  registerRules,
  loginRules
} from "../validators/authValidator.js";

import {
  requireAuth,
  redirectIfAuthenticated
} from "../middleware/authMiddleware.js";

import {
  loginLimiter,
  registerLimiter
} from "../middleware/authRateLimit.js";

const router = Router();

router.get("/register", redirectIfAuthenticated, showRegister);

router.post(
  "/register",
  redirectIfAuthenticated,
  registerLimiter,
  registerRules,
  register
);

router.get("/login", redirectIfAuthenticated, showLogin);

router.post(
  "/login",
  redirectIfAuthenticated,
  loginLimiter,
  loginRules,
  login
);

router.post("/logout", requireAuth, logout);

export default router;
