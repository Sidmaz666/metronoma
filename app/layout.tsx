import type { Metadata, Viewport } from "next";
import {
  Audiowide,
  Cinzel_Decorative,
  JetBrains_Mono,
  Oswald,
  Playfair_Display,
  Share_Tech_Mono,
  Special_Elite,
  VT323,
} from "next/font/google";
import "./globals.css";

const playfair = Playfair_Display({
  variable: "--font-playfair",
  subsets: ["latin"],
  weight: ["400", "700", "900"],
  style: ["normal", "italic"],
});

const jetbrainsMono = JetBrains_Mono({
  variable: "--font-jetbrains",
  subsets: ["latin"],
  weight: ["400", "500", "700"],
});

const oswald = Oswald({
  variable: "--font-oswald",
  subsets: ["latin"],
  weight: ["400", "500", "700"],
});

const specialElite = Special_Elite({
  variable: "--font-special-elite",
  subsets: ["latin"],
  weight: "400",
});

const cinzel = Cinzel_Decorative({
  variable: "--font-cinzel",
  subsets: ["latin"],
  weight: ["400", "700", "900"],
});

const shareTechMono = Share_Tech_Mono({
  variable: "--font-share-tech",
  subsets: ["latin"],
  weight: "400",
});

const audiowide = Audiowide({
  variable: "--font-audiowide",
  subsets: ["latin"],
  weight: "400",
});

const vt323 = VT323({
  variable: "--font-vt323",
  subsets: ["latin"],
  weight: "400",
});

const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL ?? "https://metronoma.app";

export const metadata: Metadata = {
  applicationName: "Metronoma",
  title: {
    default: "Precision Metronome — Metronoma",
    template: "%s — Metronoma",
  },
  description:
    "Precision metronome with mechanical visualizers, canvas rhythm effects, tap tempo, and a lookahead Web Audio scheduler.",
  keywords: [
    "metronome",
    "precision metronome",
    "online metronome",
    "music practice",
    "tap tempo",
    "time signatures",
    "rhythm",
    "metronome app",
  ],
  category: "music",
  authors: [{ name: "Metronoma" }],
  creator: "Metronoma",
  alternates: { canonical: SITE_URL },
  metadataBase: new URL(SITE_URL),
  openGraph: {
    type: "website",
    url: SITE_URL,
    siteName: "Metronoma",
    title: "Precision Metronome — Metronoma",
    description:
      "Precision metronome with mechanical visualizers, canvas rhythm effects, tap tempo, and a lookahead Web Audio scheduler.",
    images: [
      {
        url: "/preview.png",
        width: 1312,
        height: 893,
        alt: "Metronoma — Precision Metronome",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Precision Metronome — Metronoma",
    description:
      "Precision metronome with mechanical visualizers, canvas rhythm effects, tap tempo, and a lookahead Web Audio scheduler.",
    images: ["/preview.png"],
  },
  appleWebApp: {
    capable: true,
    title: "Metronoma",
    statusBarStyle: "black-translucent",
  },
  formatDetection: {
    telephone: false,
    address: false,
    email: false,
  },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  maximumScale: 1,
  userScalable: false,
  viewportFit: "cover",
  themeColor: "#3e2723",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      className={`${playfair.variable} ${jetbrainsMono.variable} ${oswald.variable} ${specialElite.variable} ${cinzel.variable} ${shareTechMono.variable} ${audiowide.variable} ${vt323.variable} h-full antialiased`}
    >
      <body className="antialiased">
        {children}
      </body>
    </html>
  );
}
