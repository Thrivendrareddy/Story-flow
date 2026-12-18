self.addEventListener("push", (event) => {
  if (!event.data) {
    return;
  }

  const payload = event.data.json();
  const title = payload?.notification?.title || "StoryFlow Reminder";
  const options = {
    body: payload?.notification?.body || "Your English journey continues today.",
  };

  event.waitUntil(self.registration.showNotification(title, options));
});
