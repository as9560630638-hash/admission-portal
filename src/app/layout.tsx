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
  title: "Admission Portal — Smart Admission. Better Management.",
  description: "A complete admission and student management system for universities, colleges, and computer centres across India. Manage courses, fees, documents, and coordinators in one place.",
  keywords: ["admission portal", "student management", "computer centre", "university admission", "India"],
  openGraph: {
    title: "Admission Portal — Smart Admission. Better Management.",
    description: "A complete admission and student management system for universities, colleges, and computer centres across India.",
    type: "website",
    locale: "en_IN",
    siteName: "Admission Portal",
  },
  twitter: {
    card: "summary_large_image",
    title: "Admission Portal — Smart Admission. Better Management.",
    description: "Complete admission and student management system for universities, colleges, and computer centres.",
  },
  themeColor: "#581c87",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col">{children}</body>
    </html>
  );
}
