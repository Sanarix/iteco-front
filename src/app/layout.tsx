import type { Metadata } from "next";
import { Inter } from "next/font/google";
import { AppFrame } from "@/features/layout/components/AppFrame";
import { AppProviders } from "@/providers/AppProviders";
import "./globals.css";

const inter = Inter({
  subsets: ["latin", "cyrillic"],
  display: "swap",
});

export const metadata: Metadata = {
  title: "Intensco — агрегатор перевозок",
  description:
    "Intensco — агрегатор грузоперевозок. Помогаем отправителю и перевозчику договориться об условиях рейса.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="ru">
      <body className={inter.className}>
        <AppProviders>
          <AppFrame>{children}</AppFrame>
        </AppProviders>
      </body>
    </html>
  );
}
