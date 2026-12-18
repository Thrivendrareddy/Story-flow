if ("serviceWorker" in navigator) {
  window.addEventListener("load", () => {
    let refreshing = false;

    navigator.serviceWorker
      .register("/sw.js")
      .then((registration) => {
        const reloadForNewWorker = () => {
          if (refreshing) {
            return;
          }
          refreshing = true;
          window.location.reload();
        };

        navigator.serviceWorker.addEventListener("controllerchange", reloadForNewWorker);

        if (registration.waiting) {
          registration.waiting.postMessage({ type: "SKIP_WAITING" });
        }

        registration.addEventListener("updatefound", () => {
          const installingWorker = registration.installing;
          if (!installingWorker) {
            return;
          }

          installingWorker.addEventListener("statechange", () => {
            if (installingWorker.state === "installed" && navigator.serviceWorker.controller) {
              installingWorker.postMessage({ type: "SKIP_WAITING" });
            }
          });
        });

        void registration.update();
      })
      .catch(() => {
        // Ignore registration failures in unsupported environments.
      });
  });
}
