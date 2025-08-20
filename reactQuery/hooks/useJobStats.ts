import { useQuery } from 'react-query'
import { getJobStats } from '@/services/jobService'

export function useJobStats() {
  return useQuery('jobStats', () => getJobStats())
}