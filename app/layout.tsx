import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Codex Usage",
  description: "Private local-first Codex usage dashboard.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="dark">
      <body>{children}</body>
    </html>
  );
}
