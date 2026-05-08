import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "ShieldSense — AI Cognitive Defense System",
  description: "Truecaller blocks numbers. ShieldSense blocks manipulation. Real-time AI protection against vishing, smishing, deepfake calls & psychological scams.",
  keywords: "AI cybersecurity, vishing protection, smishing detector, deepfake call detection, scam protection India",
  openGraph: {
    title: "ShieldSense — AI Cognitive Defense System",
    description: "Real-time AI protection against vishing, smishing, deepfake calls & scams.",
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
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          href="https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600;700;800;900&family=JetBrains+Mono:wght@400;500;700&family=Orbitron:wght@400;700;900&display=swap"
          rel="stylesheet"
        />
      </head>
      <body className="antialiased">{children}</body>
    </html>
  );
}
