import type { Metadata } from "next";
import { Toaster } from "sonner";
import "./globals.css";

export const metadata: Metadata = {
  title: "管理后台 - ComicPilot",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="zh" className="dark" suppressHydrationWarning>
      <body className="min-h-screen bg-neutral-950 text-white antialiased">
        {children}
        <Toaster position="top-right" theme="dark" />
      </body>
    </html>
  );
}
