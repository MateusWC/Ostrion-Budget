import type { Metadata } from "next";
import { Inter, Great_Vibes } from "next/font/google";
import "./globals.css";

const inter = Inter({ subsets: ["latin"] });
const greatVibes = Great_Vibes({ subsets: ["latin"], weight: "400" });

export const metadata: Metadata = {
  title: "Ostrion - Sistema de Orçamentos Inteligente",
  description: "Crie orçamentos profissionais, gere PDFs e compartilhe online com seus clientes.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="pt-BR" style={{ '--font-great-vibes': greatVibes.style.fontFamily } as React.CSSProperties}>
      <body className={inter.className}>{children}</body>
    </html>
  );
}

