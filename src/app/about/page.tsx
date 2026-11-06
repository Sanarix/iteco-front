import type { Metadata } from "next";
import { AboutPage } from "@/features/about/components/AboutPage";

export const instant = false;

export const metadata: Metadata = {
  title: "О компании — Intensco",
  description:
    "Intensco — площадка автомобильных грузоперевозок. Грузоотправители размещают заявки, перевозчики предлагают ставку.",
};

export default function AboutRoute() {
  return <AboutPage />;
}
