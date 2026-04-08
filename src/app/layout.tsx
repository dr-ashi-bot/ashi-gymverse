import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Ora Lab — Learn, Play, Master!",
  description: "Gamified learning app for 5th-6th graders. Math, Science, Language Arts & Social Studies with achievements, quests, and power-ups!",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <head>
        <link
          href="https://fonts.googleapis.com/css2?family=Nunito:wght@400;600;700;800&display=swap"
          rel="stylesheet"
        />
      </head>
      <body className="font-sans antialiased">{children}</body>
    </html>
  );
}
