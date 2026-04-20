'use client';

import { useMemo, useState } from 'react';

const makeTimeOptions = (step = 15) => {
  const options = [];
  for (let hour = 0; hour < 24; hour += 1) {
    for (let minute = 0; minute < 60; minute += step) {
      const hh = String(hour).padStart(2, '0');
      const mm = String(minute).padStart(2, '0');
      options.push(`${hh}:${mm}`);
    }
  }
  return options;
};

export function TimePicker({ value, onChange, step = 15, className = '' }) {
  const [showTextFallback, setShowTextFallback] = useState(false);
  const timeOptions = useMemo(() => makeTimeOptions(step), [step]);

  return (
    <div className={`space-y-2 ${className}`.trim()}>
      {showTextFallback ? (
        <input
          type="text"
          placeholder="HH:mm"
          value={value || ''}
          onChange={(event) => onChange(event.target.value)}
          className="h-10 w-full rounded-lg border border-gray-700 bg-[#0f172a] px-3 text-sm text-gray-100"
        />
      ) : (
        <select
          value={value || ''}
          onChange={(event) => onChange(event.target.value)}
          className="h-10 w-full rounded-lg border border-gray-700 bg-[#0f172a] px-3 text-sm text-gray-100"
        >
          <option value="">Select time</option>
          {timeOptions.map((slot) => (
            <option key={slot} value={slot}>{slot}</option>
          ))}
        </select>
      )}

      <button
        type="button"
        onClick={() => setShowTextFallback((prev) => !prev)}
        className="text-xs text-gray-400 hover:text-gray-200"
      >
        {showTextFallback ? 'Use dropdown picker' : 'Use text input fallback'}
      </button>
    </div>
  );
}
