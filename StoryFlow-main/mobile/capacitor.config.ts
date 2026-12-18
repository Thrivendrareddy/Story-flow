import type { CapacitorConfig } from "@capacitor/cli";

const config: CapacitorConfig = {
  appId: "com.storyflow.mobile",
  appName: "StoryFlow",
  webDir: "www",
  bundledWebRuntime: false,
  backgroundColor: "#07111c",
  server: {
    url: "https://learning-english-two.vercel.app",
    cleartext: false,
    allowNavigation: ["learning-english-two.vercel.app", "*.vercel.app"],
  },
  plugins: {
    SplashScreen: {
      launchShowDuration: 1200,
      backgroundColor: "#07111c",
      showSpinner: false,
      androidScaleType: "CENTER_CROP",
    },
    StatusBar: {
      style: "dark",
      backgroundColor: "#07111c",
    },
  },
};

export default config;
