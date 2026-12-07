import reminderQueue from "../queues/reminderQueue.js";

export const cancelReminder = async task => {
  if (!task) return;
  if (task.reminderJobId) {
    const job = await reminderQueue.getJob(task.reminderJobId);
    if (job) {
      const state = await job.getState();
      // Active jobs cannot be removed safely. The worker checks the stored job ID
      // and completion state before sending, so an old active job becomes stale.
      if (["waiting", "delayed", "paused", "failed"].includes(state)) await job.remove();
    }
  }
  task.reminderJobId = null;
  if (typeof task.save === "function") await task.save();
};

export const scheduleReminder = async task => {
  if (!task || task.isCompleted) return null;
  const delay = new Date(task.reminderTime).getTime() - Date.now();
  if (!Number.isFinite(delay) || delay <= 0) {
    const error = new Error("Reminder time must be in the future.");
    error.status = 400;
    throw error;
  }

  const previousJobId = task.reminderJobId;
  const jobId = `reminder-${task._id}-${Date.now()}`;
  // Queue first, then persist the new ID. If Redis is unavailable, the old
  // reminder remains intact and the task controller can safely roll back data.
  await reminderQueue.add("send-reminder", { taskId: String(task._id) }, {
    jobId, delay, attempts: 3,
    backoff: { type: "exponential", delay: 5000 },
    removeOnComplete: true, removeOnFail: false
  });

  task.reminderJobId = jobId;
  try {
    await task.save();
  } catch (error) {
    const newJob = await reminderQueue.getJob(jobId);
    if (newJob) await newJob.remove().catch(() => {});
    task.reminderJobId = previousJobId || null;
    throw error;
  }

  if (previousJobId) {
    const previousJob = await reminderQueue.getJob(previousJobId);
    if (previousJob) {
      const state = await previousJob.getState();
      if (["waiting", "delayed", "paused", "failed"].includes(state)) {
        await previousJob.remove().catch(error => console.error("Could not remove superseded reminder job:", error.message));
      }
    }
  }
  return jobId;
};
