"use client";

import { useEffect, type ReactNode } from "react";
import { useSearchParams } from "next/navigation";

export default function AuthTemplate({ children }: { children: ReactNode }) {
  const searchParams = useSearchParams();

  useEffect(() => {
    const tab = searchParams.get("tab");
    document.title =
      tab === "register" ? "Create Account | StoryFlow" : "Sign In | StoryFlow";
  }, [searchParams]);

  return children;
}
