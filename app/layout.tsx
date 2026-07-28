import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Southeast Asia Medical Device Monthly Report",
  description: "July 2026 website-source medical device and packaging intelligence report.",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="zh-CN">
      <body>{children}</body>
    </html>
  );
}
