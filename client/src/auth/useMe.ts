import { useQuery } from '@tanstack/react-query';
import api from '../api';

export type Me = { email: string; rollNo: string; verifiedStudent: boolean };

export function useMe() {
  return useQuery<Me>({
    queryKey: ['me'],
    queryFn: async () => (await api.get('/auth/me')).data,
    staleTime: 5 * 60 * 1000,
    retry: false,
  });
}