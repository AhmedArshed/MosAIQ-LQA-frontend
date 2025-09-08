import { useMutation, useQueryClient } from '@tanstack/react-query';
import { createManagerUser } from '@/services/userService';
import { ManagerUserPayload, ManagerUserCreateResponse } from '@/types/user.types';
import {queryClient} from '@/app/providers'; // Adjust the import path as necessary
export function useCreateManagerUser() {
  return useMutation<ManagerUserCreateResponse, unknown, ManagerUserPayload>({
    mutationFn: (userData: ManagerUserPayload) => createManagerUser(userData),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['users'] });
    }
  });
}

