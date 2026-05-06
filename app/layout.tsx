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
  title: "상상우리 — 시니어 일자리 매칭",
  description: "시니어와 일자리를 자동으로 연결하는 상상우리 매칭 시스템",
};

function NavBar() {
  return (
    <nav className="bg-blue-700 text-white px-6 py-4 flex gap-8 items-center shadow">
      <span className="text-2xl font-bold tracking-tight">상상우리</span>
      <a href="/register" className="text-xl hover:underline">프로필 등록</a>
      <a href="/recommendations" className="text-xl hover:underline">추천 목록</a>
      <a href="/admin" className="text-xl hover:underline">담당자 대시보드</a>
    </nav>
  );
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="ko"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col">
        <NavBar />
        {children}
      </body>
    </html>
  );
}
