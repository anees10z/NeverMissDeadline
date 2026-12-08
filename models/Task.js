
import mongoose from "mongoose";

const taskSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true
    },
    title: {
      type: String,
      required: true,
      trim: true,
      maxlength: 100
    },
    description: {
      type: String,
      trim: true,
      default: ""
    },
    deadline: {
      type: Date,
      required: true
    },
    reminderTime: {
      type: Date,
      required: true
    },
    timeZone: {
      type: String,
      trim: true,
      maxlength: 64,
      default: "UTC"
    },
    isCompleted: {
      type: Boolean,
      default: false
    },
    reminderJobId: {
      type: String,
      default: null
    },
    reminderStatus: {
      type: String,
      enum: ["pending", "sending", "sent", "cancelled"],
      default: "pending"
    },
    reminderLockUntil: {
      type: Date,
      default: null
    },
    reminderSentAt: {
      type: Date,
      default: null
    },
    reminderAttempts: {
      type: Number,
      default: 0
    }
  },
  { timestamps: true }
);

const Task = mongoose.model("Task", taskSchema);

export default Task;
