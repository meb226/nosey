import type { Metadata, Viewport } from 'next'
import localFont from 'next/font/local'
import palette from '@/palette.json'
import './globals.css'

// The files live in the repo. next/font/google downloads them on every build,
// and a deploy failed when that download did. adjustFontFallback is off because
// its stand-in font would answer for accented letters before latin-ext could.
const epilogue = localFont({
  src: './fonts/epilogue-latin-wght-normal.woff2',
  weight: '100 900',
  variable: '--font-epilogue',
  display: 'swap',
  adjustFontFallback: false,
  declarations: [
    {
      prop: 'unicode-range',
      value:
        'U+0000-00FF,U+0131,U+0152-0153,U+02BB-02BC,U+02C6,U+02DA,U+02DC,U+0304,U+0308,U+0329,U+2000-206F,U+20AC,U+2122,U+2191,U+2193,U+2212,U+2215,U+FEFF,U+FFFD',
    },
  ],
})

// Accents beyond Western Europe (č, š, ő), which wine labels do use.
const epilogueExt = localFont({
  src: './fonts/epilogue-latin-ext-wght-normal.woff2',
  weight: '100 900',
  variable: '--font-epilogue-ext',
  display: 'swap',
  preload: false,
  adjustFontFallback: false,
  declarations: [
    {
      prop: 'unicode-range',
      value:
        'U+0100-02BA,U+02BD-02C5,U+02C7-02CC,U+02CE-02D7,U+02DD-02FF,U+0304,U+0308,U+0329,U+1D00-1DBF,U+1E00-1E9F,U+1EF2-1EFF,U+2020,U+20A0-20AB,U+20AD-20C0,U+2113,U+2C60-2C7F,U+A720-A7FF',
    },
  ],
})

// Only ever sets the word "Nosey".
const grandstander = localFont({
  src: './fonts/grandstander-latin-wght-normal.woff2',
  weight: '100 900',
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
    <html lang="en" className={`${epilogue.variable} ${epilogueExt.variable} ${grandstander.variable}`}>
      <body className="bg-ground font-sans text-ink antialiased">{children}</body>
    </html>
  )
}
