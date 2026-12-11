import type { Metadata } from "next";
import { StatusPage } from "@/components/shared/status-page";

export const metadata: Metadata = { robots: { index: false, follow: true } };

export default function NotFound() {
  return <StatusPage kind="not-found" />;
}
