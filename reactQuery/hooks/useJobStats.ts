import { useQuery } from '@tanstack/react-query'
import { getJobStats } from '@/services/jobService'

export function useJobStats() {
  return useQuery({
    queryKey: ['jobStats'],
    queryFn: () => getJobStats()
  })
}