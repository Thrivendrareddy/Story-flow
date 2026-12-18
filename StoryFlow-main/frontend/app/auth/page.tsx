import type { Metadata } from "next";

import { AuthPage } from "@/components/auth-page";

export const metadata: Metadata = {
  title: "Sign In",
  description: "Login or register to continue your StoryFlow English learning journey.",
};

export default function AuthRoutePage() {
  return <AuthPage />;
}
