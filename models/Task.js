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
    }
  },
  { timestamps: true }
);

const Task = mongoose.model("Task", taskSchema);

export default Task;
