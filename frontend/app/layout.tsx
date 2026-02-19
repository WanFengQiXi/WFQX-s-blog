import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css"; 
import { AuthProvider } from "@/context/AuthContext";
import UserWidget from "@/components/UserWidget";

const inter = Inter({ subsets: ["latin"] });

export const metadata: Metadata = {
  title: "晚风起兮的博客",
  description: "记录技术与生活",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="zh-CN">
      <body className={inter.className}>
        <AuthProvider>
          
          <UserWidget />
          
          {children}
        </AuthProvider>
      </body>
    </html>
  );
}