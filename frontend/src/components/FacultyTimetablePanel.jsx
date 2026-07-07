'use client';

import { useEffect, useMemo, useState } from 'react';
import { format } from 'date-fns';

import { Card } from '@/components/ui/Card';
import { ActionModal } from '@/components/ui/ActionModal';
import { DateTimePicker } from '@/components/ui/DateTimePicker';
import { facultyService } from '@/services/facultyService';
import { adminService } from '@/services/adminService';

const DAY_OPTIONS = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'];
const DURATION_OPTIONS = [
  { label: '30 minutes', value: 30 },
  { label: '1 hour', value: 60 },
  { label: '1.5 hours', value: 90 },
  { label: '2 hours', value: 120 },
  { label: '3 hours', value: 180 }
];
const WORKDAY_START_MINUTES = 8 * 60;
const WORKDAY_END_MINUTES = 18 * 60;

const dayToIndex = {
  Sunday: 0,
  Monday: 1,
  Tuesday: 2,
  Wednesday: 3,
  Thursday: 4,
  Friday: 5,
  Saturday: 6
};

const toDateFromSlot = (day, time) => {
  if (!day || !time || !/^\d{2}:\d{2}$/.test(String(time))) return null;

  const targetDay = dayToIndex[day];
  if (targetDay === undefined) return null;

  const now = new Date();
  const shift = (targetDay - now.getDay() + 7) % 7;
  const base = new Date(now);
  base.setDate(now.getDate() + shift);

  const [hour, minute] = String(time).split(':').map(Number);
  base.setHours(hour, minute, 0, 0);
  return base;
};

const toMinutes = (value) => {
  if (!/^\d{2}:\d{2}$/.test(String(value || ''))) return null;
  const [hours, minutes] = String(value).split(':').map(Number);
  if (!Number.isInteger(hours) || !Number.isInteger(minutes)) return null;
  return hours * 60 + minutes;
};

const getDurationFromSlot = (slot) => {
  const durationValue = Number(slot?.duration);
  if (Number.isFinite(durationValue) && durationValue > 0) return durationValue;
  const start = toMinutes(slot?.startTime);
  const end = toMinutes(slot?.endTime);
  if (start === null || end === null || end <= start) return null;
  return end - start;
};

const getDefaultStartDate = () => {
  const base = new Date();
  base.setSeconds(0, 0);
  base.setHours(9, 0, 0, 0);
  const day = base.getDay();
  if (day === 0) base.setDate(base.getDate() + 1);
  if (day === 6) base.setDate(base.getDate() + 2);
  return base;
};

const toRoomKey = (room) => String(room || '').trim().toLowerCase();

export function FacultyTimetablePanel({ role = 'faculty' }) {
  const [slots, setSlots] = useState([]);
  const [courses, setCourses] = useState([]);
  const [facultyUsers, setFacultyUsers] = useState([]);
  const [modalOpen, setModalOpen] = useState(false);
  const [activeSlot, setActiveSlot] = useState(null);
  const [mode, setMode] = useState('edit');
  const [error, setError] = useState('');
  const [payload, setPayload] = useState({
    courseId: '',
    facultyId: '',
    startDate: null,
    duration: '',
    room: ''
  });
  const [endTime, setEndTime] = useState(null);

  const isAdminView = role === 'admin' || role === 'superadmin';

  const loadData = async () => {
    setError('');
    try {
      if (isAdminView) {
        const [slotData, courseData, users] = await Promise.all([
          adminService.getTimetableSlots(),
          adminService.getCourses(),
          adminService.getUsers({ role: 'faculty' })
        ]);
        setSlots(slotData);
        setCourses(courseData);
        setFacultyUsers(users.filter((user) => user.role === 'faculty'));
        return;
      }

      const slotData = await facultyService.getTimetable();
      setSlots(slotData);
    } catch (apiError) {
      setError(apiError?.response?.data?.message || 'Unable to load timetable slots');
      setSlots([]);
    }
  };

  useEffect(() => {
    loadData();
  }, [role]);

  useEffect(() => {
    if (payload.startDate && payload.duration) {
      const end = new Date(payload.startDate.getTime() + Number(payload.duration) * 60000);
      setEndTime(end);
      return;
    }
    setEndTime(null);
  }, [payload.startDate, payload.duration]);

  const openCreate = () => {
    const defaultCourseId = courses[0]?._id || '';
    const defaultFacultyId = facultyUsers[0]?._id || '';
    const defaultStartDate = getDefaultStartDate();
    setMode('create');
    setActiveSlot(null);
    setPayload({
      courseId: defaultCourseId,
      facultyId: defaultFacultyId,
      startDate: defaultStartDate,
      duration: '',
      room: ''
    });
    setError('');
    setModalOpen(true);
  };

  const openEditor = (slot) => {
    const startDate = toDateFromSlot(slot.day, slot.startTime);
    const durationValue = getDurationFromSlot(slot);
    const durationOption = DURATION_OPTIONS.some((option) => option.value === durationValue) ? durationValue : '';
    setMode('edit');
    setActiveSlot(slot);
    setPayload({
      courseId: slot.course?._id || slot.course || '',
      facultyId: slot.faculty?._id || slot.faculty || '',
      startDate,
      duration: durationOption,
      room: slot.room || ''
    });
    setError('');
    setModalOpen(true);
  };

  const closeModal = () => {
    setModalOpen(false);
    setActiveSlot(null);
    setError('');
  };

  const saveSlot = async () => {
    try {
      setError('');

      const startDate = payload.startDate;
      const duration = Number(payload.duration);
      const room = String(payload.room || '').trim();

      if (!startDate || !duration || !room) {
        setError('start time, duration and room are required');
        return;
      }

      if (isAdminView && (!payload.courseId || !payload.facultyId)) {
        setError('course and faculty are required');
        return;
      }

      const day = format(startDate, 'EEEE');
      if (!DAY_OPTIONS.includes(day)) {
        setError('Slots must be scheduled Monday to Friday');
        return;
      }

      const startMinutes = startDate.getHours() * 60 + startDate.getMinutes();
      const endMinutes = startMinutes + duration;
      if (endMinutes <= startMinutes) {
        setError('duration must be greater than 0');
        return;
      }
      if (startMinutes < WORKDAY_START_MINUTES || endMinutes > WORKDAY_END_MINUTES) {
        setError('Slots must fall within working hours (8:00 AM - 6:00 PM)');
        return;
      }

      const startTime = format(startDate, 'HH:mm');
      const roomKey = toRoomKey(room);
      const hasConflict = slots.some((slot) => {
        if (activeSlot?._id && String(slot._id) === String(activeSlot._id)) return false;
        if (slot.day !== day) return false;
        const slotStart = toMinutes(slot.startTime);
        const slotEnd = toMinutes(slot.endTime);
        if (slotStart === null || slotEnd === null) return false;
        const overlaps = slotStart < endMinutes && slotEnd > startMinutes;
        if (!overlaps) return false;

        const sameRoom = roomKey && roomKey === toRoomKey(slot.room);
        if (sameRoom) return true;

        if (isAdminView) {
          const slotFacultyId = slot.faculty?._id || slot.faculty;
          return String(slotFacultyId) === String(payload.facultyId);
        }

        if (activeSlot?.faculty) {
          const activeFacultyId = activeSlot.faculty?._id || activeSlot.faculty;
          const slotFacultyId = slot.faculty?._id || slot.faculty;
          return String(slotFacultyId) === String(activeFacultyId);
        }

        return false;
      });

      if (hasConflict) {
        setError('Slot overlaps with an existing room or faculty booking');
        return;
      }

      const slotPayload = {
        day,
        startTime,
        duration,
        room
      };

      if (isAdminView) {
        if (mode === 'create') {
          await adminService.createTimetableSlot({
            ...slotPayload,
            courseId: payload.courseId,
            facultyId: payload.facultyId
          });
        } else if (activeSlot?._id) {
          await adminService.updateTimetableSlot(activeSlot._id, {
            ...slotPayload,
            courseId: payload.courseId,
            facultyId: payload.facultyId
          });
        }
      } else if (activeSlot?._id) {
        await facultyService.updateTimetableSlot(activeSlot._id, {
          ...slotPayload
        });
      }

      await loadData();
      closeModal();
    } catch (apiError) {
      setError(apiError?.response?.data?.message || 'Unable to save timetable slot');
    }
  };

  const deleteSlot = async (slotId) => {
    if (!isAdminView) return;

    try {
      setError('');
      await adminService.deleteTimetableSlot(slotId);
      await loadData();
    } catch (apiError) {
      setError(apiError?.response?.data?.message || 'Unable to delete timetable slot');
    }
  };

  const grouped = useMemo(() => {
    const map = {};
    DAY_OPTIONS.forEach((day) => {
      map[day] = [];
    });

    slots.forEach((slot) => {
      if (!map[slot.day]) {
        map[slot.day] = [];
      }
      map[slot.day].push(slot);
    });

    DAY_OPTIONS.forEach((day) => {
      map[day] = map[day].sort((a, b) => String(a.startTime).localeCompare(String(b.startTime)));
    });

    return map;
  }, [slots]);

  const selectedCourseName = courses.find((course) => String(course._id) === String(payload.courseId))?.name || activeSlot?.course?.name || activeSlot?.course?.title || 'N/A';

  const sortedSlots = useMemo(
    () => [...slots].sort((a, b) => {
      const dayDiff = DAY_OPTIONS.indexOf(a.day) - DAY_OPTIONS.indexOf(b.day);
      if (dayDiff !== 0) return dayDiff;
      return String(a.startTime).localeCompare(String(b.startTime));
    }),
    [slots]
  );

  return (
    <section className="space-y-4">
      {isAdminView && (
        <div className="flex items-center justify-end">
          <button className="rounded-lg border border-border bg-muted px-3 py-2 text-xs text-gray-200" onClick={openCreate}>
            Create Slot
          </button>
        </div>
      )}

      {error && !modalOpen && <div className="rounded-lg border border-red-500/40 bg-red-500/10 px-3 py-2 text-xs text-red-300">{error}</div>}

      {isAdminView && (
        <Card className="overflow-x-auto p-0">
          <table className="min-w-full text-sm text-gray-200">
            <thead className="bg-white/5 text-xs uppercase text-gray-400">
              <tr>
                <th className="px-4 py-3 text-left">Course</th>
                <th className="px-4 py-3 text-left">Faculty</th>
                <th className="px-4 py-3 text-left">Day</th>
                <th className="px-4 py-3 text-left">Time</th>
                <th className="px-4 py-3 text-left">Room</th>
                <th className="px-4 py-3 text-left">Actions</th>
              </tr>
            </thead>
            <tbody>
              {sortedSlots.map((slot) => (
                <tr key={`row-${slot._id}`} className="border-t border-white/10">
                  <td className="px-4 py-3">{slot.course?.code} - {slot.course?.name || slot.course?.title}</td>
                  <td className="px-4 py-3">{slot.faculty?.name || 'TBA'}</td>
                  <td className="px-4 py-3">{slot.day}</td>
                  <td className="px-4 py-3">{slot.startTime} - {slot.endTime}</td>
                  <td className="px-4 py-3">{slot.room}</td>
                  <td className="px-4 py-3">
                    <button className="rounded border border-border bg-muted px-2 py-1 text-xs" onClick={() => openEditor(slot)}>Edit</button>
                    <button className="ml-2 rounded border border-red-500/40 bg-red-500/10 px-2 py-1 text-xs text-red-300" onClick={() => deleteSlot(slot._id)}>Delete</button>
                  </td>
                </tr>
              ))}
              {!sortedSlots.length && (
                <tr>
                  <td colSpan={6} className="px-4 py-4 text-center text-gray-400">No slots scheduled.</td>
                </tr>
              )}
            </tbody>
          </table>
        </Card>
      )}

      {Object.entries(grouped).map(([day, items]) => (
        <div key={day} className="space-y-2">
          <h3 className="text-lg font-semibold text-white">{day}</h3>
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
            {items.map((slot) => (
              <Card key={slot._id} className="p-5">
                <p className="text-xs text-gray-400">{slot.course?.code || '-'}</p>
                <p className="mt-2 text-base font-semibold text-white">{slot.course?.name || slot.course?.title || 'Course'}</p>
                <p className="mt-2 text-sm text-gray-400">{slot.startTime} - {slot.endTime}</p>
                <p className="mt-1 text-sm text-gray-400">Room: {slot.room || 'TBA'}</p>
                <p className="mt-1 text-sm text-gray-400">Faculty: {slot.faculty?.name || 'TBA'}</p>
                <button className="mt-3 rounded-lg border border-border bg-muted px-3 py-2 text-xs text-gray-200" onClick={() => openEditor(slot)}>
                  Edit Slot
                </button>
                {isAdminView && (
                  <button
                    className="ml-2 mt-3 rounded-lg border border-red-500/40 bg-red-500/10 px-3 py-2 text-xs text-red-300"
                    onClick={() => deleteSlot(slot._id)}
                  >
                    Delete
                  </button>
                )}
              </Card>
            ))}

            {!items.length && (
              <Card className="p-5 text-sm text-gray-400">No slots scheduled.</Card>
            )}
          </div>
        </div>
      ))}

      <ActionModal open={modalOpen} onClose={closeModal} title={mode === 'create' ? 'Create Timetable Slot' : 'Update Timetable Slot'}>
        <div className="space-y-3">
          {error && (
            <div className="rounded-lg border border-red-500/40 bg-red-500/10 px-3 py-2 text-xs text-red-300">
              {error}
            </div>
          )}

          {isAdminView ? (
            <>
              <select
                className="h-10 w-full rounded-lg border border-white/10 bg-[#0b152a] px-3 text-sm"
                value={payload.courseId}
                onChange={(e) => setPayload((prev) => ({ ...prev, courseId: e.target.value }))}
              >
                <option value="">Select Course</option>
                {courses.map((course) => (
                  <option key={course._id} value={course._id}>{course.code} - {course.name}</option>
                ))}
              </select>

              <select
                className="h-10 w-full rounded-lg border border-white/10 bg-[#0b152a] px-3 text-sm"
                value={payload.facultyId}
                onChange={(e) => setPayload((prev) => ({ ...prev, facultyId: e.target.value }))}
              >
                <option value="">Select Faculty</option>
                {facultyUsers.map((user) => (
                  <option key={user._id} value={user._id}>{user.name} ({user.email})</option>
                ))}
              </select>
            </>
          ) : (
            <input className="h-10 w-full rounded-lg border border-white/10 bg-[#0b152a] px-3 text-sm" value={selectedCourseName} readOnly />
          )}

          <DateTimePicker
            startDate={payload.startDate}
            placeholder="Select start date and time"
            onChange={({ startDate }) => {
              setPayload((prev) => ({
                ...prev,
                startDate: startDate || null
              }));
            }}
          />

          <select
            className="h-10 w-full rounded-lg border border-white/10 bg-[#0b152a] px-3 text-sm"
            value={payload.duration}
            onChange={(e) => {
              const value = e.target.value ? Number(e.target.value) : '';
              setPayload((prev) => ({
                ...prev,
                duration: value
              }));
            }}
          >
            <option value="">Select Duration</option>
            {DURATION_OPTIONS.map((option) => (
              <option key={option.value} value={option.value}>{option.label}</option>
            ))}
          </select>

          <div className="rounded-lg border border-white/10 bg-[#0b152a] px-3 py-2 text-sm text-gray-200">
            End Time: {endTime ? format(endTime, 'hh:mm a') : '--'}
          </div>

          <input className="h-10 w-full rounded-lg border border-white/10 bg-[#0b152a] px-3 text-sm" placeholder="Room" value={payload.room} onChange={(e) => setPayload((prev) => ({ ...prev, room: e.target.value }))} />

          <button className="rounded-lg border border-border bg-muted px-3 py-2 text-xs text-gray-200" onClick={saveSlot}>
            Save Changes
          </button>
        </div>
      </ActionModal>
    </section>
  );
}
