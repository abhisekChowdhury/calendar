import { useEffect, useState } from 'react';

const WEEKDAYS = [
  { label: 'Mo', value: 'MO' },
  { label: 'Tu', value: 'TU' },
  { label: 'We', value: 'WE' },
  { label: 'Th', value: 'TH' },
  { label: 'Fr', value: 'FR' },
  { label: 'Sa', value: 'SA' },
  { label: 'Su', value: 'SU' },
];

interface Props {
  value: string | null;
  onChange: (rrule: string | null) => void;
}

type Freq = 'DAILY' | 'WEEKLY' | 'MONTHLY';

function parseRRule(rrule: string): { freq: Freq; interval: number; byday: string[]; bymonthday: number } {
  const parts = Object.fromEntries(
    rrule.split(';').map((p) => p.split('=') as [string, string])
  );
  return {
    freq: (parts['FREQ'] as Freq) ?? 'WEEKLY',
    interval: parts['INTERVAL'] ? parseInt(parts['INTERVAL']) : 1,
    byday: parts['BYDAY'] ? parts['BYDAY'].split(',') : ['MO'],
    bymonthday: parts['BYMONTHDAY'] ? parseInt(parts['BYMONTHDAY']) : 1,
  };
}

function buildRRule(freq: Freq, interval: number, byday: string[], bymonthday: number): string {
  const parts = [`FREQ=${freq}`];
  if (interval > 1) parts.push(`INTERVAL=${interval}`);
  if (freq === 'WEEKLY' && byday.length > 0) parts.push(`BYDAY=${byday.join(',')}`);
  if (freq === 'MONTHLY') parts.push(`BYMONTHDAY=${bymonthday}`);
  return parts.join(';');
}

export default function RecurrenceEditor({ value, onChange }: Props) {
  const [enabled, setEnabled] = useState(!!value);
  const parsed = value ? parseRRule(value) : { freq: 'WEEKLY' as Freq, interval: 1, byday: ['MO'], bymonthday: 1 };

  const [freq, setFreq] = useState<Freq>(parsed.freq);
  const [interval, setInterval] = useState(parsed.interval);
  const [byday, setByday] = useState<string[]>(parsed.byday);
  const [bymonthday, setBymonthday] = useState(parsed.bymonthday);

  useEffect(() => {
    if (!enabled) {
      onChange(null);
      return;
    }
    onChange(buildRRule(freq, interval, byday, bymonthday));
  }, [enabled, freq, interval, byday, bymonthday]); // eslint-disable-line react-hooks/exhaustive-deps

  const toggleDay = (day: string) => {
    setByday((prev) =>
      prev.includes(day) ? prev.filter((d) => d !== day) : [...prev, day]
    );
  };

  return (
    <div className="space-y-3">
      <label className="flex items-center gap-2 cursor-pointer">
        <input
          type="checkbox"
          checked={enabled}
          onChange={(e) => setEnabled(e.target.checked)}
          className="rounded text-indigo-600 focus:ring-indigo-500"
        />
        <span className="text-sm font-medium text-gray-700">Recurring chore</span>
      </label>

      {enabled && (
        <div className="pl-6 space-y-3 border-l-2 border-indigo-100">
          <div className="flex items-center gap-2">
            <span className="text-sm text-gray-600">Every</span>
            <input
              type="number"
              min={1}
              max={99}
              value={interval}
              onChange={(e) => setInterval(Math.max(1, parseInt(e.target.value) || 1))}
              className="w-14 border border-gray-300 rounded px-2 py-1 text-sm text-center focus:outline-none focus:ring-2 focus:ring-indigo-500"
            />
            <select
              value={freq}
              onChange={(e) => setFreq(e.target.value as Freq)}
              className="border border-gray-300 rounded px-2 py-1 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
            >
              <option value="DAILY">day(s)</option>
              <option value="WEEKLY">week(s)</option>
              <option value="MONTHLY">month(s)</option>
            </select>
          </div>

          {freq === 'WEEKLY' && (
            <div>
              <p className="text-xs text-gray-500 mb-1">On days</p>
              <div className="flex gap-1">
                {WEEKDAYS.map(({ label, value: day }) => (
                  <button
                    key={day}
                    type="button"
                    onClick={() => toggleDay(day)}
                    className={`w-8 h-8 rounded-full text-xs font-medium transition-colors ${
                      byday.includes(day)
                        ? 'bg-indigo-600 text-white'
                        : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                    }`}
                  >
                    {label}
                  </button>
                ))}
              </div>
            </div>
          )}

          {freq === 'MONTHLY' && (
            <div className="flex items-center gap-2">
              <span className="text-sm text-gray-600">On day</span>
              <input
                type="number"
                min={1}
                max={31}
                value={bymonthday}
                onChange={(e) => setBymonthday(Math.min(31, Math.max(1, parseInt(e.target.value) || 1)))}
                className="w-14 border border-gray-300 rounded px-2 py-1 text-sm text-center focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
              <span className="text-sm text-gray-600">of the month</span>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
