import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Service Request Operations",
  description: "Operations dashboard for monitoring service requests.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
