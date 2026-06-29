import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: {
    default: "StackVault",
    template: "%s | StackVault",
  },
  description:
    "Biblioteca pessoal para salvar ferramentas, sites e software com metadados extraidos automaticamente.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="pt-BR" className="h-full antialiased">
      <body className="min-h-full bg-[#f5f5ee] text-[#1f1f1f]">{children}</body>
    </html>
  );
}
