import Bull from "bull";
import { redisOptions } from "../config/redis.js";

const reminderQueue = new Bull("task-reminders", {
  redis: redisOptions,
  defaultJobOptions: {
    attempts: 3,
    backoff: {
      type: "exponential",
      delay: 5000
    },
    removeOnComplete: true,
    removeOnFail: false
  }
});

reminderQueue.on("error", (error) => {
  console.error("Reminder queue error:", error.message);
});

export default reminderQueue;
