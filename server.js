import "dotenv/config";
import express from "express";
import path from "path";
import helmet from "helmet";
import { fileURLToPath } from "url";
import { rateLimit } from "express-rate-limit";

import { connectDB } from "./config/db.js";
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
app.use(express.urlencoded({ extended: true }));
app.use(express.json());
app.use(express.static(path.join(__dirname, "public")));

app.use(createSessionMiddleware());



// Make session information available in EJS pages.
app.use((req, res, next) => {
  res.locals.currentUser = req.session.user || null;
  res.locals.flash = req.session.flash || null;
  delete req.session.flash;
  next();
});

app.use("/auth", rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 30,
  standardHeaders: "draft-7",
  legacyHeaders: false
}));

app.use("/auth", authRoutes);
app.use("/", pageRoutes);

app.use("/api/tasks", taskRoutes);

app.use((req, res) => {
  res.status(404).send("Page not found");
});

app.use((error, req, res, next) => {
  console.error(error);
  res.status(500).send("Something went wrong. Please try again.");
});

const PORT = process.env.PORT || 3000;

async function startServer() {
  try {
    await connectDB();

    app.listen(PORT, () => {
      console.log(`Server running on port ${PORT}`);
    });
  } catch (error) {
    console.error("Server startup failed:", error.message);
    process.exit(1);
  }
}

startServer();
