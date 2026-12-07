import mongoose from "mongoose";
import * as taskService from "../services/taskService.js";
import { scheduleReminder, cancelReminder } from "../services/reminderService.js";

function sendTaskError(res, error) {
  console.error("Task API error:", error);
  if (error instanceof mongoose.Error.ValidationError) {
    return res.status(422).json({ success: false, message: "Task data is invalid.", errors: Object.values(error.errors).map(item => item.message) });
  }
  if (error instanceof mongoose.Error.CastError) {
    return res.status(400).json({ success: false, message: "Invalid task information." });
  }
  if (error.code === "REDIS_UNAVAILABLE" || error.code === "ECONNREFUSED" || error.code === "ETIMEDOUT") {
    return res.status(503).json({ success: false, message: "Task could not be synchronized with the reminder service. Please try again." });
  }
  return res.status(500).json({ success: false, message: "Something went wrong while processing your task. Please try again." });
}

function parseAndValidateDates(body) {
  const deadline = new Date(body.deadline);
  const reminderTime = new Date(body.reminderTime);
  const now = Date.now();
  if (!Number.isFinite(deadline.getTime()) || !Number.isFinite(reminderTime.getTime())) {
    const error = new Error("Please provide valid deadline and reminder timestamps."); error.status = 400; throw error;
  }
  if (deadline.getTime() <= now) {
    const error = new Error("Deadline must be in the future."); error.status = 400; throw error;
  }
  if (reminderTime.getTime() <= now || reminderTime.getTime() >= deadline.getTime()) {
    const error = new Error("Reminder must be in the future and before the deadline."); error.status = 400; throw error;
  }
  return { deadline, reminderTime };
}

export const listTasks = async (req, res) => {
  try {
    const tasks = await taskService.getUserTasks(req.session.user.id);
    res.json({ success: true, count: tasks.length, tasks });
  } catch (error) { sendTaskError(res, error); }
};

export const createTask = async (req, res) => {
  let task;
  try {
    const dates = parseAndValidateDates(req.body);
    task = await taskService.createTask(req.session.user.id, { ...req.body, ...dates });
    await scheduleReminder(task);
    return res.status(201).json({ success: true, message: "Task created and reminder scheduled.", task });
  } catch (error) {
    // Avoid leaving a task behind when the queue could not accept its reminder.
    if (task?._id) await taskService.deleteTask(req.session.user.id, task._id).catch(cleanupError => console.error("Task rollback failed:", cleanupError));
    if (error.status) return res.status(error.status).json({ success: false, message: error.message });
    return sendTaskError(res, error);
  }
};

export const getTask = async (req, res) => {
  try {
    const task = await taskService.getTaskById(req.session.user.id, req.params.id);
    if (!task) return res.status(404).json({ success: false, message: "Task not found." });
    return res.json({ success: true, task });
  } catch (error) { return sendTaskError(res, error); }
};

export const editTask = async (req, res) => {
  try {
    const dates = parseAndValidateDates(req.body);
    const task = await taskService.getTaskById(req.session.user.id, req.params.id);
    if (!task) return res.status(404).json({ success: false, message: "Task not found." });
    const oldValues = { title: task.title, description: task.description, deadline: task.deadline, reminderTime: task.reminderTime, timeZone: task.timeZone };
    Object.assign(task, { title: req.body.title, description: req.body.description || "", timeZone: req.body.timeZone || task.timeZone || "UTC", ...dates });
    await task.save();
    try {
      if (!task.isCompleted) await scheduleReminder(task);
      else await cancelReminder(task);
    } catch (queueError) {
      Object.assign(task, oldValues);
      await task.save().catch(rollbackError => console.error("Task update rollback failed:", rollbackError));
      throw queueError;
    }
    return res.json({ success: true, message: "Task updated successfully.", task });
  } catch (error) {
    if (error.status) return res.status(error.status).json({ success: false, message: error.message });
    return sendTaskError(res, error);
  }
};

export const toggleCompletion = async (req, res) => {
  try {
    const task = await taskService.getTaskById(req.session.user.id, req.params.id);
    if (!task) return res.status(404).json({ success: false, message: "Task not found." });
    const previous = task.isCompleted;
    task.isCompleted = !previous;
    await task.save();
    try {
      if (task.isCompleted) await cancelReminder(task);
      else if (task.reminderTime > new Date()) await scheduleReminder(task);
    } catch (queueError) {
      task.isCompleted = previous;
      await task.save().catch(rollbackError => console.error("Completion rollback failed:", rollbackError));
      throw queueError;
    }
    return res.json({ success: true, message: task.isCompleted ? "Task completed. Reminder cancelled." : "Task marked pending.", task });
  } catch (error) { return sendTaskError(res, error); }
};

export const removeTask = async (req, res) => {
  try {
    const task = await taskService.getTaskById(req.session.user.id, req.params.id);
    if (!task) return res.status(404).json({ success: false, message: "Task not found." });
    await cancelReminder(task);
    await taskService.deleteTask(req.session.user.id, req.params.id);
    return res.json({ success: true, message: "Task deleted and reminder cancelled." });
  } catch (error) { return sendTaskError(res, error); }
};
