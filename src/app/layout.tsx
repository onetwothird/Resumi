import type { Metadata } from "next";
import { Bricolage_Grotesque, Lora, Source_Sans_3 } from "next/font/google";
import { ClerkProvider } from "@clerk/nextjs";
import LoadingProvider from "@/components/ui/LoadingProvider";
import "./globals.css";

const body = Source_Sans_3({ subsets: ["latin"], variable: "--font-body" });
const heading = Bricolage_Grotesque({ subsets: ["latin"], variable: "--font-heading" });
// Used inside the serif resume templates.
const serif = Lora({ subsets: ["latin"], variable: "--font-serif" });

export const metadata: Metadata = {
  title: "Resumi: build your resume step by step",
  description: "A free, open-source resume builder. Answer one section at a time, pick a design, download a PDF.",
  icons: { icon: "/icon/icons.png", apple: "/icon/icons.png" },
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <ClerkProvider
      appearance={{
        variables: { colorBackground: "#ffffff", colorPrimary: "#1f4fd8", colorForeground: "#14213d" },
      }}
    >
      <html lang="en">
        <body className={`${body.variable} ${heading.variable} ${serif.variable} font-sans text-ink antialiased`}>
          <LoadingProvider>{children}</LoadingProvider>
        </body>
      </html>
    </ClerkProvider>
  );
}
