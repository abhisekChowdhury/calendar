import { useCallback, useRef, useState } from 'react';
import FullCalendar from '@fullcalendar/react';
import dayGridPlugin from '@fullcalendar/daygrid';
import timeGridPlugin from '@fullcalendar/timegrid';
import interactionPlugin from '@fullcalendar/interaction';
import type { DatesSetArg, EventClickArg } from '@fullcalendar/core';
import { format } from 'date-fns';
import { useChores } from '../hooks/useChores';
import type { CalendarEvent } from '../types';
import ChoreEventCard from './ChoreEventCard';
import ChoreModal from './ChoreModal';

function toYmd(d: Date): string {
  return format(d, 'yyyy-MM-dd');
}

export default function CalendarView() {
  const calRef = useRef<FullCalendar>(null);
  const [rangeStart, setRangeStart] = useState(() => toYmd(new Date()));
  const [rangeEnd, setRangeEnd] = useState(() => toYmd(new Date()));
  const [modal, setModal] = useState<{ event?: CalendarEvent; defaultDate?: string } | null>(null);

  const { data: chores = [] } = useChores(rangeStart, rangeEnd);

  const handleDatesSet = useCallback((arg: DatesSetArg) => {
    setRangeStart(toYmd(arg.start));
    // FullCalendar's end is exclusive, subtract 1 day for our inclusive API
    const end = new Date(arg.end);
    end.setDate(end.getDate() - 1);
    setRangeEnd(toYmd(end));
  }, []);

  const fcEvents = chores.map((c) => ({
    id: `${c.choreId}:${c.originalDate}`,
    title: c.title,
    start: c.originalDate,
    allDay: true,
    backgroundColor: c.memberColor ?? '#4F46E5',
    borderColor: c.memberColor ?? '#4F46E5',
    classNames: c.isCompleted ? ['completed-event'] : [],
    extendedProps: c,
  }));

  const handleEventClick = useCallback((arg: EventClickArg) => {
    const choreEvent = arg.event.extendedProps as CalendarEvent;
    setModal({ event: choreEvent });
  }, []);

  const handleDateClick = useCallback((arg: { dateStr: string }) => {
    setModal({ defaultDate: arg.dateStr });
  }, []);

  return (
    <div className="flex-1 flex flex-col min-h-0 p-4">
      <div className="flex-1 bg-white rounded-xl shadow-sm border border-gray-200 p-4 overflow-auto">
        <FullCalendar
          ref={calRef}
          plugins={[dayGridPlugin, timeGridPlugin, interactionPlugin]}
          initialView="dayGridMonth"
          headerToolbar={{
            left: 'prev,next today',
            center: 'title',
            right: 'dayGridMonth,timeGridWeek,timeGridDay',
          }}
          buttonText={{
            today: 'Today',
            month: 'Month',
            week: 'Week',
            day: 'Day',
          }}
          events={fcEvents}
          datesSet={handleDatesSet}
          eventClick={handleEventClick}
          dateClick={handleDateClick}
          eventContent={(info) => (
            <ChoreEventCard
              info={info}
              onEdit={(ev) => setModal({ event: ev })}
            />
          )}
          height="100%"
          dayMaxEvents={4}
        />
      </div>

      {modal !== null && (
        <ChoreModal
          event={modal.event}
          defaultDate={modal.defaultDate}
          onClose={() => setModal(null)}
        />
      )}
    </div>
  );
}
