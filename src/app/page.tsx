import type { Metadata } from "next";
import { LandingPage } from "@/features/landing/components/LandingPage";

export const instant = false;

export const metadata: Metadata = {
  title: "Intensco — агрегатор перевозок",
  description:
    "Intensco — агрегатор грузоперевозок. Помогаем отправителю и перевозчику договориться об условиях рейса.",
};

export default function Home() {
  return <LandingPage />;
}
