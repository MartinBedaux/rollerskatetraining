import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "@/ui/styles/globals.css";
import Header from "@/ui/components/header";

import "@/ui/styles/temp.css";
import FeedbackRoot from "./ui/components/feedback/feedback-root";
import TestLoading from "./ui/components/feedback/test-loading";
import TestToast from "./ui/components/feedback/test-toast";
import TestFeedback from "./ui/components/feedback/test-feedback";

import { NextIntlClientProvider } from 'next-intl';
import { getLocale, getMessages } from 'next-intl/server';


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

export default async function RootLayout({ children }: LayoutProps<"/">) {
  const locale = await getLocale();
  const messages = await getMessages();

  return (
    <html
      lang={locale}
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col">
        <NextIntlClientProvider locale={locale} messages={messages}>
          <FeedbackRoot>
            <Header />
            <main className="flex-1 flex flex-col p-2">{children}</main>
            <TestLoading />
            <TestToast />
            <TestFeedback />
          </FeedbackRoot>
        </NextIntlClientProvider>
      </body>
    </html>
  );
}
