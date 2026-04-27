export interface Member {
  id: number;
  name: string;
  color: string;
  role: string | null;
}

export interface Chore {
  id: number;
  title: string;
  description: string | null;
  assignee_id: number | null;
  rrule: string | null;
  start_date: string;
  end_date: string | null;
  created_at: string;
}

export interface CalendarEvent {
  choreId: number;
  originalDate: string;
  title: string;
  assigneeId: number | null;
  memberName: string | null;
  memberColor: string | null;
  isCompleted: boolean;
  isRecurring: boolean;
  description: string | null;
  rrule: string | null;
  endDate: string | null;
}

export type EditScope = 'this' | 'thisAndFuture' | 'all';

export interface ChorePayload {
  title: string;
  description?: string;
  assigneeId?: number | null;
  rrule?: string | null;
  startDate: string;
  endDate?: string | null;
}
