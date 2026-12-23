import type { Metadata } from "next";
import { ScheduleFeed } from "@/components/ScheduleFeed";

export const metadata: Metadata = {
  title: "Weekly Schedule",
};

export default function SchedulePage() {
  return <ScheduleFeed />;
}
