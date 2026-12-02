import { Analytics } from '@vercel/analytics/next'
import type { Metadata, Viewport } from 'next'
import './globals.css'

export const metadata: Metadata = {
  title: 'GreenEFX | Student Management',
  description: 'A connected student lifecycle management platform for GreenEFX IT Training.',
  generator: 'v0.app',
  icons: {
    icon: [
      {
        url: 'https://www.greenefxmedia.com/img/fav.png',
        media: '(prefers-color-scheme: light)',
      },
      {
        url: 'https://www.greenefxmedia.com/img/fav.png',
        media: '(prefers-color-scheme: dark)',
      },
      {
        url: 'https://www.greenefxmedia.com/img/fav.png',
        type: 'image/svg+xml',
      },
    ],
    apple: '/apple-icon.png',
  },
}

export const viewport: Viewport = {
  colorScheme: 'light',
  themeColor: '#f7f9f6',
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html lang="en">
      <body className="antialiased">
        {children}
        {process.env.NODE_ENV === 'production' && <Analytics />}
      </body>
    </html>
  )
}
