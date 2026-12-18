export type Theme = "light" | "dark";

export const THEME_STORAGE_KEY = "storyflow-theme";

export function getThemeBootstrapScript() {
  return `
    (() => {
      const storageKey = ${JSON.stringify(THEME_STORAGE_KEY)};
      let theme = "light";

      try {
        const stored = window.localStorage.getItem(storageKey);
        if (stored === "light" || stored === "dark") {
          theme = stored;
        } else if (window.matchMedia("(prefers-color-scheme: dark)").matches) {
          theme = "dark";
        }
      } catch {
        theme = "light";
      }

      const root = document.documentElement;
      root.dataset.theme = theme;
      root.classList.toggle("dark", theme === "dark");
      root.style.colorScheme = theme;
    })();
  `;
}
