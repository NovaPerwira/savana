import type { Metadata, Viewport } from "next";
import { Poppins, Yeseva_One, Great_Vibes, Inter } from "next/font/google";
import "./globals.css";

const poppins = Poppins({
  variable: "--font-poppins",
  subsets: ["latin"],
  weight: ["400", "500", "700"],
  style: ["normal", "italic"],
});

// Only the blog post dates use Inter ("Body/Small" in the Figma type scale).
const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
  weight: "400",
});

const yeseva = Yeseva_One({
  variable: "--font-yeseva",
  subsets: ["latin"],
  weight: "400",
});

// The Figma design uses the commercial "Amoresa" script font, which is not
// available on Google Fonts. Great Vibes is the closest free stand-in; swap it
// for next/font/local once the licensed Amoresa files are added to the repo.
const amoresa = Great_Vibes({
  variable: "--font-amoresa",
  subsets: ["latin"],
  weight: "400",
});

const DESCRIPTION =
  "Refined massage and beauty treatments in the heart of Jungut Batu, Nusa Lembongan. Your complete wellness destination to unwind after island adventures.";

export const metadata: Metadata = {
  title: "Savana Spa & Salon | Nusa Lembongan",
  description: DESCRIPTION,
  openGraph: {
    type: "website",
    siteName: "Savana Spa & Salon",
    title: "Savana Spa & Salon | Nusa Lembongan",
    description: DESCRIPTION,
    locale: "en_US",
  },
};

export const viewport: Viewport = {
  themeColor: "#f8eee5",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      // The CMS sets `data-theme` on this tag before React starts (dark mode), which the server HTML cannot know.
      suppressHydrationWarning
      className={`${poppins.variable} ${yeseva.variable} ${amoresa.variable} ${inter.variable} h-full antialiased`}
    >
      {/* Browser extensions (translators, etc.) add attributes to <body> before React loads; that is not a bug in the page. */}
      <body suppressHydrationWarning className="min-h-full flex flex-col">
        {children}
      </body>
    </html>
  );
}
