import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "NexaMind AI — Vos connaissances, réunies",
  description: "Retrouvez rapidement les ressources et connaissances de votre équipe avec NexaMind AI.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="fr">
      <body>{children}</body>
    </html>
  );
}
