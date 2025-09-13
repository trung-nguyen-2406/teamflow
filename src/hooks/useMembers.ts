import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import * as membersApi from '../api/membersApi';
import type { Member } from '../types';

export function useMembers() {
  return useQuery({ queryKey: ['members'], queryFn: membersApi.fetchMembers });
}

export function useCreateMember() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: membersApi.createMember,
  onSuccess: () => queryClient.invalidateQueries({ queryKey: ['members'] })
  });
}

export function useUpdateMember() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, updates }: { id: string; updates: Partial<Member> }) => membersApi.updateMember(id, updates),
  onSuccess: () => queryClient.invalidateQueries({ queryKey: ['members'] })
  });
}

export function useDeleteMember() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: membersApi.deleteMember,
  onSuccess: () => queryClient.invalidateQueries({ queryKey: ['members'] })
  });
}
