import type { Metadata, Viewport } from "next";
import { GeistMono } from "geist/font/mono";
import { GeistSans } from "geist/font/sans";
import "./globals.css";


export const metadata: Metadata = {
  title: {
    default: "LearnPath",
    template: "%s | LearnPath",
  },
  description:
    "LearnPath is a demo learning platform: discover courses, follow learning paths, take notes, and track your progress.",
};

export const viewport: Viewport = {
  colorScheme: "dark",
  themeColor: "#0b0f14",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      className={`${GeistSans.variable} ${GeistMono.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col">{children}</body>
    </html>
  );
}
