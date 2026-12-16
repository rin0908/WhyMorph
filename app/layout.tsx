import type { Metadata, Viewport } from "next";
import type { ReactNode } from "react";
import "./globals.css";

export const metadata: Metadata = {
  title: "WhyMorph | Cause & Effect Lab",
  description:
    "火山や雨と雷のしくみを、条件を変えて確かめる学習アプリ。GPTで自分の疑問から実験も作れます。",
  icons: {
    icon: "/favicon.svg",
    shortcut: "/favicon.svg",
  },
  openGraph: {
    title: "WhyMorph | Cause & Effect Lab",
    description: "「なぜ？」を、操作できる学びへ。",
    images: ["/og.png"],
    locale: "ja_JP",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "WhyMorph | Cause & Effect Lab",
    description: "「なぜ？」を、操作できる学びへ。",
    images: ["/og.png"],
  },
};

export const viewport: Viewport = {
  colorScheme: "dark",
  themeColor: "#101316",
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="ja">
      <body>{children}</body>
    </html>
  );
}
