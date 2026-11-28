import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "E7 Celestia — Guild War Intelligence",
  description: "Encontre defesas de Guild War, analise counters e monte ataques com os heróis que você possui."
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="pt-BR">
      <body>{children}</body>
    </html>
  );
}