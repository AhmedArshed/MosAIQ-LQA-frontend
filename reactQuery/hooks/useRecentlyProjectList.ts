import { useQuery } from '@tanstack/react-query';


import { getRecentProjects } from '@/services/projectService';

export const useRecentlyProjectList = (page = 1) => {
  return useQuery({
    queryKey: ['recentProjects', page],
    queryFn: () => getRecentProjects(),
    placeholderData: (previousData) => previousData, // replaces keepPreviousData
    // staleTime: 60,
    staleTime: 1 * 1000, // Keep the data fresh for 1 second
    gcTime: 1 * 1000, // replaces cacheTime
    select: (data) => data.data, // Extract the 'data' array directly from the response
    // refetchInterval: 30 * 1000, // Refetch data every 30 seconds
  });
};