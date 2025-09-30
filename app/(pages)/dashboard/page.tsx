'use client'

import { withAuth } from '@/hoc/withAuth'
import { Card } from '@/components/ui/card'
import { Skeleton } from '@/components/ui/skeleton'
import { useProjectList } from '@/reactQuery/hooks/useProjectList'
import { useUserList } from '@/reactQuery/hooks/useUserList'
import { useJobStats } from '@/reactQuery/hooks/useJobStats'
import { useAppSelector } from '@/store/hooks'
import { useRouter } from 'next/navigation'
import { useEffect } from 'react'
import LinguistDashboard from '@/components/linguistic-dashboard/LinguistDashboard'

function DashboardPage() {
  const { user } = useAppSelector((state) => state.auth)
  const router = useRouter()

  // Wait until auth is hydrated to avoid rendering the wrong UI first
  if (!user || !user.role) {
    return null
  }

  // Linguist role should see the linguist dashboard within this route
  if (String(user.role).toLowerCase() === 'linguist') {
    return <LinguistDashboard />
  }

  // PM/Admin redirect straight to projects
  useEffect(() => {
    router.replace('/projects')
  }, [router])

  return null
}

export default withAuth(DashboardPage)