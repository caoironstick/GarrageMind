import { type Metadata, type Viewport } from 'next'
import './globals.css'

export const metadata: Metadata = {
  title: 'GarageMind - AI车模收藏管理',
  description: 'AI-powered 1:64 diecast car collection manager',
  manifest: '/manifest.json',
  appleWebApp: {
    capable: true,
    statusBarStyle: 'black-translucent',
    title: 'GarageMind',
  },
}

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  maximumScale: 5,
  themeColor: '#d4af37',
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="zh-CN" className="dark">
      <head>
        <link rel="apple-touch-icon" href="/icons/icon-192x192.png" />
        <link rel="icon" href="/icons/icon-192x192.png" />
        <link rel="manifest" href="/manifest.json" />
        <meta name="theme-color" content="#d4af37" />
        <meta name="description" content="AI-powered 1:64 diecast car collection manager" />
      </head>
      <body className="min-h-screen bg-garage-900">
        {children}
      </body>
    </html>
  )
}
