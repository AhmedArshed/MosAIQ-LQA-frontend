import { useQuery } from 'react-query';


import { getRecentProjects } from '@/services/projectService';

export const useRecentlyProjectList = (page = 1) => {
  return useQuery(['recentProjects', page], () => getRecentProjects(), {
    keepPreviousData: true,
    // staleTime: 60,
    staleTime: 1 * 1000, // Keep the data fresh for 1 second
    cacheTime: 1 * 1000, // Cache the data for 1 second
    select: (data) => data.data, // Extract the 'data' array directly from the response
    // refetchInterval: 30 * 1000, // Refetch data every 30 seconds
  });
};