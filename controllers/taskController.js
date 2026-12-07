import * as taskService from "../services/taskService.js";

const handleError = (res, error) => {
  console.error("Task API error:", error);

  return res.status(500).json({
    success: false,
    message: "Something went wrong while processing your task."
  });
};

export const listTasks = async (req, res) => {
  try {
    const tasks = await taskService.getUserTasks(req.session.user.id);

    return res.status(200).json({
      success: true,
      count: tasks.length,
      tasks
    });
  } catch (error) {
    return handleError(res, error);
  }
};

export const createTask = async (req, res) => {
  try {
    const { deadline, reminderTime } = req.body;
    const deadlineDate = new Date(deadline);
    const reminderDate = new Date(reminderTime);

    if (deadlineDate <= new Date()) {
      return res.status(400).json({
        success: false,
        message: "Deadline must be in the future."
      });
    }

    if (reminderDate <= new Date() || reminderDate >= deadlineDate) {
      return res.status(400).json({
        success: false,
        message: "Reminder must be in the future and before the deadline."
      });
    }

    const task = await taskService.createTask(req.session.user.id, {
      ...req.body,
      deadline: deadlineDate,
      reminderTime: reminderDate
    });

    return res.status(201).json({
      success: true,
      message: "Task created successfully.",
      task
    });
  } catch (error) {
    return handleError(res, error);
  }
};

export const getTask = async (req, res) => {
  try {
    const task = await taskService.getTaskById(
      req.session.user.id,
      req.params.id
    );

    if (!task) {
      return res.status(404).json({
        success: false,
        message: "Task not found."
      });
    }

    return res.status(200).json({ success: true, task });
  } catch (error) {
    return handleError(res, error);
  }
};

export const editTask = async (req, res) => {
  try {
    const { deadline, reminderTime } = req.body;
    const deadlineDate = new Date(deadline);
    const reminderDate = new Date(reminderTime);

    if (
      deadlineDate <= new Date() ||
      reminderDate <= new Date() ||
      reminderDate >= deadlineDate
    ) {
      return res.status(400).json({
        success: false,
        message: "Choose a future deadline and a reminder before it."
      });
    }

    const task = await taskService.updateTask(
      req.session.user.id,
      req.params.id,
      {
        ...req.body,
        deadline: deadlineDate,
        reminderTime: reminderDate
      }
    );

    if (!task) {
      return res.status(404).json({
        success: false,
        message: "Task not found."
      });
    }

    return res.status(200).json({
      success: true,
      message: "Task updated successfully.",
      task
    });
  } catch (error) {
    return handleError(res, error);
  }
};

export const toggleCompletion = async (req, res) => {
  try {
    const task = await taskService.toggleTaskCompletion(
      req.session.user.id,
      req.params.id
    );

    if (!task) {
      return res.status(404).json({
        success: false,
        message: "Task not found."
      });
    }

    return res.status(200).json({
      success: true,
      message: task.isCompleted
        ? "Task marked as completed."
        : "Task marked as pending.",
      task
    });
  } catch (error) {
    return handleError(res, error);
  }
};

export const removeTask = async (req, res) => {
  try {
    const task = await taskService.deleteTask(
      req.session.user.id,
      req.params.id
    );

    if (!task) {
      return res.status(404).json({
        success: false,
        message: "Task not found."
      });
    }

    return res.status(200).json({
      success: true,
      message: "Task deleted successfully."
    });
  } catch (error) {
    return handleError(res, error);
  }
};
