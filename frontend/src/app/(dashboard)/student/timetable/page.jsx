'use client';

import { useEffect, useMemo, useState } from 'react';
import { useRouter } from 'next/navigation';
import dynamic from 'next/dynamic';

import { Card } from '@/components/ui/Card';
import { useAuth } from '@/hooks/useAuth';
import { timetableService } from '@/services/timetableService';
import { normalizeStudentTimetable, groupStudentTimetableByDay } from '@/utils/normalizeStudentTimetable';

const ChatbotWidget = dynamic(() => import('@/components/student-timetable/ChatbotWidget'), { ssr: false });
const FACULTY_DAY_ORDER = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'];

export default function StudentTimetablePage() {
  const { user, loading, isAuthenticated } = useAuth();
  const router = useRouter();

  const [rows, setRows] = useState([]);
  const [fetching, setFetching] = useState(true);
  const [error, setError] = useState('');

  const groupedData = useMemo(() => groupStudentTimetableByDay(rows), [rows]);

  useEffect(() => {
    if (loading) return;

    if (isAuthenticated && user?.role && user.role !== 'student') {
      router.replace(`/${user.role}/dashboard`);
      return;
    }

    const token = localStorage.getItem('accessToken');
    if (!isAuthenticated && !token) {
      router.replace('/auth/login');
    }
  }, [loading, isAuthenticated, router, user]);

  useEffect(() => {
    if (isAuthenticated && user?.role && user.role !== 'student') {
      setFetching(false);
      return;
    }

    if (loading || !isAuthenticated) {
      if (!loading && !isAuthenticated) {
        setFetching(false);
      }
      return;
    }

    const load = async () => {
      setFetching(true);
      setError('');
      try {
        const response = await timetableService.getStudentTimetable();
        const rawData = response?.data;
        console.log('Student timetable raw:', rawData);

        const apiRows = response?.timetable || response?.data || [];
        console.log('Student timetable API raw:', apiRows);

        const normalized = normalizeStudentTimetable(apiRows);
        const grouped = groupStudentTimetableByDay(normalized);
        if (process.env.NODE_ENV !== 'production') {
          console.log('Student timetable normalized:', normalized);
          console.log('Student timetable grouped:', grouped);
        }
        setRows(normalized);
      } catch {
        setError('Unable to load timetable right now. Please try again.');
      } finally {
        setFetching(false);
      }
    };

    load();
  }, [loading, isAuthenticated, user]);

  return (
    <>
      <section>
        <h1 className="text-2xl font-semibold tracking-tight text-white">Timetable</h1>
        <p className="mt-2 text-sm text-gray-400">Your weekly class schedule</p>
      </section>

      {fetching && (
        <div className="space-y-6">
          {[1, 2, 3].map((block) => (
            <div key={block} className="space-y-4">
              <div className="h-7 w-40 animate-pulse rounded bg-[#0f172a]" />
              <div className="grid grid-cols-1 gap-6 md:grid-cols-2 xl:grid-cols-3">
                {[1, 2, 3].map((item) => (
                  <div key={`${block}-${item}`} className="h-[140px] w-full animate-pulse rounded-2xl border border-white/10 bg-[#0f172a]" />
                ))}
              </div>
            </div>
          ))}
        </div>
      )}

      {!fetching && error && (
        <div className="rounded-2xl border border-red-500/40 bg-red-500/10 p-4 text-sm text-red-300">{error}</div>
      )}

      {!fetching && !error && rows.length > 0 && (
        <div className="space-y-4">
          {FACULTY_DAY_ORDER.map((day) => {
            const items = groupedData[day] || [];
            return (
            <div key={day} className="space-y-2">
              <h3 className="text-lg font-semibold text-white">{day}</h3>
              <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
                {items.map((slot) => (
                  <Card key={slot.id} className="p-5">
                    <p className="text-xs text-gray-400">{slot.code || '-'}</p>
                    <p className="mt-2 text-base font-semibold text-white">{slot.title}</p>
                    <p className="mt-2 text-sm text-gray-400">{slot.startTime} - {slot.endTime}</p>
                    <p className="mt-1 text-sm text-gray-400">Room: {slot.room || 'TBA'}</p>
                    <p className="mt-1 text-sm text-gray-400">Faculty: {slot.facultyName || 'N/A'}</p>
                  </Card>
                ))}

                {!items.length && (
                  <Card className="p-5 text-sm text-gray-400">No slots scheduled.</Card>
                )}
              </div>
            </div>
            );
          })}
        </div>
      )}

      {!fetching && !error && rows.length === 0 && (
        <div className="rounded-2xl border border-white/10 bg-[#020617] p-5 text-sm text-gray-400 shadow-sm">No timetable available.</div>
      )}

      <ChatbotWidget />
    </>
  );
}
