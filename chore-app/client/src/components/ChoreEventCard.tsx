import type { EventContentArg } from '@fullcalendar/core';
import { useCompleteChore, useUncompleteChore } from '../hooks/useChores';
import type { CalendarEvent } from '../types';

interface Props {
  info: EventContentArg;
  onEdit: (event: CalendarEvent) => void;
}

export default function ChoreEventCard({ info, onEdit }: Props) {
  const choreEvent = info.event.extendedProps as CalendarEvent;
  const completeChore = useCompleteChore();
  const uncompleteChore = useUncompleteChore();

  const handleCheck = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (choreEvent.isCompleted) {
      uncompleteChore.mutate({ id: choreEvent.choreId, originalDate: choreEvent.originalDate });
    } else {
      completeChore.mutate({ id: choreEvent.choreId, originalDate: choreEvent.originalDate });
    }
  };

  const initials = choreEvent.memberName
    ? choreEvent.memberName.split(' ').map((n) => n[0]).join('').toUpperCase().slice(0, 2)
    : null;

  return (
    <div
      className="flex items-center gap-1 px-1 w-full overflow-hidden cursor-pointer"
      onClick={() => onEdit(choreEvent)}
    >
      <button
        onClick={handleCheck}
        className={`flex-shrink-0 w-4 h-4 rounded-full border flex items-center justify-center transition-colors ${
          choreEvent.isCompleted
            ? 'bg-green-500 border-green-500 text-white'
            : 'border-white/70 hover:bg-white/20'
        }`}
        title={choreEvent.isCompleted ? 'Mark incomplete' : 'Mark complete'}
      >
        {choreEvent.isCompleted && (
          <svg className="w-2.5 h-2.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={3}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
          </svg>
        )}
      </button>

      <span className={`text-xs flex-1 truncate font-medium leading-tight ${choreEvent.isCompleted ? 'line-through opacity-70' : ''}`}>
        {info.event.title}
      </span>

      {initials && (
        <span
          className="flex-shrink-0 w-4 h-4 rounded-full flex items-center justify-center text-[9px] font-bold text-white"
          style={{ backgroundColor: choreEvent.memberColor ?? '#4F46E5' }}
          title={choreEvent.memberName ?? ''}
        >
          {initials}
        </span>
      )}
    </div>
  );
}
