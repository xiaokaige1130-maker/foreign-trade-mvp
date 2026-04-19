import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";

import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: {
    default: "外贸商务后台",
    template: "%s | 外贸商务后台",
  },
  description: "面向外贸业务团队的中文商务后台，覆盖客户管理、报价、任务提醒、内容发布与 AI 助理。",
  applicationName: "外贸商务后台",
  keywords: ["外贸", "CRM", "报价", "AI 助理", "内容发布"],
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="zh-CN" className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}>
      <body className="min-h-full bg-slate-100 text-slate-900">{children}</body>
    </html>
  );
}
