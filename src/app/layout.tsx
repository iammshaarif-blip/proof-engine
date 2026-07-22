import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Proof Engine — Customer Proof Mining & Asset Generation",
  description: "Turn customer conversations into marketing assets automatically.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body className="font-sans text-text-primary bg-surface-base antialiased">
        {children}
      </body>
    </html>
  );
}
