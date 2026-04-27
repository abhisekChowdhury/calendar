import type { CalendarEvent, ChorePayload, EditScope, Member } from './types';

async function request<T>(url: string, init?: RequestInit): Promise<T> {
  const res = await fetch(url, {
    headers: { 'Content-Type': 'application/json' },
    ...init,
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({ error: res.statusText }));
    throw new Error((err as { error: string }).error ?? res.statusText);
  }
  return res.json() as Promise<T>;
}

// ── Members ────────────────────────────────────────────────────────────────

export const getMembers = () => request<Member[]>('/api/members');

export const createMember = (body: { name: string; color: string; role?: string }) =>
  request<Member>('/api/members', { method: 'POST', body: JSON.stringify(body) });

export const updateMember = (id: number, body: Partial<{ name: string; color: string; role: string }>) =>
  request<Member>(`/api/members/${id}`, { method: 'PUT', body: JSON.stringify(body) });

export const deleteMember = (id: number) =>
  request<{ ok: boolean }>(`/api/members/${id}`, { method: 'DELETE' });

// ── Chores ─────────────────────────────────────────────────────────────────

export const getChores = (start: string, end: string) =>
  request<CalendarEvent[]>(`/api/chores?start=${start}&end=${end}`);

export const createChore = (body: ChorePayload) =>
  request<{ id: number }>('/api/chores', { method: 'POST', body: JSON.stringify(body) });

export const updateChore = (
  id: number,
  body: ChorePayload & { scope: EditScope; originalDate: string }
) =>
  request<{ id: number }>(`/api/chores/${id}`, {
    method: 'PUT',
    body: JSON.stringify(body),
  });

export const deleteChore = (
  id: number,
  body: { scope: EditScope; originalDate: string }
) =>
  request<{ ok: boolean }>(`/api/chores/${id}`, {
    method: 'DELETE',
    body: JSON.stringify(body),
  });

export const completeChore = (id: number, originalDate: string) =>
  request<{ ok: boolean }>(`/api/chores/${id}/complete`, {
    method: 'POST',
    body: JSON.stringify({ originalDate }),
  });

export const uncompleteChore = (id: number, originalDate: string) =>
  request<{ ok: boolean }>(`/api/chores/${id}/complete`, {
    method: 'DELETE',
    body: JSON.stringify({ originalDate }),
  });
