import type { Metadata } from "next";
import { LandingPage } from "@/components/landing-page";

export const metadata: Metadata = {
  title: "Offerly — Every round. One clear view.",
  description:
    "A private placement tracker for on-campus and off-campus applications. Log every shortlist, OA, interview, and offer in one calm view.",
};

export default function HomePage() {
  return <LandingPage />;
}
