import Task from "../models/Task.js";

export const getUserTasks = async (userId) => {
  return Task.find({ user: userId }).sort({ deadline: 1 });
};

export const createTask = async (userId, data) => {
  return Task.create({
    user: userId,
    title: data.title,
    description: data.description || "",
    deadline: data.deadline,
    reminderTime: data.reminderTime
  });
};

export const getTaskById = async (userId, taskId) => {
  return Task.findOne({ _id: taskId, user: userId });
};

export const updateTask = async (userId, taskId, data) => {
  return Task.findOneAndUpdate(
    { _id: taskId, user: userId },
    {
      $set: {
        title: data.title,
        description: data.description || "",
        deadline: data.deadline,
        reminderTime: data.reminderTime
      }
    },
    { new: true, runValidators: true }
  );
};

export const toggleTaskCompletion = async (userId, taskId) => {
  const task = await Task.findOne({ _id: taskId, user: userId });

  if (!task) return null;

  task.isCompleted = !task.isCompleted;
  await task.save();

  return task;
};

export const deleteTask = async (userId, taskId) => {
  return Task.findOneAndDelete({ _id: taskId, user: userId });
};
