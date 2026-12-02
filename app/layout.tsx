import type { Metadata, Viewport } from "next"
import localFont from "next/font/local"

import { site } from "@/content"
import { C, cssVars } from "@/styles/tokens"

import "./globals.css"

/* Display: Unbounded 800, lowercase only. Text: Familjen Grotesk 400 and 600. Both OFL, local. */
const unbounded = localFont({
  src: "../fonts/unbounded-800.woff2",
  weight: "800",
  variable: "--font-unbounded",
  display: "swap",
})
const familjen = localFont({
  src: "../fonts/familjen-400-600.woff2",
  weight: "400 600",
  variable: "--font-familjen",
  display: "swap",
})

export const metadata: Metadata = {
  title: site.title,
  description: site.description,
}

export const viewport: Viewport = {
  themeColor: C.accent,
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${unbounded.variable} ${familjen.variable}`} style={cssVars}>
      <body>{children}</body>
    </html>
  )
}
