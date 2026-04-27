import { useState } from 'react';
import { HexColorPicker } from 'react-colorful';
import type { Member } from '../types';

const PRESET_COLORS = [
  '#4F46E5', '#7C3AED', '#DB2777', '#DC2626',
  '#D97706', '#16A34A', '#0891B2', '#0284C7',
];

interface Props {
  initial?: Member;
  onSave: (data: { name: string; color: string; role?: string }) => void;
  onCancel: () => void;
  loading?: boolean;
}

export default function MemberForm({ initial, onSave, onCancel, loading }: Props) {
  const [name, setName] = useState(initial?.name ?? '');
  const [color, setColor] = useState(initial?.color ?? '#4F46E5');
  const [role, setRole] = useState(initial?.role ?? '');
  const [showPicker, setShowPicker] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;
    onSave({ name: name.trim(), color, role: role.trim() || undefined });
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">Name *</label>
        <input
          value={name}
          onChange={(e) => setName(e.target.value)}
          className="w-full border border-gray-300 rounded-md px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
          placeholder="Team member name"
          required
        />
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">Role / Group</label>
        <input
          value={role}
          onChange={(e) => setRole(e.target.value)}
          className="w-full border border-gray-300 rounded-md px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
          placeholder="e.g. Engineering, Design"
        />
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">Avatar color</label>
        <div className="flex gap-2 flex-wrap mb-2">
          {PRESET_COLORS.map((c) => (
            <button
              key={c}
              type="button"
              onClick={() => setColor(c)}
              className="w-7 h-7 rounded-full border-2 transition-all"
              style={{
                backgroundColor: c,
                borderColor: color === c ? '#000' : 'transparent',
              }}
            />
          ))}
          <button
            type="button"
            onClick={() => setShowPicker((v) => !v)}
            className="w-7 h-7 rounded-full border-2 border-dashed border-gray-400 flex items-center justify-center text-xs text-gray-500"
          >
            +
          </button>
        </div>
        {showPicker && (
          <div className="mt-2">
            <HexColorPicker color={color} onChange={setColor} />
          </div>
        )}
        <div className="mt-2 flex items-center gap-2">
          <div
            className="w-8 h-8 rounded-full flex items-center justify-center text-white text-sm font-bold"
            style={{ backgroundColor: color }}
          >
            {name.charAt(0).toUpperCase() || '?'}
          </div>
          <span className="text-sm text-gray-500">Preview</span>
        </div>
      </div>

      <div className="flex gap-2 pt-2">
        <button
          type="submit"
          disabled={loading || !name.trim()}
          className="flex-1 bg-indigo-600 text-white rounded-md py-2 text-sm font-medium hover:bg-indigo-700 disabled:opacity-50"
        >
          {loading ? 'Saving…' : initial ? 'Update' : 'Add member'}
        </button>
        <button
          type="button"
          onClick={onCancel}
          className="flex-1 border border-gray-300 rounded-md py-2 text-sm font-medium text-gray-700 hover:bg-gray-50"
        >
          Cancel
        </button>
      </div>
    </form>
  );
}
