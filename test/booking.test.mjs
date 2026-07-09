import assert from "node:assert/strict";
import test from "node:test";
import { advanceBookingTask } from "../lib/booking.ts";

const task = {
  id: "task-1",
  attractionId: "palace-museum",
  attractionName: "故宫博物院",
  status: "ready",
  bookingUrl: "https://example.com",
  reminderAt: "2026-08-11T20:00:00+08:00"
};

test("booking task pauses when official page requires user verification", () => {
  const next = advanceBookingTask(task, { type: "needs_user", reason: "captcha" });

  assert.equal(next.status, "waiting_user");
  assert.equal(next.pauseReason, "captcha");
});

test("booking task cannot complete before it is ready or waiting for user", () => {
  const next = advanceBookingTask({ ...task, status: "draft" }, { type: "complete" });

  assert.equal(next.status, "draft");
});

test("booking task can be completed from waiting_user and clears pause reason", () => {
  const next = advanceBookingTask({ ...task, status: "waiting_user", pauseReason: "captcha" }, { type: "complete" });

  assert.equal(next.status, "completed");
  assert.equal(next.pauseReason, undefined);
});

test("booking task can be blocked from any state", () => {
  const next = advanceBookingTask(task, { type: "block", reason: "risk_control" });

  assert.equal(next.status, "blocked");
  assert.equal(next.pauseReason, "risk_control");
});
