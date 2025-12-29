import type { Metadata } from 'next'
import './globals.css'

export const metadata: Metadata = {
  title: 'Caffixo - Restaurant QR Ordering System',
  description: 'Manage your restaurant operations with QR code ordering',
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  )
}

