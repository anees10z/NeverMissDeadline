
import Task from "../models/Task.js";
import { sendReminderEmail } from "./emailService.js";

export const processDueReminders = async () => {
  const now = new Date();

  // Pick a limited batch so one scheduler call does not run for too long.
  const candidates = await Task.find({
    isCompleted: false,
    reminderTime: { $lte: now },
    $or: [
      { reminderStatus: "pending" },
      {
        reminderStatus: "sending",
        reminderLockUntil: { $lte: now }
      }
    ]
  })
    .select("_id")
    .limit(20)
    .lean();

  let sent = 0;
  let failed = 0;
  let skipped = 0;

  for (const candidate of candidates) {
    // Atomically claim the task so concurrent scheduler calls cannot
    // normally send the same reminder at the same time.
    const task = await Task.findOneAndUpdate(
      {
        _id: candidate._id,
        isCompleted: false,
        reminderTime: { $lte: new Date() },
        $or: [
          { reminderStatus: "pending" },
          {
            reminderStatus: "sending",
            reminderLockUntil: { $lte: new Date() }
          }
        ]
      },
      {
        $set: {
          reminderStatus: "sending",
          reminderLockUntil: new Date(Date.now() + 5 * 60 * 1000)
        },
        $inc: { reminderAttempts: 1 }
      },
      { new: true }
    ).populate("user", "email");

    if (!task) {
      skipped++;
      continue;
    }

    try {
      if (!task.user?.email) {
        throw new Error("Task owner email was not found.");
      }

      await sendReminderEmail({
        to: task.user.email,
        task
      });

      await Task.updateOne(
        { _id: task._id, reminderStatus: "sending" },
        {
          $set: {
            reminderStatus: "sent",
            reminderSentAt: new Date(),
            reminderLockUntil: null,
            reminderJobId: null
          }
        }
      );

      sent++;
    } catch (error) {
      console.error(`Reminder failed for task ${task._id}:`, error.message);

      await Task.updateOne(
        { _id: task._id, reminderStatus: "sending" },
        {
          $set: {
            reminderStatus: "pending",
            reminderLockUntil: null
          }
        }
      );

      failed++;
    }
  }

  return { checked: candidates.length, sent, failed, skipped };
};
