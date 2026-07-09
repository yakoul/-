chrome.runtime.onMessage.addListener((message, _sender, sendResponse) => {
  if (message?.type !== "OPEN_BOOKING_TASK") {
    return false;
  }

  const task = message.task;
  if (!task?.bookingUrl) {
    sendResponse({ ok: false });
    return false;
  }

  chrome.storage.local.set({ currentTask: task }, () => {
    chrome.tabs.create({ url: task.bookingUrl }, (tab) => {
      sendResponse({ ok: Boolean(tab?.id) });
    });
  });

  return true;
});
