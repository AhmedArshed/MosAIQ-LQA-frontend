import { useQuery } from 'react-query';



import { getProjectJobs, ProjectJobListResponse, GetProjectJobsParams } from '@/services/projectService';



export const useProjectJobList = (
  projectId: number,
  params?: GetProjectJobsParams
) => {
  return useQuery(
    ['projectJobList', projectId, params],
    () => getProjectJobs(projectId, params),
    {
      keepPreviousData: true,
      staleTime: 1 * 1000, // Keep the data fresh for 1 second
      cacheTime: 1 * 1000, // Cache the data for 1 second
      select: (response: ProjectJobListResponse) => ({
        jobs: response.data,
        pagination: response.pagination,
        status: response.status,
        message: response.message,
        meta: response.meta,
      }),
      // refetchInterval: 30 * 1000, // Refetch data every 30 seconds
    }
  );
};