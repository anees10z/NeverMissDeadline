
export const cancelReminder = async task => {
  if (!task) return;

  task.reminderJobId = null;
  task.reminderStatus = "cancelled";
  task.reminderLockUntil = null;

  if (typeof task.save === "function") {
    await task.save();
  }
};

export const scheduleReminder = async task => {
  if (!task || task.isCompleted) return null;

  const delay = new Date(task.reminderTime).getTime() - Date.now();

  if (!Number.isFinite(delay) || delay <= 0) {
    const error = new Error("Reminder time must be in the future.");
    error.status = 400;
    throw error;
  }

  task.reminderJobId = null;
  task.reminderStatus = "pending";
  task.reminderLockUntil = null;
  task.reminderSentAt = null;
  task.reminderAttempts = 0;

  await task.save();

  return "scheduled";
};
