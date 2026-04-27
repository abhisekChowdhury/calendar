import { useState } from 'react';
import { format } from 'date-fns';
import { useMembers } from '../hooks/useMembers';
import { useCreateChore, useUpdateChore, useDeleteChore } from '../hooks/useChores';
import type { CalendarEvent, EditScope } from '../types';
import RecurrenceEditor from './RecurrenceEditor';
import EditScopeDialog from './EditScopeDialog';

interface Props {
  event?: CalendarEvent;
  defaultDate?: string;
  onClose: () => void;
}

export default function ChoreModal({ event, defaultDate, onClose }: Props) {
  const isEdit = !!event;
  const { data: members = [] } = useMembers();
  const createChore = useCreateChore();
  const updateChore = useUpdateChore();
  const deleteChore = useDeleteChore();

  const [title, setTitle] = useState(event?.title ?? '');
  const [description, setDescription] = useState(event?.description ?? '');
  const [assigneeId, setAssigneeId] = useState<number | ''>(event?.assigneeId ?? '');
  const [startDate, setStartDate] = useState(event?.originalDate ?? defaultDate ?? format(new Date(), 'yyyy-MM-dd'));
  const [rrule, setRrule] = useState<string | null>(event?.rrule ?? null);
  const [endDate, setEndDate] = useState(event?.endDate ?? '');

  const [scopeDialog, setScopeDialog] = useState<'edit' | 'delete' | null>(null);
  const [pendingScope, setPendingScope] = useState<'edit' | 'delete' | null>(null);

  const isRecurring = isEdit && !!event.isRecurring;

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;

    if (isEdit && isRecurring) {
      setScopeDialog('edit');
      setPendingScope('edit');
      return;
    }
    submitSave('all');
  };

  const submitSave = (scope: EditScope) => {
    const payload = {
      title: title.trim(),
      description: description.trim() || undefined,
      assigneeId: assigneeId !== '' ? assigneeId : null,
      rrule: rrule ?? undefined,
      startDate,
      endDate: endDate || null,
    };

    if (isEdit && event) {
      updateChore.mutate(
        { id: event.choreId, payload, scope, originalDate: event.originalDate },
        { onSuccess: onClose }
      );
    } else {
      createChore.mutate(payload, { onSuccess: onClose });
    }
  };

  const handleDelete = () => {
    if (!event) return;
    if (isRecurring) {
      setScopeDialog('delete');
      setPendingScope('delete');
    } else {
      deleteChore.mutate({ id: event.choreId, scope: 'all', originalDate: event.originalDate }, { onSuccess: onClose });
    }
  };

  const handleScopeSelect = (scope: EditScope) => {
    setScopeDialog(null);
    if (pendingScope === 'delete' && event) {
      deleteChore.mutate({ id: event.choreId, scope, originalDate: event.originalDate }, { onSuccess: onClose });
    } else {
      submitSave(scope);
    }
    setPendingScope(null);
  };

  const isBusy = createChore.isPending || updateChore.isPending || deleteChore.isPending;

  return (
    <>
      <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-40 p-4">
        <div className="bg-white rounded-xl shadow-xl w-full max-w-md max-h-[90vh] overflow-y-auto">
          <div className="flex items-center justify-between px-6 py-4 border-b border-gray-200">
            <h2 className="font-semibold text-gray-900">{isEdit ? 'Edit chore' : 'New chore'}</h2>
            <button onClick={onClose} className="text-gray-400 hover:text-gray-600 text-xl leading-none">&times;</button>
          </div>

          <form onSubmit={handleSave} className="p-6 space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Title *</label>
              <input
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                className="w-full border border-gray-300 rounded-md px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
                placeholder="Chore name"
                required
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Description</label>
              <textarea
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                rows={2}
                className="w-full border border-gray-300 rounded-md px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 resize-none"
                placeholder="Optional details"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Assigned to</label>
              <select
                value={assigneeId}
                onChange={(e) => setAssigneeId(e.target.value !== '' ? Number(e.target.value) : '')}
                className="w-full border border-gray-300 rounded-md px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
              >
                <option value="">Unassigned</option>
                {members.map((m) => (
                  <option key={m.id} value={m.id}>{m.name}{m.role ? ` (${m.role})` : ''}</option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                {rrule ? 'Start date' : 'Date'}
              </label>
              <input
                type="date"
                value={startDate}
                onChange={(e) => setStartDate(e.target.value)}
                className="w-full border border-gray-300 rounded-md px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
                required
              />
            </div>

            <RecurrenceEditor value={rrule} onChange={setRrule} />

            {rrule && (
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">End date (optional)</label>
                <input
                  type="date"
                  value={endDate}
                  min={startDate}
                  onChange={(e) => setEndDate(e.target.value)}
                  className="w-full border border-gray-300 rounded-md px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
                />
              </div>
            )}

            <div className="flex gap-2 pt-2">
              <button
                type="submit"
                disabled={isBusy || !title.trim()}
                className="flex-1 bg-indigo-600 text-white rounded-md py-2 text-sm font-medium hover:bg-indigo-700 disabled:opacity-50"
              >
                {isBusy ? 'Saving…' : 'Save'}
              </button>
              {isEdit && (
                <button
                  type="button"
                  onClick={handleDelete}
                  disabled={isBusy}
                  className="px-4 bg-red-50 text-red-600 border border-red-200 rounded-md py-2 text-sm font-medium hover:bg-red-100 disabled:opacity-50"
                >
                  Delete
                </button>
              )}
            </div>
          </form>
        </div>
      </div>

      {scopeDialog && (
        <EditScopeDialog
          mode={scopeDialog}
          onSelect={handleScopeSelect}
          onCancel={() => { setScopeDialog(null); setPendingScope(null); }}
        />
      )}
    </>
  );
}
