(async () => {
  const { currentTask, profile = {} } = await chrome.storage.local.get(["currentTask", "profile"]);
  if (!currentTask) {
    return;
  }

  const blockers = findBlockers();
  const filled = blockers.length === 0 ? fillSafeFields(currentTask, profile) : [];
  showBanner(currentTask, blockers, filled);
})();

function fillSafeFields(task, profile) {
  const filled = [];
  const values = {
    phone: profile.phone,
    email: profile.email,
    visitDate: task.visitDate,
    visitorCount: task.visitorCount
  };

  for (const input of document.querySelectorAll("input, textarea, select")) {
    if (isSensitiveInput(input)) {
      continue;
    }

    const kind = classifyInput(input);
    const value = values[kind];
    if (!kind || !value || input.value) {
      continue;
    }

    input.value = value;
    input.dispatchEvent(new Event("input", { bubbles: true }));
    input.dispatchEvent(new Event("change", { bubbles: true }));
    filled.push(labelFor(kind));
  }

  return Array.from(new Set(filled));
}

function findBlockers() {
  const text = document.body?.innerText ?? "";
  const blockers = [];

  if (document.querySelector("input[type='password']") || /登录|登陆|账号|密码/.test(text)) blockers.push("登录");
  if (/验证码|滑块|captcha/i.test(text)) blockers.push("验证码");
  if (/实名|身份证|证件|人脸/.test(text)) blockers.push("实名/人脸");
  if (/支付|付款|订单/.test(text)) blockers.push("支付");
  if (/风控|异常|频繁|限制/.test(text)) blockers.push("风控");

  return Array.from(new Set(blockers));
}

function isSensitiveInput(input) {
  const text = inputText(input);
  return input.type === "password" || /captcha|code|idcard|identity|cert|实名|身份证|证件|验证码|密码|支付|人脸/.test(text);
}

function classifyInput(input) {
  const text = inputText(input);
  if (/phone|mobile|tel|手机号|手机|电话/.test(text)) return "phone";
  if (/email|mail|邮箱/.test(text)) return "email";
  if (/date|visit|time|预约日期|游览日期|参观日期/.test(text)) return "visitDate";
  if (/count|num|people|visitor|人数|数量|游客/.test(text)) return "visitorCount";
  return "";
}

function inputText(input) {
  return [
    input.type,
    input.name,
    input.id,
    input.placeholder,
    input.getAttribute("aria-label"),
    input.closest("label")?.innerText
  ].filter(Boolean).join(" ").toLowerCase();
}

function labelFor(kind) {
  return {
    phone: "手机号",
    email: "邮箱",
    visitDate: "日期",
    visitorCount: "人数"
  }[kind];
}

function showBanner(task, blockers, filled) {
  const banner = document.createElement("div");
  banner.style.cssText = [
    "position:fixed",
    "z-index:2147483647",
    "left:16px",
    "right:16px",
    "bottom:16px",
    "padding:12px 14px",
    "border:1px solid #e5e5ea",
    "border-radius:12px",
    "background:#fff",
    "box-shadow:0 12px 40px rgba(0,0,0,.18)",
    "font:14px/1.5 -apple-system,BlinkMacSystemFont,Segoe UI,Microsoft YaHei,sans-serif",
    "color:#1d1d1f"
  ].join(";");
  banner.innerHTML = `
    <strong>旅行预约助手：${escapeHtml(task.attractionName ?? "预约任务")}</strong>
    <div>${blockers.length > 0
      ? `检测到 ${escapeHtml(blockers.join("、"))}，已暂停，请手动完成。`
      : `已辅助填写：${escapeHtml(filled.join("、") || "无可填写字段")}。不会自动提交。`}</div>
  `;
  document.body.appendChild(banner);
}

function escapeHtml(value) {
  return String(value).replace(/[&<>"']/g, (char) => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    "\"": "&quot;",
    "'": "&#39;"
  })[char]);
}
