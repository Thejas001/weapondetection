import type { Metadata, Viewport } from 'next'
import { Geist, Geist_Mono } from 'next/font/google'
import { Analytics } from '@vercel/analytics/next'
import { Toaster } from 'sonner'
import SessionGuard from '@/components/session-guard'
import './globals.css'

const _geist = Geist({ subsets: ["latin"] });
const _geistMono = Geist_Mono({ subsets: ["latin"] });

export const metadata: Metadata = {
  title: 'SentinelAI - Weapon Detection System',
  description: 'AI-powered weapon detection and security monitoring dashboard',
  icons: {
    icon: [
      {
        url: '/icon-light-32x32.png',
        media: '(prefers-color-scheme: light)',
      },
      {
        url: '/icon-dark-32x32.png',
        media: '(prefers-color-scheme: dark)',
      },
      {
        url: '/icon.svg',
        type: 'image/svg+xml',
      },
    ],
    apple: '/apple-icon.png',
  },
}

export const viewport: Viewport = {
  themeColor: '#1a1a2e',
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html lang="en">
      <body className="font-sans antialiased">
        <SessionGuard expectedRole="user">
          {children}
          <Toaster
            position="top-right"
            toastOptions={{
              style: {
                background: 'oklch(0.17 0.008 260)',
                border: '1px solid oklch(0.25 0.01 260)',
                color: 'oklch(0.95 0 0)',
              },
            }}
          />
          <Analytics />
        </SessionGuard>
      </body>
    </html>
  )
}
