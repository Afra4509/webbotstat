import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "WebMonitor — Real-time Website Status Dashboard",
  description:
    "Monitor website uptime, SSL certificates, DNS records, response time, and HTTP status codes in real-time. Built for aeferalow.my.id, feragabut.my.id, and more.",
  keywords: [
    "website monitor",
    "uptime checker",
    "SSL monitor",
    "DNS lookup",
    "response time",
    "website status",
  ],
  openGraph: {
    title: "WebMonitor Dashboard",
    description: "Real-time website monitoring dashboard",
    type: "website",
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
