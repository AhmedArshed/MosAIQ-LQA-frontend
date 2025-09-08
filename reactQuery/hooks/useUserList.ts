import { useQuery } from '@tanstack/react-query';


import { getUsers } from '@/services/userService';

export const useUserList = (page = 1) => {
  return useQuery({
    queryKey: ['users', page],
    queryFn: () => getUsers(),
    placeholderData: (previousData) => previousData, // replaces keepPreviousData
    staleTime: 60000,
    select: (data) => data?.data,
  });
};