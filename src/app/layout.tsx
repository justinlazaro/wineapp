import type { Metadata } from "next"
import { Geist } from "next/font/google"
import "./globals.css"
import { SessionProvider } from "next-auth/react"

const geist = Geist({ subsets: ["latin"], variable: "--font-geist" })

export const metadata: Metadata = {
  title: "Wine Tracker",
  description: "Track your wine cellar and explore critic scores from Wine Spectator, Wine Advocate, James Suckling, and more.",
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={geist.variable}>
      <body className="font-sans antialiased bg-[#fafaf8] text-gray-900">
        <SessionProvider>{children}</SessionProvider>
      </body>
    </html>
  )
}
