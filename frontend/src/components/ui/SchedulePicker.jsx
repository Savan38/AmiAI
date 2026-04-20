'use client';

import { useEffect, useMemo, useState } from 'react';

import { TimePicker } from '@/components/ui/TimePicker';

const SHORT_DAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
const FULL_DAYS = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];

export const parseScheduleValue = (value) => {
  const match = String(value || '').trim().match(/^([A-Za-z]+)\s+(\d{2}:\d{2})-(\d{2}:\d{2})$/);
  if (!match) {
    return { day: '', startTime: '', endTime: '' };
  }

  return {
    day: match[1],
    startTime: match[2],
    endTime: match[3]
  };
};

export const formatScheduleValue = ({ day, startTime, endTime }) => {
  if (!day || !startTime || !endTime) return '';
  return `${day} ${startTime}-${endTime}`;
};

export function SchedulePicker({ value, onChange, dayFormat = 'short', className = '' }) {
  const [day, setDay] = useState('');
  const [startTime, setStartTime] = useState('');
  const [endTime, setEndTime] = useState('');
  const [showTextFallback, setShowTextFallback] = useState(false);

  const dayOptions = useMemo(() => (dayFormat === 'full' ? FULL_DAYS : SHORT_DAYS), [dayFormat]);

  useEffect(() => {
    const parsed = parseScheduleValue(value);
    setDay(parsed.day);
    setStartTime(parsed.startTime);
    setEndTime(parsed.endTime);
  }, [value]);

  const emitValue = (next) => {
    onChange(formatScheduleValue(next));
  };

  return (
    <div className={`space-y-2 ${className}`.trim()}>
      {showTextFallback ? (
        <input
          type="text"
          placeholder={dayFormat === 'full' ? 'Monday 09:00-10:00' : 'Mon 09:00-10:00'}
          value={value || ''}
          onChange={(event) => onChange(event.target.value)}
          className="h-10 w-full rounded-lg border border-gray-700 bg-[#0f172a] px-3 text-sm text-gray-100"
        />
      ) : (
        <div className="grid grid-cols-1 gap-2 md:grid-cols-3">
          <select
            value={day}
            onChange={(event) => {
              const next = { day: event.target.value, startTime, endTime };
              setDay(next.day);
              emitValue(next);
            }}
            className="h-10 rounded-lg border border-gray-700 bg-[#0f172a] px-3 text-sm text-gray-100"
          >
            <option value="">Select day</option>
            {dayOptions.map((option) => (
              <option key={option} value={option}>{option}</option>
            ))}
          </select>

          <TimePicker
            value={startTime}
            onChange={(nextStart) => {
              const next = { day, startTime: nextStart, endTime };
              setStartTime(nextStart);
              emitValue(next);
            }}
          />

          <TimePicker
            value={endTime}
            onChange={(nextEnd) => {
              const next = { day, startTime, endTime: nextEnd };
              setEndTime(nextEnd);
              emitValue(next);
            }}
          />
        </div>
      )}

      <button
        type="button"
        onClick={() => setShowTextFallback((prev) => !prev)}
        className="text-xs text-gray-400 hover:text-gray-200"
      >
        {showTextFallback ? 'Use schedule picker' : 'Use text input fallback'}
      </button>
    </div>
  );
}
