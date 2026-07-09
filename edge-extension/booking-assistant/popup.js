const tasksEl = document.querySelector("#tasks");
const phoneEl = document.querySelector("#phone");
const emailEl = document.querySelector("#email");

document.querySelector("#saveProfile").addEventListener("click", saveProfile);
document.querySelector("#syncTasks").addEventListener("click", syncTasks);

init();

async function init() {
  const { profile = {}, tasks = [] } = await chrome.storage.local.get(["profile", "tasks"]);
  phoneEl.value = profile.phone ?? "";
  emailEl.value = profile.email ?? "";
  renderTasks(tasks);
}

async function saveProfile() {
  await chrome.storage.local.set({
    profile: {
      phone: phoneEl.value.trim(),
      email: emailEl.value.trim()
    }
  });
  flash("资料已保存");
}

async function syncTasks() {
  try {
    const response = await fetch("http://127.0.0.1:3000/api/booking/tasks");
    const data = await response.json();
    const tasks = Array.isArray(data.results) ? data.results : [];
    await chrome.storage.local.set({ tasks });
    renderTasks(tasks);
    flash(tasks.length > 0 ? "已同步网页任务" : "网页暂无任务");
  } catch {
    flash("同步失败：请确认网页服务已打开");
  }
}

function renderTasks(tasks) {
  tasksEl.innerHTML = "";

  if (tasks.length === 0) {
    tasksEl.innerHTML = "<p class=\"muted\">先点击“同步网页”。</p>";
    return;
  }

  for (const task of tasks) {
    const item = document.createElement("article");
    item.className = "task";
    item.innerHTML = `
      <strong>${escapeHtml(task.attractionName)}</strong>
      <span>${escapeHtml(task.status)}</span>
      <button type="button">打开官方入口</button>
    `;
    item.querySelector("button").addEventListener("click", () => openTask(task));
    tasksEl.appendChild(item);
  }
}

function openTask(task) {
  chrome.runtime.sendMessage({ type: "OPEN_BOOKING_TASK", task }, (response) => {
    flash(response?.ok ? "已打开官方入口" : "打开失败");
  });
}

function flash(text) {
  const notice = document.createElement("div");
  notice.className = "notice";
  notice.textContent = text;
  document.body.appendChild(notice);
  setTimeout(() => notice.remove(), 1600);
}

function escapeHtml(value) {
  return String(value ?? "").replace(/[&<>"']/g, (char) => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    "\"": "&quot;",
    "'": "&#39;"
  })[char]);
}
