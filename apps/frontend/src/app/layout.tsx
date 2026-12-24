import type { Metadata } from "next";
import { Fraunces, Inter, Courier_Prime } from "next/font/google";
import "./globals.css";
import { AuthHydrator } from "@/components/auth/AuthHydrator";
import { ReactQueryProvider } from "@/lib/providers/ReactQueryProvider";
import { Toaster } from "sonner";


const fraunces = Fraunces({
  subsets: ["latin"],
  variable: "--font-fraunces",
  display: "swap",
});

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  display: "swap",
});

const courierPrime = Courier_Prime({
  weight: ["400", "700"],
  subsets: ["latin"],
  variable: "--font-courier-prime",
  display: "swap",
});

export const metadata: Metadata = {
  title: "BooksExchange — Every book has a story. Now it can prove it.",
  description:
    "A point-based physical book swapping platform with dynamic book journey tracking, AI condition valuation, community stalls, and reader passports.",
  keywords: ["book exchange", "book swap", "living book passport", "community library", "book points"],
  icons: {
    icon: [
      { url: "/icon.svg", type: "image/svg+xml" },
      { url: "/favicon.ico", sizes: "32x32" },
      { url: "/favicon-32x32.png", sizes: "32x32", type: "image/png" },
    ],
    shortcut: "/favicon.ico",
    apple: "/apple-touch-icon.png",
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html
      lang="en"
      suppressHydrationWarning
      className={`${fraunces.variable} ${inter.variable} ${courierPrime.variable}`}
    >
      <body
        suppressHydrationWarning
        className="bg-paper text-ink font-body min-h-screen flex flex-col"
      >
        <ReactQueryProvider>
          <AuthHydrator>{children}</AuthHydrator>
          <Toaster
            position="bottom-right"
            closeButton
            theme="light"
            toastOptions={{
              className: "font-body text-ink border-paper-line bg-paper-card shadow-card",
            }}
          />
        </ReactQueryProvider>
      </body>
    </html>
  );
}
