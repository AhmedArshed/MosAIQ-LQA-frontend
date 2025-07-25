'use client'

import { useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { useAppSelector } from '@/store/hooks'


export function withAuth<P extends React.PropsWithChildren<unknown>>(WrappedComponent: React.ComponentType<P>, allowedRoles?: string[]) {
  const ComponentWithAuth = (props: P) => {
    const router = useRouter()
    const { isAuthenticated, token, user } = useAppSelector((state) => state.auth)

    useEffect(() => {
      if (!isAuthenticated || !token) {
        router.replace('/login')
      } else if (allowedRoles && (!user?.role || !allowedRoles.includes(user.role))) {
        router.replace('/unauthorized')
      }
    }, [isAuthenticated, token, user?.role])

    if (!isAuthenticated || !token) return null

    return <WrappedComponent {...props} />
  }

  return ComponentWithAuth
}
