'use client';

import { useEffect, useMemo, useState } from 'react';
import { useRouter } from 'next/navigation';
import dynamic from 'next/dynamic';
import { ArrowUpRight, CalendarCheck, BookOpen, FileText, Clock3, CreditCard } from 'lucide-react';

import StatCard from '@/components/student-dashboard/StatCard';
import ProgressBar from '@/components/student-dashboard/ProgressBar';
import NotificationItem from '@/components/student-dashboard/NotificationItem';
import { useAuth } from '@/hooks/useAuth';
import { studentService } from '@/services/studentService';

const ChatbotWidget = dynamic(() => import('@/components/student-dashboard/ChatbotWidget'), { ssr: false });

const formatCurrency = (amount) =>
  new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0
  }).format(amount);

const formatCurrencyCompact = (amount) => {
  if (amount >= 1000) {
    return `₹${Math.round(amount / 1000)}K`;
  }
  return formatCurrency(amount);
};

const formatDateLabel = (value) => {
  if (!value) return 'No upcoming exams';
  const date = new Date(value);
  return `Next: ${date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}`;
};

export default function StudentDashboardPage() {
  const { user, loading, isAuthenticated } = useAuth();
  const router = useRouter();
  const [dashboardData, setDashboardData] = useState(null);
  const [fetching, setFetching] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    if (loading) return;

    if (isAuthenticated && user?.role && user.role !== 'student') {
      router.replace(`/${user.role}/dashboard`);
      return;
    }

    const token = localStorage.getItem('uniportal_token');
    if (!isAuthenticated && !token) {
      router.replace('/auth/login');
    }
  }, [isAuthenticated, loading, router, user]);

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

    const loadDashboard = async () => {
      setFetching(true);
      setError('');

      try {
        const data = await studentService.getDashboard();
        setDashboardData(data);
      } catch {
        setError('Unable to load dashboard right now. Please refresh in a moment.');
      } finally {
        setFetching(false);
      }
    };

    loadDashboard();
  }, [loading, isAuthenticated, user]);

  const stats = useMemo(() => {
    if (!dashboardData) return [];

    return [
      {
        title: 'CGPA',
        value: dashboardData.cgpa,
        subtitle: 'Out of 10.0',
        icon: ArrowUpRight,
        iconClassName: 'bg-primary/15 text-primary'
      },
      {
        title: 'Attendance',
        value: `${dashboardData.attendance}%`,
        subtitle: '75% required',
        icon: CalendarCheck,
        iconClassName: 'bg-primary/15 text-primary'
      },
      {
        title: 'Courses',
        value: dashboardData.courses,
        subtitle: 'This semester',
        icon: BookOpen,
        iconClassName: 'bg-primary/15 text-primary'
      },
      {
        title: 'Pending',
        value: dashboardData.pendingAssignments,
        subtitle: 'Assignments due',
        icon: FileText,
        iconClassName: 'bg-[#2a2217] text-[#f1b84b]'
      },
      {
        title: 'Upcoming Exams',
        value: dashboardData.upcomingExams,
        subtitle: formatDateLabel(dashboardData.nextUpcomingExamDate),
        icon: Clock3,
        iconClassName: 'bg-primary/15 text-primary'
      },
      {
        title: 'Fees Due',
        value: formatCurrencyCompact(dashboardData.feesDue),
        subtitle: `${dashboardData.pendingFeeCount || 0} pending`,
        icon: CreditCard,
        iconClassName: 'bg-[#2b1a28] text-[#ff4c6b]'
      }
    ];
  }, [dashboardData]);

  return (
    <>
      <section>
        <h1 className="text-2xl font-semibold tracking-tight text-white">Good Morning, {user?.name || 'Arjun'} 👋</h1>
        <p className="mt-2 text-sm text-gray-400">Here's what's happening today</p>
      </section>

      {fetching && (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {[1, 2, 3, 4, 5, 6].map((item) => (
            <div key={item} className="h-28 animate-pulse rounded-lg border border-border bg-card" />
          ))}
        </div>
      )}

      {!fetching && error && (
        <div className="rounded-lg border border-red-400/30 bg-red-500/10 p-4 text-sm text-red-300">{error}</div>
      )}

      {!fetching && !error && dashboardData && (
        <>
          <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
            {stats.map((item) => (
              <StatCard
                key={item.title}
                title={item.title}
                value={item.value}
                subtitle={item.subtitle}
                icon={item.icon}
                iconClassName={item.iconClassName}
              />
            ))}
          </section>

          <section className="space-y-4">
            <article className="rounded-lg border border-border bg-card p-5 shadow-[0_8px_30px_-12px_rgba(0,0,0,0.7)]">
              <h2 className="text-lg font-display font-semibold">Course Progress</h2>
              <div className="mt-4 space-y-3">
                {dashboardData.courseProgress.map((course) => (
                  <ProgressBar key={course.name} label={course.name} progress={course.progress} />
                ))}
              </div>
            </article>

            <article className="rounded-lg border border-border bg-card p-5 shadow-[0_8px_30px_-12px_rgba(0,0,0,0.7)]">
              <h2 className="text-lg font-display font-semibold">Recent Notifications</h2>
              <div className="mt-4 space-y-3">
                {dashboardData.notifications.map((notification, index) => (
                  <NotificationItem
                    key={`${notification.title}-${index}`}
                    title={notification.title}
                    description={notification.description}
                    time={notification.time}
                    unread={index < 3}
                  />
                ))}
              </div>
            </article>
          </section>
        </>
      )}

      <ChatbotWidget />
    </>
  );
}
