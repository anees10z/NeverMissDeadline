import Task from "../models/Task.js";

export const getUserTasks = userId => Task.find({ user: userId }).sort({ isCompleted: 1, deadline: 1 }).lean();
export const createTask = (userId, data) => Task.create({
  user: userId,
  title: data.title,
  description: data.description || "",
  deadline: data.deadline,
  reminderTime: data.reminderTime,
  timeZone: data.timeZone || "UTC"
});
export const getTaskById = (userId, taskId) => Task.findOne({ _id: taskId, user: userId });
export const updateTask = (userId, taskId, data) => Task.findOneAndUpdate(
  { _id: taskId, user: userId },
  { $set: { title: data.title, description: data.description || "", deadline: data.deadline, reminderTime: data.reminderTime, timeZone: data.timeZone || "UTC" } },
  { new: true, runValidators: true }
);
export const toggleTaskCompletion = async (userId, taskId) => {
  const task = await Task.findOne({ _id: taskId, user: userId });
  if (!task) return null;
  task.isCompleted = !task.isCompleted;
  return task.save();
};
export const deleteTask = (userId, taskId) => Task.findOneAndDelete({ _id: taskId, user: userId });
