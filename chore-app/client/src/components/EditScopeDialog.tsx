import type { EditScope } from '../types';

interface Props {
  mode: 'edit' | 'delete';
  onSelect: (scope: EditScope) => void;
  onCancel: () => void;
}

export default function EditScopeDialog({ mode, onSelect, onCancel }: Props) {
  const verb = mode === 'delete' ? 'Delete' : 'Edit';

  return (
    <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50">
      <div className="bg-white rounded-xl shadow-xl w-80 p-6">
        <h3 className="font-semibold text-gray-900 mb-4">{verb} recurring chore</h3>
        <div className="space-y-2">
          {(['this', 'thisAndFuture', 'all'] as EditScope[]).map((scope) => (
            <button
              key={scope}
              onClick={() => onSelect(scope)}
              className="w-full text-left px-4 py-3 rounded-lg border border-gray-200 hover:border-indigo-400 hover:bg-indigo-50 transition-colors"
            >
              <span className="text-sm font-medium text-gray-800">
                {scope === 'this' && 'Just this event'}
                {scope === 'thisAndFuture' && 'This and following events'}
                {scope === 'all' && 'All events in the series'}
              </span>
            </button>
          ))}
        </div>
        <button
          onClick={onCancel}
          className="mt-4 w-full text-center text-sm text-gray-500 hover:text-gray-700"
        >
          Cancel
        </button>
      </div>
    </div>
  );
}
