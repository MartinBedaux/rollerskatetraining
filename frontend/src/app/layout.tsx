import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "@/ui/styles/globals.css";
import Header from "@/ui/components/header";

import "@/ui/styles/temp.css";


const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "RollerSkateTraining",
  description: "App/site for RollerSkateTraining",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col">
        <Header />
        <main className="flex-1 flex flex-col p-2">{children}</main>
      </body>
    </html>
  );
}
