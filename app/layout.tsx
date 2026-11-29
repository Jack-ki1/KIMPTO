import type { Metadata } from "next";
import type { ReactNode } from "react";
import "./globals.css";

export const metadata: Metadata = {
  title: "KIMPTO — Visual Prompt Studio",
  description:
    "Turn ideas, screenshots and visual references into detailed, build-ready prompts for AI coding agents. Made for modern websites, motion and 3D.",
  applicationName: "KIMPTO",
  themeColor: "#C2B0DC",
  icons: { icon: "/favicon.svg" },
};

export default function RootLayout({ children }: Readonly<{ children: ReactNode }>) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
