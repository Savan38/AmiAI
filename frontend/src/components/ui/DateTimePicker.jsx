'use client';

import { useState } from 'react';
import ReactDatePicker from 'react-datepicker';

export function DateTimePicker({
  startDate,
  endDate,
  onChange,
  selectsRange = false,
  placeholder = 'Select date and time',
  className = ''
}) {
  const [open, setOpen] = useState(false);

  return (
    <div className={`saas-datetime-picker w-full ${className}`.trim()}>
      <ReactDatePicker
        open={open}
        selected={startDate || null}
        startDate={startDate || null}
        endDate={endDate || null}
        onChange={(value) => {
          if (selectsRange) {
            const [nextStart, nextEnd] = value || [];
            onChange({ startDate: nextStart || null, endDate: nextEnd || null });
            if (nextStart && nextEnd) {
              setOpen(false);
            }
            return;
          }

          onChange({ startDate: value || null, endDate: null });
          setOpen(false);
        }}
        onInputClick={() => setOpen(true)}
        onClickOutside={() => setOpen(false)}
        selectsRange={selectsRange}
        showTimeSelect
        timeIntervals={30}
        timeCaption="Time"
        timeFormat="HH:mm"
        dateFormat="dd MMM yyyy HH:mm"
        placeholderText={placeholder}
        calendarClassName="saas-datepicker-calendar"
        popperClassName="saas-datepicker-popper"
        className="h-10 w-full rounded-lg border border-white/15 bg-[#0b152a] px-3 text-sm text-gray-100 focus:border-cyan-400/60 focus:outline-none"
        wrapperClassName="w-full"
        shouldCloseOnSelect={!selectsRange}
        onKeyDown={(event) => {
          if (event.key !== 'Tab') {
            event.preventDefault();
          }
        }}
        portalId="__next"
      />
    </div>
  );
}
