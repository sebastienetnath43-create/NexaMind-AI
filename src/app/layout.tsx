import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "NexaMind AI — Vos connaissances, réunies",
  description: "Retrouvez rapidement vos ressources et vos connaissances avec NexaMind AI.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="fr">
      <body>{children}</body>
    </html>
  );
}
