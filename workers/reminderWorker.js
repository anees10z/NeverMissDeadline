import "dotenv/config";
import { connectDB } from "../config/db.js";
import reminderQueue from "../queues/reminderQueue.js";
import Task from "../models/Task.js";
import { sendReminderEmail, verifyEmailConnection } from "../services/emailService.js";
import mongoose from "mongoose";
import "../models/User.js";

async function startWorker() {
  await connectDB();
  await verifyEmailConnection();

  reminderQueue.process("send-reminder", 5, async job => {
    const { taskId } = job.data;
    const task = await Task.findById(taskId).populate("user");
    if (!task) return { skipped: true, reason: "Task no longer exists" };
    if (task.isCompleted) return { skipped: true, reason: "Task is completed" };
    if (!task.user) throw new Error(`No owner found for task ${taskId}`);

    // Ignore jobs made obsolete by editing, completing, or deleting a task.
    if (task.reminderJobId !== String(job.id)) {
      return { skipped: true, reason: "Reminder job is no longer current" };
    }

    const remaining = new Date(task.reminderTime).getTime() - Date.now();
    if (remaining > 1000) {
      // Defensive guard against an early queue delivery. Re-queue with a fresh ID.
      const nextJobId = `reminder-${taskId}-${Date.now()}`;
      await reminderQueue.add("send-reminder", { taskId }, {
        jobId: nextJobId, delay: remaining, attempts: 3,
        backoff: { type: "exponential", delay: 5000 },
        removeOnComplete: true, removeOnFail: false
      });
      task.reminderJobId = nextJobId;
      await task.save();
      return { rescheduled: true, taskId };
    }

    await sendReminderEmail({ to: task.user.email, task });
    task.reminderJobId = null;
    await task.save();
    console.log(`Reminder email sent for task ${taskId}`);
    return { sent: true, taskId };
  });

  console.log("Reminder worker is running and SMTP connection is verified.");
}

async function shutdown(signal) {
  console.log(`${signal} received. Closing reminder worker…`);
  await reminderQueue.close();
  await mongoose.disconnect();
  process.exit(0);
}

process.on("SIGINT", () => shutdown("SIGINT"));
process.on("SIGTERM", () => shutdown("SIGTERM"));
startWorker().catch(error => {
  console.error("Worker startup failed:", error);
  process.exit(1);
});
