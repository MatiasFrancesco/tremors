import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Tremor",
  description: "Visualizzazione in tempo reale dei terremoti nel mondo",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="it">
      <body>{children}</body>
    </html>
  );
}
