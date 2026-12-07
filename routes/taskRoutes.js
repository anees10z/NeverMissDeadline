import express from "express";
import { requireAuth } from "../middleware/authMiddleware.js";
import { validateRequest } from "../middleware/validateRequest.js";
import {
  createTaskValidator,
  updateTaskValidator,
  taskIdValidator
} from "../validators/taskValidator.js";
import {
  listTasks,
  createTask,
  getTask,
  editTask,
  toggleCompletion,
  removeTask
} from "../controllers/taskController.js";

const router = express.Router();

router.use(requireAuth);

router.get("/", listTasks);
router.post("/", createTaskValidator, validateRequest, createTask);
router.get("/:id", taskIdValidator, validateRequest, getTask);
router.put("/:id", updateTaskValidator, validateRequest, editTask);
router.patch("/:id/toggle", taskIdValidator, validateRequest, toggleCompletion);
router.delete("/:id", taskIdValidator, validateRequest, removeTask);

export default router;
