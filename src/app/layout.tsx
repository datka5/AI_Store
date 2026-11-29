import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "AI Store — Bảng báo giá tài khoản AI & Dịch vụ số",
  description:
    "Bảng báo giá cập nhật liên tục cho ChatGPT, Cursor AI Pro, Claude Max, Codex AI, Gemini Pro, Deepseek và các dịch vụ số.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="vi" className="dark" suppressHydrationWarning>
      <body
        className="min-h-screen font-sans antialiased"
        suppressHydrationWarning
      >
        {children}
      </body>
    </html>
  );
}
