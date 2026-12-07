import reminderQueue from "../queues/reminderQueue.js";

export const cancelReminder = async (task) => {
  if (!task) return;

  const jobId = task.reminderJobId || `reminder-${task._id}`;
  const job = await reminderQueue.getJob(jobId);

  if (job) {
    await job.remove();
  }

  task.reminderJobId = null;
  await task.save();
};

export const scheduleReminder = async (task) => {
  if (!task || task.isCompleted) return null;

  const reminderDate = new Date(task.reminderTime);
  const delay = reminderDate.getTime() - Date.now();

  if (delay <= 0) {
    throw new Error("Reminder time must be in the future.");
  }

  await cancelReminder(task);

  const jobId = `reminder-${task._id}`;

  await reminderQueue.add(
    "send-reminder",
    { taskId: String(task._id) },
    {
      jobId,
      delay
    }
  );

  task.reminderJobId = jobId;
  await task.save();

  return jobId;
};
