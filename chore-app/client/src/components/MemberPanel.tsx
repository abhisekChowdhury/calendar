import { useState } from 'react';
import { useMembers, useCreateMember, useDeleteMember, useUpdateMember } from '../hooks/useMembers';
import type { Member } from '../types';
import MemberForm from './MemberForm';

function Avatar({ member }: { member: Member }) {
  return (
    <div
      className="w-8 h-8 rounded-full flex items-center justify-center text-white text-sm font-bold flex-shrink-0"
      style={{ backgroundColor: member.color }}
    >
      {member.name.charAt(0).toUpperCase()}
    </div>
  );
}

export default function MemberPanel() {
  const { data: members = [] } = useMembers();
  const createMember = useCreateMember();
  const updateMember = useUpdateMember();
  const deleteMember = useDeleteMember();

  const [adding, setAdding] = useState(false);
  const [editing, setEditing] = useState<Member | null>(null);
  const [confirmDelete, setConfirmDelete] = useState<number | null>(null);

  const handleCreate = (data: { name: string; color: string; role?: string }) => {
    createMember.mutate(data, { onSuccess: () => setAdding(false) });
  };

  const handleUpdate = (data: { name: string; color: string; role?: string }) => {
    if (!editing) return;
    updateMember.mutate(
      { id: editing.id, data },
      { onSuccess: () => setEditing(null) }
    );
  };

  return (
    <aside className="w-64 bg-white border-r border-gray-200 flex flex-col h-full">
      <div className="px-4 py-3 border-b border-gray-200 flex items-center justify-between">
        <h2 className="font-semibold text-gray-800 text-sm">Team Members</h2>
        <button
          onClick={() => { setAdding(true); setEditing(null); }}
          className="text-indigo-600 hover:text-indigo-800 text-sm font-medium"
        >
          + Add
        </button>
      </div>

      <div className="flex-1 overflow-y-auto p-3 space-y-1">
        {adding && (
          <div className="bg-gray-50 rounded-lg p-3 mb-2 border border-gray-200">
            <MemberForm
              onSave={handleCreate}
              onCancel={() => setAdding(false)}
              loading={createMember.isPending}
            />
          </div>
        )}

        {members.map((member) => (
          <div key={member.id}>
            {editing?.id === member.id ? (
              <div className="bg-gray-50 rounded-lg p-3 border border-gray-200">
                <MemberForm
                  initial={member}
                  onSave={handleUpdate}
                  onCancel={() => setEditing(null)}
                  loading={updateMember.isPending}
                />
              </div>
            ) : (
              <div className="flex items-center gap-2 p-2 rounded-lg hover:bg-gray-50 group">
                <Avatar member={member} />
                <div className="flex-1 min-w-0">
                  <div className="text-sm font-medium text-gray-800 truncate">{member.name}</div>
                  {member.role && (
                    <div className="text-xs text-gray-500 truncate">{member.role}</div>
                  )}
                </div>
                <div className="hidden group-hover:flex gap-1">
                  <button
                    onClick={() => { setEditing(member); setAdding(false); }}
                    className="text-gray-400 hover:text-indigo-600 text-xs px-1"
                    title="Edit"
                  >
                    ✏
                  </button>
                  {confirmDelete === member.id ? (
                    <>
                      <button
                        onClick={() => { deleteMember.mutate(member.id); setConfirmDelete(null); }}
                        className="text-red-600 text-xs font-medium px-1"
                      >
                        Yes
                      </button>
                      <button
                        onClick={() => setConfirmDelete(null)}
                        className="text-gray-400 text-xs px-1"
                      >
                        No
                      </button>
                    </>
                  ) : (
                    <button
                      onClick={() => setConfirmDelete(member.id)}
                      className="text-gray-400 hover:text-red-600 text-xs px-1"
                      title="Delete"
                    >
                      ✕
                    </button>
                  )}
                </div>
              </div>
            )}
          </div>
        ))}

        {members.length === 0 && !adding && (
          <p className="text-xs text-gray-400 text-center py-4">
            No team members yet.
            <br />Click "+ Add" to get started.
          </p>
        )}
      </div>
    </aside>
  );
}
