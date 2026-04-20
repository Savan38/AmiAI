'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import dynamic from 'next/dynamic';

import AttendanceCard from '@/components/student-attendance/AttendanceCard';
import OverallAttendance from '@/components/student-attendance/OverallAttendance';
import { attendanceService } from '@/services/attendanceService';
import { useAuth } from '@/hooks/useAuth';

const ChatbotWidget = dynamic(() => import('@/components/student-attendance/ChatbotWidget'), { ssr: false });

export default function StudentAttendancePage() {
  const { user, loading, isAuthenticated } = useAuth();
  const router = useRouter();

  const [data, setData] = useState(null);
  const [fetching, setFetching] = useState(true);
  const [error, setError] = useState('');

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
        const response = await attendanceService.getStudentAttendance();
        setData(response);
      } catch {
        setError('Unable to load attendance right now. Please try again.');
      } finally {
        setFetching(false);
      }
    };

    load();
  }, [loading, isAuthenticated, user]);

  return (
    <>
      <section>
        <h1 className="text-2xl font-semibold tracking-tight text-white">Attendance</h1>
        <p className="mt-2 text-sm text-gray-400">Track your attendance across all courses</p>
      </section>

      {fetching && (
        <>
          <div className="h-28 animate-pulse rounded-2xl border border-white/10 bg-gradient-to-r from-[#0f172a] to-[#020617]" />
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-2">
            {[1, 2, 3, 4, 5, 6].map((item) => (
              <div key={item} className="h-52 animate-pulse rounded-2xl border border-white/10 bg-[#020617]" />
            ))}
          </div>
        </>
      )}

      {!fetching && error && (
        <div className="rounded-xl border border-red-500/40 bg-red-500/10 p-4 text-sm text-red-300">{error}</div>
      )}

      {!fetching && !error && data && (
        <>
          <OverallAttendance overall={data.overall} />

          <section className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-2">
            {data.courses.map((course) => (
              <AttendanceCard key={course.code} course={course} />
            ))}
          </section>
        </>
      )}

      <ChatbotWidget />
    </>
  );
}
