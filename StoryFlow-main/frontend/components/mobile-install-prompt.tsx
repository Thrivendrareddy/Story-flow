"use client";

import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";

type BeforeInstallPromptEvent = Event & {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: "accepted" | "dismissed"; platform: string }>;
};

type MobileInstallPromptProps = {
  compact?: boolean;
};

type InstallPlatform = "ios" | "android" | "desktop";

const INSTALL_DISMISS_KEY = "storyflow-install-dismissed-at";
const INSTALL_DISMISS_TTL_MS = 1000 * 60 * 60 * 24 * 14;

function readInstallDismissal() {
  if (typeof window === "undefined") {
    return false;
  }

  const stored = window.localStorage.getItem(INSTALL_DISMISS_KEY);
  if (!stored) {
    return false;
  }

  const timestamp = Number(stored);
  if (!Number.isFinite(timestamp)) {
    window.localStorage.removeItem(INSTALL_DISMISS_KEY);
    return false;
  }

  const active = Date.now() - timestamp < INSTALL_DISMISS_TTL_MS;
  if (!active) {
    window.localStorage.removeItem(INSTALL_DISMISS_KEY);
  }
  return active;
}

function persistInstallDismissal() {
  if (typeof window === "undefined") {
    return;
  }

  window.localStorage.setItem(INSTALL_DISMISS_KEY, String(Date.now()));
}

function isStandaloneMode() {
  if (typeof window === "undefined") {
    return false;
  }

  const mobileNavigator = window.navigator as Navigator & { standalone?: boolean };
  const iosStandalone = mobileNavigator.standalone === true;

  return window.matchMedia("(display-mode: standalone)").matches || iosStandalone;
}

function getInstallPlatform(): InstallPlatform {
  if (typeof window === "undefined") {
    return "desktop";
  }

  const ua = window.navigator.userAgent.toLowerCase();
  if (/iphone|ipad|ipod/.test(ua)) {
    return "ios";
  }
  if (/android/.test(ua)) {
    return "android";
  }
  return "desktop";
}

function isIosSafari() {
  if (typeof window === "undefined") {
    return false;
  }

  const ua = window.navigator.userAgent.toLowerCase();
  const isIos = /iphone|ipad|ipod/.test(ua);
  const isSafari = /safari/.test(ua) && !/crios|fxios|edgios/.test(ua);
  return isIos && isSafari;
}

function getInstallCopy(platform: InstallPlatform, hasNativePrompt: boolean, isSafariOnIos: boolean) {
  if (platform === "ios") {
    return {
      description:
        "Add StoryFlow to your Home Screen for a cleaner full-screen reading experience and faster launch on your phone.",
      footerLabel: "Add to Home Screen",
      primaryLabel: isSafariOnIos ? "Add to Home Screen" : "Open iPhone Install Steps",
      title: "Add StoryFlow on iPhone",
    };
  }

  if (platform === "android") {
    return {
      description:
        "Install StoryFlow on Android for an app-like reading flow, faster launch, and a cleaner mobile layout.",
      footerLabel: hasNativePrompt ? "Install on Android" : "Android Install Steps",
      primaryLabel: hasNativePrompt ? "Install on Android" : "Show Android Install Steps",
      title: "Install StoryFlow on Android",
    };
  }

  return {
    description:
      "Install StoryFlow for a cleaner app-style reading view. If your browser does not show the native prompt, we will show the manual install steps.",
    footerLabel: hasNativePrompt ? "Install App" : "Install Steps",
    primaryLabel: hasNativePrompt ? "Install App" : "Show Install Steps",
    title: "Install StoryFlow",
  };
}

function getStickySummary(platform: InstallPlatform) {
  if (platform === "ios") {
    return "Add StoryFlow to your Home Screen for cleaner daily reading.";
  }

  if (platform === "android") {
    return "Keep StoryFlow on your phone for faster daily reading.";
  }

  return "Keep StoryFlow close by for faster app-style reading.";
}

function getStickyButtonLabel(platform: InstallPlatform, hasNativePrompt: boolean) {
  if (platform === "ios") {
    return "Add App";
  }

  if (platform === "android") {
    return hasNativePrompt ? "Install" : "See Steps";
  }

  return hasNativePrompt ? "Install" : "See Steps";
}

function useInstallPromptState() {
  const [isInstalled, setIsInstalled] = useState(false);
  const [showManualHelp, setShowManualHelp] = useState(false);
  const [deferredPrompt, setDeferredPrompt] = useState<BeforeInstallPromptEvent | null>(null);
  const [platform, setPlatform] = useState<InstallPlatform>("desktop");
  const [iosSafari, setIosSafari] = useState(false);
  const [dismissed, setDismissed] = useState(false);

  useEffect(() => {
    setIsInstalled(isStandaloneMode());
    setPlatform(getInstallPlatform());
    setIosSafari(isIosSafari());
    setDismissed(readInstallDismissal());
    const displayModeMedia = window.matchMedia("(display-mode: standalone)");

    const handleBeforeInstallPrompt = (event: Event) => {
      event.preventDefault();
      setDeferredPrompt(event as BeforeInstallPromptEvent);
    };

    const handleDisplayModeChange = () => {
      setIsInstalled(isStandaloneMode());
    };

    window.addEventListener("beforeinstallprompt", handleBeforeInstallPrompt);
    window.addEventListener("resize", handleDisplayModeChange);
    if ("addEventListener" in displayModeMedia) {
      displayModeMedia.addEventListener("change", handleDisplayModeChange);
    }

    return () => {
      window.removeEventListener("beforeinstallprompt", handleBeforeInstallPrompt);
      window.removeEventListener("resize", handleDisplayModeChange);
      if ("removeEventListener" in displayModeMedia) {
        displayModeMedia.removeEventListener("change", handleDisplayModeChange);
      }
    };
  }, []);

  const install = async () => {
    if (deferredPrompt) {
      await deferredPrompt.prompt();
      const choice = await deferredPrompt.userChoice;
      if (choice.outcome === "accepted") {
        setIsInstalled(true);
        setShowManualHelp(false);
      }
      setDeferredPrompt(null);
      return;
    }

    setShowManualHelp((value) => !value);
  };

  return {
    dismiss: () => {
      persistInstallDismissal();
      setDismissed(true);
      setShowManualHelp(false);
    },
    install,
    dismissed,
    isInstalled,
    hasNativePrompt: deferredPrompt !== null,
    isIosSafari: iosSafari,
    platform,
    hideManualHelp: () => setShowManualHelp(false),
    showManualHelp,
  };
}

function InstallBadge({ platform }: { platform: InstallPlatform }) {
  return (
    <div className="relative flex h-11 w-11 shrink-0 items-center justify-center overflow-hidden rounded-[1rem] border border-white/70 bg-[linear-gradient(160deg,#2f5c7d_0%,#4f8099_55%,#8fb5c7_100%)] shadow-[0_10px_24px_rgba(47,92,125,0.24)]">
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_30%_25%,rgba(255,255,255,0.35),transparent_35%)]" />
      <svg
        aria-hidden="true"
        className="relative h-5 w-5 text-white"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        {platform === "ios" ? (
          <>
            <path d="M12 4v10" />
            <path d="M8.5 7.5 12 4l3.5 3.5" />
            <path d="M5 11.5V17a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-5.5" />
          </>
        ) : (
          <>
            <path d="M12 4v10" />
            <path d="m8.5 10.5 3.5 3.5 3.5-3.5" />
            <path d="M5 18h14" />
          </>
        )}
      </svg>
    </div>
  );
}

function ManualInstallHelp({
  isIos,
  isIosSafari,
  platform,
}: {
  isIos: boolean;
  isIosSafari: boolean;
  platform: InstallPlatform;
}) {
  if (isIos) {
    return (
      <div className="install-help-card rounded-2xl bg-[#fffaf0] px-4 py-3 text-sm leading-7 text-skyglass-700">
        <p className="font-medium text-skyglass-700">iPhone install steps</p>
        <ol className="mt-2 list-decimal space-y-1 pl-5">
          <li>{isIosSafari ? "Tap the Share button in Safari." : "Open this page in Safari on your iPhone."}</li>
          <li>Choose Add to Home Screen.</li>
          <li>Tap Add to place StoryFlow on your Home Screen.</li>
        </ol>
      </div>
    );
  }

  if (platform === "android") {
    return (
      <div className="install-help-card rounded-2xl bg-[#fffaf0] px-4 py-3 text-sm leading-7 text-skyglass-700">
        <p className="font-medium text-skyglass-700">Android install steps</p>
        <ol className="mt-2 list-decimal space-y-1 pl-5">
          <li>Tap the browser menu, usually the three dots.</li>
          <li>Choose Install app or Add to Home screen.</li>
          <li>Confirm the install to place StoryFlow on your phone.</li>
        </ol>
      </div>
    );
  }

  return (
    <div className="install-help-card rounded-2xl bg-[#fffaf0] px-4 py-3 text-sm leading-7 text-skyglass-700">
      <p className="font-medium text-skyglass-700">Install steps</p>
      <ol className="mt-2 list-decimal space-y-1 pl-5">
        <li>Open your browser menu or look for the install icon in the address bar.</li>
        <li>Choose Install app or Add to Home screen.</li>
        <li>Confirm to save StoryFlow as an app shortcut.</li>
      </ol>
    </div>
  );
}

export function MobileInstallPrompt({ compact = false }: MobileInstallPromptProps) {
  const {
    dismiss: dismissPrompt,
    dismissed,
    hasNativePrompt,
    install,
    isInstalled,
    isIosSafari,
    hideManualHelp,
    platform,
    showManualHelp,
  } =
    useInstallPromptState();

  if (isInstalled || dismissed) {
    return null;
  }

  const copy = getInstallCopy(platform, hasNativePrompt, isIosSafari);

  const handleDismiss = () => {
    hideManualHelp();
    dismissPrompt();
  };

  return (
    <section
      className={`rounded-[1.8rem] border border-skyglass-300/50 bg-white/90 shadow-soft ${
        compact ? "p-4 sm:rounded-[1.6rem] sm:p-4" : "p-5"
      }`}
      aria-label="Mobile install prompt"
    >
      <div
        className={`${
          compact ? "space-y-3 sm:flex sm:items-center sm:justify-between sm:gap-6 sm:space-y-0" : "space-y-3 sm:max-w-xl"
        }`}
      >
        <div className={compact ? "sm:max-w-xl" : ""}>
          <p className="text-xs uppercase tracking-[0.22em] text-moss-700">Mobile App</p>
          <h2 className={`mt-2 font-serif text-skyglass-700 ${compact ? "text-xl" : "text-2xl"}`}>
            {copy.title}
          </h2>
          <p className={`mt-2 text-skyglass-700/85 ${compact ? "text-sm leading-6 sm:max-w-lg" : "text-sm leading-7"}`}>
            {compact
              ? platform === "ios"
                ? "Add StoryFlow to your Home Screen for quicker daily reading."
                : platform === "android"
                  ? "Install StoryFlow for a faster app-style reading flow."
                  : "Install StoryFlow for a lighter app-style reading experience."
              : copy.description}
          </p>
        </div>

        <div className={`flex flex-col gap-2 ${compact ? "sm:min-w-[15rem] sm:items-end" : "sm:flex-row"}`}>
          <button
            type="button"
            onClick={() => void install()}
            className={`inline-flex items-center justify-center rounded-full bg-skyglass-700 text-white transition hover:bg-skyglass-500 ${
              compact ? "min-h-10 px-4 py-2 text-sm sm:w-full" : "min-h-11 px-5 py-2.5 text-sm"
            }`}
          >
            {copy.primaryLabel}
          </button>
          <button
            type="button"
            onClick={handleDismiss}
            className={`inline-flex items-center justify-center rounded-full border border-moss-700 text-moss-700 transition hover:bg-moss-100 ${
              compact ? "min-h-10 px-4 py-2 text-sm sm:w-full" : "min-h-11 px-5 py-2.5 text-sm"
            }`}
          >
            Continue in Browser
          </button>
        </div>

        {showManualHelp ? (
          <ManualInstallHelp isIos={platform === "ios"} isIosSafari={isIosSafari} platform={platform} />
        ) : null}
      </div>
    </section>
  );
}

export function MobileInstallInlineButton() {
  const { dismissed, hasNativePrompt, install, isInstalled, isIosSafari, platform, showManualHelp } = useInstallPromptState();

  if (isInstalled || dismissed) {
    return null;
  }

  const copy = getInstallCopy(platform, hasNativePrompt, isIosSafari);

  return (
    <div className="flex flex-col gap-2">
      <button
        type="button"
        onClick={() => void install()}
        className="inline-flex min-h-10 items-center justify-center rounded-full border border-skyglass-500 px-4 py-2 text-sm text-skyglass-700 transition hover:bg-skyglass-100"
      >
        {copy.footerLabel}
      </button>

      {showManualHelp ? (
        <ManualInstallHelp isIos={platform === "ios"} isIosSafari={isIosSafari} platform={platform} />
      ) : null}
    </div>
  );
}

export function MobileInstallStickyBar() {
  const pathname = usePathname();
  const {
    dismiss,
    dismissed,
    hasNativePrompt,
    install,
    isInstalled,
    isIosSafari,
    hideManualHelp,
    platform,
    showManualHelp,
  } = useInstallPromptState();

  if (pathname !== "/" || isInstalled || dismissed) {
    return null;
  }

  const stickyButtonLabel = getStickyButtonLabel(platform, hasNativePrompt);

  return (
    <div className="fixed inset-x-3 bottom-[calc(env(safe-area-inset-bottom,0px)+5.7rem)] z-50 sm:hidden">
      <div className="install-sticky-shell mx-auto max-w-md overflow-hidden rounded-[1.35rem] border border-white/70 bg-[linear-gradient(180deg,rgba(255,255,255,0.98)_0%,rgba(246,250,253,0.98)_100%)] p-3 shadow-[0_18px_45px_rgba(47,92,125,0.18)] backdrop-blur-xl">
        <div className="relative">
          <button
            type="button"
            onClick={() => {
              hideManualHelp();
              dismiss();
            }}
            className="absolute right-0 top-0 inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-skyglass-200 bg-white/80 text-xs text-skyglass-700 transition hover:bg-skyglass-100"
            aria-label="Dismiss install bar"
          >
            X
          </button>

          <div className="flex items-center gap-2.5 pr-10">
            <InstallBadge platform={platform} />

            <div className="min-w-0 flex-1">
              <p className="text-[10px] uppercase tracking-[0.22em] text-moss-700">Install StoryFlow</p>
              <p className="mt-1 text-[13px] leading-4 text-skyglass-700/85">{getStickySummary(platform)}</p>
            </div>

            <button
              type="button"
              onClick={() => void install()}
              className="inline-flex min-h-10 shrink-0 items-center justify-center rounded-full bg-skyglass-700 px-3.5 py-2 text-xs font-semibold text-white transition hover:bg-skyglass-500"
            >
              {stickyButtonLabel}
            </button>
          </div>
        </div>

        <div className="mt-2">
          {showManualHelp ? (
            <ManualInstallHelp isIos={platform === "ios"} isIosSafari={isIosSafari} platform={platform} />
          ) : null}
        </div>
      </div>
    </div>
  );
}
