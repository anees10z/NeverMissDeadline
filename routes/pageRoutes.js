import { Router } from "express";
import { requireAuth } from "../middleware/authMiddleware.js";

const router = Router();

router.get("/", (req, res) => {
  if (req.session.user) {
    return res.redirect("/dashboard");
  }

  res.render("pages/home", {
    title: "Never Miss Deadline"
  });
});

router.get("/dashboard", requireAuth, (req, res) => {
  res.render("tasks/dashboard", {
    title: "My Dashboard"
  });
});

export default router;
