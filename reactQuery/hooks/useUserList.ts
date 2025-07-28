import { useQuery } from 'react-query';


import { getUsers } from '@/services/userService';

export const useUserList = (page = 1) => {
  return useQuery(['users', page], () => getUsers(), {
    keepPreviousData: true,
    staleTime: 60000,
    select: (data) => data?.data ,
  });
};