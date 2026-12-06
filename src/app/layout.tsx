import type { Metadata } from "next";
import { JetBrains_Mono, Newsreader, Plus_Jakarta_Sans } from "next/font/google";
import type { ReactNode } from "react";
import { StudyTutorDock } from "@/components/StudyTutorDock";
import { StudyTutorProvider } from "@/components/StudyTutorProvider";
import { ThemeProvider } from "@/components/ThemeProvider";
import "./globals.css";

const jakarta = Plus_Jakarta_Sans({
  subsets: ["latin"],
  variable: "--font-sans",
  display: "swap"
});

const newsreader = Newsreader({
  subsets: ["latin"],
  variable: "--font-serif",
  display: "swap"
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ["latin"],
  variable: "--font-mono",
  display: "swap"
});

export const metadata: Metadata = {
  title: "CDA Hub — AI for Software Engineers",
  description:
    "Understand AI. Build with AI. Engineer AI-powered applications—covering LLM APIs, RAG, Agents, AI Coding Tools, Production Guardrails, and 5 Hands-On Projects."
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html
      lang="en"
      data-theme="light"
      className={`${jakarta.variable} ${newsreader.variable} ${jetbrainsMono.variable}`}
    >
      <body>
        <a href="#main-content" className="skip-link">
          Skip to content
        </a>
        <ThemeProvider>
          <StudyTutorProvider>
            {children}
            <StudyTutorDock />
          </StudyTutorProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}
