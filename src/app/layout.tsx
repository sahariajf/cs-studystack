import type { Metadata } from "next";
import { Geist_Mono, Noto_Serif_Ethiopic } from "next/font/google";
import localFont from "next/font/local";
import NextTopLoader from "nextjs-toploader";
import { Toaster } from "sonner";
import "./globals.css";

// Body font for the whole site: Noto Serif Ethiopic, condensed. It is a variable font, so one file
// covers every weight; the width axis lets <body> use the condensed width (font-stretch-condensed).
// Page titles and the main nav use Norwester instead (font-display).
const notoSerif = Noto_Serif_Ethiopic({
  variable: "--font-body",
  subsets: ["latin"],
  axes: ["wdth"],
  display: "swap",
});

// Norwester (SIL Open Font License, see src/fonts/norwester-LICENSE.txt): page titles and the main nav.
const norwester = localFont({
  src: "../fonts/norwester.woff2",
  variable: "--font-norwester",
  weight: "400",
  display: "swap",
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: {
    default: "CS StudyStack",
    template: "%s · CS StudyStack",
  },
  description:
    "Community-verified learning resources for computer science students.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      className={`${notoSerif.variable} ${norwester.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="flex min-h-full flex-col font-sans font-stretch-condensed">
        {/* Thin teal bar across the top while the next page loads, so a click never feels stuck. */}
        <NextTopLoader color="var(--primary)" height={3} showSpinner={false} shadow={false} zIndex={1600} />
        {children}
        <Toaster position="top-center" richColors closeButton />
      </body>
    </html>
  );
}
