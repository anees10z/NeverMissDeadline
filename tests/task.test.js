
import { test, before, after, beforeEach } from "node:test";
import assert from "node:assert/strict";
import request from "supertest";
import bcrypt from "bcrypt";
import mongoose from "mongoose";

import app from "../app.js";
import { connectDB } from "../config/db.js";
import User from "../models/User.js";
import Task from "../models/Task.js";

before(async () => {
  if (!process.env.TEST_MONGODB_URI) {
    throw new Error("Add TEST_MONGODB_URI to your local .env file.");
  }
  await connectDB();
});

beforeEach(async () => {
  await Task.deleteMany({});
  await User.deleteMany({});
});

after(async () => {
  await Task.deleteMany({});
  await User.deleteMany({});
  await mongoose.disconnect();
});

async function createLoggedInAgent(email) {
  const agent = request.agent(app);

  await agent
    .post("/auth/register")
    .type("form")
    .send({
      name: "Test User",
      email,
      password: "TestPassword123"
    });

  return agent;
}

test("GET /api/tasks should return only the logged-in user's tasks", async () => {
  const agent = await createLoggedInAgent("user1@example.com");

  const user1 = await User.findOne({ email: "user1@example.com" });
  const user2 = await User.create({
    name: "Second User",
    email: "user2@example.com",
    password: await bcrypt.hash("TestPassword123", 12)
  });

  await Task.create([
    {
      user: user1._id,
      title: "My test task",
      deadline: new Date(Date.now() + 86400000),
      reminderTime: new Date(Date.now() + 3600000)
    },
    {
      user: user2._id,
      title: "Other user's task",
      deadline: new Date(Date.now() + 86400000),
      reminderTime: new Date(Date.now() + 3600000)
    }
  ]);

  const response = await agent.get("/api/tasks");

  assert.equal(response.status, 200);
  assert.equal(response.body.success, true);
  assert.equal(response.body.count, 1);
  assert.equal(response.body.tasks[0].title, "My test task");
});

test("GET /api/tasks/:id should return 404 for another user's task", async () => {
  const agent = await createLoggedInAgent("user1@example.com");

  const user2 = await User.create({
    name: "Second User",
    email: "user2@example.com",
    password: await bcrypt.hash("TestPassword123", 12)
  });

  const otherTask = await Task.create({
    user: user2._id,
    title: "Private task",
    deadline: new Date(Date.now() + 86400000),
    reminderTime: new Date(Date.now() + 3600000)
  });

  const response = await agent.get(`/api/tasks/${otherTask._id}`);

  assert.equal(response.status, 404);
  assert.equal(response.body.success, false);
});
