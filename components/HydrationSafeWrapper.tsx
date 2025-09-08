"use client"

import { useState, useEffect, ReactNode } from 'react'

interface HydrationSafeWrapperProps {
  children: ReactNode
  fallback?: ReactNode
  className?: string
}

/**
 * A wrapper component that ensures its children only render on the client side
 * to prevent hydration mismatches. Useful for components that depend on browser APIs
 * or have dynamic content that differs between server and client.
 */
export function HydrationSafeWrapper({ 
  children, 
  fallback = null, 
  className 
}: HydrationSafeWrapperProps) {
  const [isMounted, setIsMounted] = useState(false)

  useEffect(() => {
    setIsMounted(true)
  }, [])

  if (!isMounted) {
    return fallback ? <div className={className}>{fallback}</div> : null
  }

  return <div className={className}>{children}</div>
}
