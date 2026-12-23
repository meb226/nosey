import type { Metadata, Viewport } from 'next'
import { Epilogue, Grandstander } from 'next/font/google'
import palette from '@/palette.json'
import './globals.css'

// Self-hosted by next/font: no request to Google at runtime, no layout shift
// when it swaps in, and nothing to load on a phone with one bar of signal.
const epilogue = Epilogue({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700', '800'],
  variable: '--font-epilogue',
  display: 'swap',
})

// Only ever sets the word "Nosey".
const grandstander = Grandstander({
  subsets: ['latin'],
  weight: '800',
  variable: '--font-logo',
  display: 'swap',
})

export const metadata: Metadata = {
  title: 'Nosey',
  description: 'A wine tasting journal.',
  appleWebApp: { capable: true, statusBarStyle: 'default', title: 'Nosey' },
}

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  // The save button sits where the home indicator is.
  viewportFit: 'cover',
  themeColor: palette.ground,
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${epilogue.variable} ${grandstander.variable}`}>
      <body className="bg-ground font-sans text-ink antialiased">{children}</body>
    </html>
  )
}
