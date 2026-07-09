export type BookingPauseReason = "login" | "captcha" | "real_name" | "face_check" | "payment" | "risk_control";

export type BookingTaskStatus = "draft" | "ready" | "waiting_user" | "completed" | "blocked";

export type BookingTask = {
  id: string;
  attractionId: string;
  attractionName: string;
  status: BookingTaskStatus;
  bookingUrl: string;
  reminderAt: string;
  pauseReason?: BookingPauseReason;
};

type BookingEvent =
  | { type: "ready" }
  | { type: "needs_user"; reason: BookingPauseReason }
  | { type: "complete" }
  | { type: "block"; reason: BookingPauseReason };

export function advanceBookingTask(task: BookingTask, event: BookingEvent): BookingTask {
  if (event.type === "ready" && task.status === "draft") {
    return { ...task, status: "ready" };
  }

  if (event.type === "needs_user" && task.status === "ready") {
    return { ...task, status: "waiting_user", pauseReason: event.reason };
  }

  if (event.type === "complete" && (task.status === "ready" || task.status === "waiting_user")) {
    return { ...task, status: "completed", pauseReason: undefined };
  }

  if (event.type === "block") {
    return { ...task, status: "blocked", pauseReason: event.reason };
  }

  return task;
}

export const bookingTasks: BookingTask[] = [
  {
    id: "booking-palace-museum",
    attractionId: "palace-museum",
    attractionName: "故宫博物院",
    status: "ready",
    bookingUrl: "https://www.dpm.org.cn/",
    reminderAt: "2026-08-11T20:00:00+08:00"
  },
  {
    id: "booking-tiananmen-square",
    attractionId: "tiananmen-square",
    attractionName: "天安门广场",
    status: "waiting_user",
    bookingUrl: "https://yuyue.tamgw.beijing.gov.cn/",
    reminderAt: "2026-08-11T18:00:00+08:00",
    pauseReason: "real_name"
  }
];
