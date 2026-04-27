import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import * as api from '../api';
import type { ChorePayload, EditScope } from '../types';

export function useChores(start: string, end: string) {
  return useQuery({
    queryKey: ['chores', start, end],
    queryFn: () => api.getChores(start, end),
    enabled: !!start && !!end,
  });
}

function useChoresMutation<TVariables>(
  mutationFn: (vars: TVariables) => Promise<unknown>
) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn,
    onSuccess: () => qc.invalidateQueries({ queryKey: ['chores'] }),
  });
}

export function useCreateChore() {
  return useChoresMutation((payload: ChorePayload) => api.createChore(payload));
}

export function useUpdateChore() {
  return useChoresMutation(
    (vars: { id: number; payload: ChorePayload; scope: EditScope; originalDate: string }) =>
      api.updateChore(vars.id, { ...vars.payload, scope: vars.scope, originalDate: vars.originalDate })
  );
}

export function useDeleteChore() {
  return useChoresMutation(
    (vars: { id: number; scope: EditScope; originalDate: string }) =>
      api.deleteChore(vars.id, { scope: vars.scope, originalDate: vars.originalDate })
  );
}

export function useCompleteChore() {
  return useChoresMutation(
    (vars: { id: number; originalDate: string }) =>
      api.completeChore(vars.id, vars.originalDate)
  );
}

export function useUncompleteChore() {
  return useChoresMutation(
    (vars: { id: number; originalDate: string }) =>
      api.uncompleteChore(vars.id, vars.originalDate)
  );
}
