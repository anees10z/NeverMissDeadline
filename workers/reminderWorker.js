import "dotenv/config";

import { connectDB } from "../config/db.js";
import reminderQueue from "../queues/reminderQueue.js";
import Task from "../models/Task.js";
import { sendReminderEmail } from "../services/emailService.js";

async function startWorker() {
  try {
    await connectDB();

    reminderQueue.process("send-reminder", async (job) => {
      const { taskId } = job.data;

      const task = await Task.findById(taskId).populate("user");

      if (!task) {
        console.log(`Task ${taskId} no longer exists. Skipping reminder.`);
        return { skipped: true, reason: "Task not found" };
      }

      if (task.isCompleted) {
        console.log(`Task ${taskId} is already completed. Skipping reminder.`);
        return { skipped: true, reason: "Task completed" };
      }

      if (!task.user) {
        throw new Error(`User not found for task ${taskId}`);
      }

      await sendReminderEmail({
        to: task.user.email,
        task
      });

      task.reminderJobId = null;
      await task.save();

      console.log(`Reminder email sent for task ${taskId}`);

      return { sent: true, taskId };
    });

    console.log("Reminder worker is running.");
  } catch (error) {
    console.error("Worker startup failed:", error);
    process.exit(1);
  }
}

startWorker();
