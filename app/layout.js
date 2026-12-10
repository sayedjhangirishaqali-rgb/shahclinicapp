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

export const metadata = {
  title: {
    default: "Shah Clinic & Medical Store — Trusted Family Healthcare",
    template: "%s | Shah Clinic & Medical Store",
  },
  description:
    "Shah Clinic & Medical Store: experienced doctors, complete family healthcare, lab tests, vaccination and a fully-licensed medical store with genuine medicines and home delivery.",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en" className={`${geistSans.variable} ${geistMono.variable} h-full scroll-smooth antialiased`}>
      <body className="flex min-h-full flex-col bg-[#f7faf9] font-sans text-slate-800">{children}</body>
    </html>
  );
}
