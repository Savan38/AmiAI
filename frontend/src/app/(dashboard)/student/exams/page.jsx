'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import dynamic from 'next/dynamic';

import ExamCard from '@/components/student-exams/ExamCard';
import { formatExamRows } from '@/components/student-exams/examUtils';
import { useAuth } from '@/hooks/useAuth';
import { examService } from '@/services/examService';

const ChatbotWidget = dynamic(() => import('@/components/student-dashboard/ChatbotWidget'), { ssr: false });

export default function StudentExamsPage() {
  const { user, loading, isAuthenticated } = useAuth();
  const router = useRouter();

  const [exams, setExams] = useState([]);
  const [fetching, setFetching] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    if (loading) return;

    const token = localStorage.getItem('accessToken');
    if (!isAuthenticated && !token) {
      router.replace('/auth/login');
      return;
    }

    if (isAuthenticated && user?.role && user.role !== 'student') {
      router.replace(`/${user.role}/exams`);
    }
  }, [loading, isAuthenticated, router, user?.role]);

  useEffect(() => {
    if (loading || !isAuthenticated || user?.role !== 'student') {
      if (!loading && !isAuthenticated) {
        setFetching(false);
      }

      if (!loading && isAuthenticated && user?.role !== 'student') {
        setFetching(false);
      }
      return;
    }

    const loadExams = async () => {
      setFetching(true);
      setError('');

      try {
        const rows = await examService.getStudentExams();
        const normalized = formatExamRows(rows);
        setExams(normalized);
      } catch {
        setError('Failed to load data');
        setExams([]);
      } finally {
        setFetching(false);
      }
    };

    loadExams();
  }, [loading, isAuthenticated, user?.role]);

  return (
    <>
      <section>
        <h1 className="text-2xl font-semibold tracking-tight text-white">Examinations</h1>
        <p className="mt-2 text-sm text-gray-400">Upcoming and past examinations</p>
      </section>

      {fetching && (
        <section className="grid grid-cols-1 items-start gap-4 md:grid-cols-2 xl:grid-cols-2">
          {[1, 2, 3, 4].map((item) => (
            <div key={item} className="h-[180px] animate-pulse rounded-xl border border-border bg-card" />
          ))}
        </section>
      )}

      {!fetching && error && <div className="rounded-xl border border-red-400/30 bg-red-500/10 p-5 text-sm text-red-300">{error}</div>}

      {!fetching && (
        <section className="grid grid-cols-1 items-start gap-4 md:grid-cols-2 xl:grid-cols-2">
          {exams.map((exam) => (
            <ExamCard key={exam.id} exam={exam} />
          ))}
          {exams.length === 0 && !error && (
            <div className="rounded-xl border border-white/10 bg-card p-5 text-sm text-gray-400">No exam records available</div>
          )}
        </section>
      )}

      <ChatbotWidget />
    </>
  );
}
