'use client';

import { useMemo, useState } from 'react';
import { DayPicker } from 'react-day-picker';
import { format, isValid, parse } from 'date-fns';

const parseDateValue = (value) => {
  if (!value) return undefined;

  if (/^\d{4}-\d{2}-\d{2}$/.test(value)) {
    const parsed = parse(value, 'yyyy-MM-dd', new Date());
    return isValid(parsed) ? parsed : undefined;
  }

  const parsed = new Date(value);
  return isValid(parsed) ? parsed : undefined;
};

export function DatePicker({ value, onChange, placeholder = 'Select date', className = '' }) {
  const [open, setOpen] = useState(false);
  const [showTextFallback, setShowTextFallback] = useState(false);

  const selectedDate = useMemo(() => parseDateValue(value), [value]);

  const displayValue = selectedDate ? format(selectedDate, 'dd MMM yyyy') : '';

  return (
    <div className={`relative space-y-2 ${className}`.trim()}>
      {showTextFallback ? (
        <input
          type="text"
          placeholder="YYYY-MM-DD"
          value={value || ''}
          onChange={(event) => onChange(event.target.value)}
          className="h-10 w-full rounded-lg border border-gray-700 bg-[#0f172a] px-3 text-sm text-gray-100"
        />
      ) : (
        <>
          <button
            type="button"
            onClick={() => setOpen((prev) => !prev)}
            className="h-10 w-full rounded-lg border border-gray-700 bg-[#0f172a] px-3 text-left text-sm text-gray-100"
          >
            {displayValue || <span className="text-gray-400">{placeholder}</span>}
          </button>

          {open && (
            <div className="absolute z-50 mt-1 rounded-lg border border-gray-700 bg-[#0f172a] p-3 shadow-xl">
              <DayPicker
                mode="single"
                selected={selectedDate}
                onSelect={(date) => {
                  if (date) {
                    onChange(format(date, 'yyyy-MM-dd'));
                  }
                  setOpen(false);
                }}
              />
            </div>
          )}
        </>
      )}

      <button
        type="button"
        onClick={() => setShowTextFallback((prev) => !prev)}
        className="text-xs text-gray-400 hover:text-gray-200"
      >
        {showTextFallback ? 'Use calendar picker' : 'Use text input fallback'}
      </button>
    </div>
  );
}
