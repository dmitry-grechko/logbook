import type { Metadata } from "next";
import { LandingPage } from "@/components/marketing/LandingPage";
import "@/styles/landing.css";

export const metadata: Metadata = {
  title: "Logbook — a quiet record of every mile you've flown",
  description:
    "Connect your Gmail. Logbook detects every airline itinerary and visualizes your travel as a globe, a timeline, and a yearly wrap.",
  openGraph: {
    title: "Logbook — a quiet record of every mile you've flown",
    description:
      "Connect your Gmail. Logbook detects every airline itinerary and visualizes your travel as a globe, a timeline, and a yearly wrap.",
    type: "website",
  },
};

export default function HomePage() {
  return <LandingPage />;
}
