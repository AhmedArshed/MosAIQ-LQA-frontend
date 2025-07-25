import type { Metadata } from 'next'
import './globals.css'
import NextTopLoader from 'nextjs-toploader';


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
      <body>
        <StoreProviders>
          <QueryProvider>
          <NextTopLoader
  color="#00a875"
  initialPosition={0.08}
  crawlSpeed={200}
  height={3}
  crawl={true}
  showSpinner={true}
  easing="ease"
  speed={200}
  shadow="0 0 10px #00a875,0 0 5px #00a875"
  template='<div class="bar" role="bar"><div class="peg"></div></div> 
  <div class="spinner" role="spinner"><div class="spinner-icon"></div></div>'
  zIndex={1600}
  showAtBottom={false}
/>
          {children}
          </QueryProvider>
        </StoreProviders>
      </body>
    </html>
  )
}
