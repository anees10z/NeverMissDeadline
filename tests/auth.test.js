
import { test, before, after, beforeEach } from "node:test";
import assert from "node:assert/strict";
import request from "supertest";
import bcrypt from "bcrypt";
import mongoose from "mongoose";

import app from "../app.js";
import { connectDB } from "../config/db.js";
import User from "../models/User.js";

before(async () => {
  if (!process.env.TEST_MONGODB_URI) {
    throw new Error("Add TEST_MONGODB_URI to your local .env file.");
  }
  await connectDB();
});

beforeEach(async () => {
  await User.deleteMany({});
});

after(async () => {
  await User.deleteMany({});
  await mongoose.disconnect();
});

test("GET /auth/register should show registration page", async () => {
  const response = await request(app).get("/auth/register");
  assert.equal(response.status, 200);
});

test("POST /auth/register should create a new account", async () => {
  const agent = request.agent(app);

  const response = await agent
    .post("/auth/register")
    .type("form")
    .send({
      name: "Test User",
      email: "test@example.com",
      password: "TestPassword123"
    });

  assert.equal(response.status, 302);
  assert.equal(response.headers.location, "/dashboard");

  const user = await User.findOne({ email: "test@example.com" });
  assert.ok(user);
  assert.notEqual(user.password, "TestPassword123");
});

test("POST /auth/register should reject duplicate email", async () => {
  await User.create({
    name: "Existing User",
    email: "test@example.com",
    password: await bcrypt.hash("TestPassword123", 12)
  });

  const response = await request(app)
    .post("/auth/register")
    .type("form")
    .send({
      name: "Another User",
      email: "test@example.com",
      password: "AnotherPassword123"
    });

  assert.equal(response.status, 409);
});

test("POST /auth/login should login with valid credentials", async () => {
  await User.create({
    name: "Test User",
    email: "test@example.com",
    password: await bcrypt.hash("TestPassword123", 12)
  });

  const response = await request.agent(app)
    .post("/auth/login")
    .type("form")
    .send({
      email: "test@example.com",
      password: "TestPassword123"
    });

  assert.equal(response.status, 302);
  assert.equal(response.headers.location, "/dashboard");
});

test("POST /auth/login should reject invalid credentials", async () => {
  const response = await request(app)
    .post("/auth/login")
    .type("form")
    .send({
      email: "wrong@example.com",
      password: "WrongPassword123"
    });

  assert.equal(response.status, 401);
});

test("POST /auth/logout should destroy authenticated session", async () => {
  const agent = request.agent(app);

  await agent
    .post("/auth/register")
    .type("form")
    .send({
      name: "Test User",
      email: "logout@example.com",
      password: "TestPassword123"
    });

  const logoutResponse = await agent.post("/auth/logout");
  assert.equal(logoutResponse.status, 302);
  assert.equal(logoutResponse.headers.location, "/");

  const dashboardResponse = await agent.get("/dashboard");
  assert.equal(dashboardResponse.status, 302);
});
