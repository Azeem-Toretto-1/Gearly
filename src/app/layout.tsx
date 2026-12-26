import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import { IntroSequenceProvider } from "@/components/animations/IntroSequenceProvider";
import { SmoothScrollProvider } from "@/components/animations/SmoothScrollProvider";
import { Navbar } from "@/components/layout/Navbar";
import { CustomCursor } from "@/components/ui/CustomCursor";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "GEARLY — Precision 3D Gaming Hardware",
  description:
    "Immersive 3D gaming accessories store featuring precision-engineered hardware.",
  icons: {
    icon: [{ url: "/images/gearly-logo.png", type: "image/png" }],
    apple: [{ url: "/images/gearly-logo.png", type: "image/png" }],
  },
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      className={`${geistSans.variable} ${geistMono.variable} dark h-full antialiased`}
    >
      <body className="min-h-full flex flex-col bg-[#08090D] text-foreground">
        <CustomCursor />
        <SmoothScrollProvider>
          <IntroSequenceProvider>
            <Navbar />
            {children}
          </IntroSequenceProvider>
        </SmoothScrollProvider>
      </body>
    </html>
  );
}
