
import "dotenv/config";
import express from "express";
import path from "path";
import helmet from "helmet";
import { fileURLToPath } from "url";
import { rateLimit } from "express-rate-limit";
import { processDueReminders } from "./services/freeReminderService.js";

import { createSessionMiddleware } from "./config/session.js";

import authRoutes from "./routes/authRoutes.js";
import pageRoutes from "./routes/pageRoutes.js";
import taskRoutes from "./routes/taskRoutes.js";

const app = express();
const __dirname = path.dirname(fileURLToPath(import.meta.url));

app.set("view engine", "ejs");
app.set("views", path.join(__dirname, "views"));
app.set("trust proxy", 1);

app.use(helmet());
app.use(express.urlencoded({ extended: true, limit: "20kb" }));
app.use(express.json({ limit: "20kb" }));
app.use(express.static(path.join(__dirname, "public")));

app.use(createSessionMiddleware());

// Make session information available in EJS pages.
app.use((req, res, next) => {
  res.locals.currentUser = req.session.user || null;
  res.locals.flash = req.session.flash || null;
  delete req.session.flash;
  next();
});

app.use("/auth", authRoutes);

app.use(
  "/api/tasks",
  rateLimit({
    windowMs: 15 * 60 * 1000,
    limit: 300,
    standardHeaders: "draft-7",
    legacyHeaders: false
  }),
  taskRoutes
);


app.post("/api/internal/process-reminders", async (req, res) => {
  try {
    const secret = process.env.CRON_SECRET;

    if (!secret || req.get("authorization") !== `Bearer ${secret}`) {
      return res.status(401).json({
        success: false,
        message: "Unauthorized."
      });
    }

    const result = await processDueReminders();

    return res.json({
      success: true,
      message: "Reminder processing completed.",
      ...result
    });
  } catch (error) {
    console.error("Scheduled reminder error:", error);

    return res.status(500).json({
      success: false,
      message: "Reminder processing failed."
    });
  }
});


app.use("/", pageRoutes);

app.use((req, res) => {
  if (req.originalUrl.startsWith("/api/")) {
    return res.status(404).json({
      success: false,
      message: "API endpoint not found."
    });
  }

  return res.status(404).render("pages/not-found", {
    title: "Page not found"
  });
});

app.use((error, req, res, next) => {
  console.error("Application error:", error);

  const status =
    error.code === 11000
      ? 409
      : Number.isInteger(error.status) &&
          error.status >= 400 &&
          error.status < 600
        ? error.status
        : 500;

  if (req.originalUrl.startsWith("/api/")) {
    return res.status(status).json({
      success: false,
      message:
        status === 500
          ? "Internal server error. Please try again."
          : status === 409
            ? "An account with this email already exists."
            : error.message
    });
  }

  return res.status(status).render("pages/error", {
    title: "Something went wrong",
    message:
      status === 500
        ? "Something went wrong. Please try again."
        : status === 409
          ? "An account with this email already exists."
          : error.message
  });
});

export default app;
