import type { Metadata } from "next";
import { SettingsPage } from "@/features/auth/components/SettingsPage";

export const instant = false;

export const metadata: Metadata = {
  title: "Настройки — Intensco",
};

export default function SettingsRoute() {
  return <SettingsPage />;
}
