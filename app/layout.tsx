import type { Metadata } from 'next'
import './globals.css'

export const metadata: Metadata = {
  title: 'MosAIQ LQA',
  description: 'MosAIQ LQA Application',
  generator: 'v0.dev',
}

import { StoreProviders, QueryProvider } from './providers'

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html lang="en">
      <head>
        <link href="https://fonts.googleapis.com/icon?family=Material+Icons+Round" rel="stylesheet" />
      </head>
      <body>
        <StoreProviders>
          <QueryProvider>
            {children}
          </QueryProvider>
        </StoreProviders>
      </body>
    </html>
  )
}
