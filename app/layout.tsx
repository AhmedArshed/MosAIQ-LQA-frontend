import type { Metadata } from 'next'
import './globals.css'

export const metadata: Metadata = {
  title: 'MosAIQ LQA',
  description: 'MosAIQ LQA Application',
  generator: 'v0.dev',
  icons: {
    icon: [
      { url: '/favicon.svg', type: 'image/svg+xml' },
      { url: '/favicon.png', type: 'image/png' },
    ],
    shortcut: '/favicon.png',
    apple: '/favicon.png',
  },
}

import { StoreProviders, QueryProvider } from './providers'

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head suppressHydrationWarning>
        <link href="https://fonts.googleapis.com/icon?family=Material+Icons+Round" rel="stylesheet" />
      </head>
      <body suppressHydrationWarning>
        <StoreProviders>
          <QueryProvider>
            {children}
          </QueryProvider>
        </StoreProviders>
      </body>
    </html>
  )
}
