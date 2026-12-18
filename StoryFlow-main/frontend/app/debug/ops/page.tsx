import type { Metadata } from "next";

import { OpsStatusPanel } from "@/components/ops-status-panel";

export const metadata: Metadata = {
  title: "Ops Status",
  description: "Signed-in operational status view for StoryFlow services.",
  robots: {
    index: false,
    follow: false,
  },
};

export default function OpsStatusPage() {
  return <OpsStatusPanel />;
}
