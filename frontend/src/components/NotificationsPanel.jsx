'use client';

import { useEffect, useMemo, useState } from 'react';
import { Bell, BookOpen, BriefcaseBusiness, CreditCard, FileText } from 'lucide-react';

import { Card } from '@/components/ui/Card';
import { ActionModal } from '@/components/ui/ActionModal';
import { adminService } from '@/services/adminService';
import { facultyService } from '@/services/facultyService';
import { notificationService } from '@/services/notificationService';
import { useSocket } from '@/context/SocketContext';

export const notificationsData = [
  {
    title: 'Mid-Semester Exams Schedule Released',
    description:
      'The mid-semester examination schedule for Semester 5 has been published. Please check the Exams section.',
    time: '2 hours ago',
    type: 'exam',
    isUnread: true
  },
  {
    title: 'Assignment Deadline Extended',
    description: 'CS301 Assignment 2 deadline has been extended to April 18, 2026.',
    time: '5 hours ago',
    type: 'assignment',
    isUnread: true
  },
  {
    title: 'Fee Payment Reminder',
    description: 'Exam fee of ₹3,000 is overdue. Please clear the dues immediately.',
    time: '1 day ago',
    type: 'fee',
    isUnread: true
  },
  {
    title: 'Campus Placement Drive',
    description: 'TCS will be conducting a placement drive on April 28. Register before April 20.',
    time: '2 days ago',
    type: 'placement',
    isUnread: false
  },
  {
    title: 'Library Book Return',
    description: "Please return 'Introduction to Algorithms' by April 12.",
    time: '3 days ago',
    type: 'library',
    isUnread: false
  },
  {
    title: 'Holiday Notice',
    description: 'The university will remain closed on April 14 (Ambedkar Jayanti).',
    time: '4 days ago',
    type: 'general',
    isUnread: false
  }
];

const iconByType = {
  exam: FileText,
  assignment: BookOpen,
  fee: CreditCard,
  placement: BriefcaseBusiness,
  library: Bell,
  general: Bell
};

export function NotificationsPanel({ role }) {
  const socket = useSocket();
  const [list, setList] = useState(notificationsData);
  const [typeFilter, setTypeFilter] = useState('all');
  const [sendModalOpen, setSendModalOpen] = useState(false);
  const [payload, setPayload] = useState({ title: '', message: '', targetRole: 'student', scheduleAt: '' });
  const canControlNotifications = role === 'faculty' || role === 'admin' || role === 'superadmin';

  useEffect(() => {
    notificationService.getMyNotifications({ limit: 100 }).then((payload) => {
      const items = payload.items || [];
      if (!items.length) return;
      setList(
        items.map((item) => ({
          id: item._id,
          title: item.title,
          description: item.message,
          time: new Date(item.createdAt).toLocaleDateString(),
          type: item.type || 'general',
          isUnread: !item.read
        }))
      );
    }).catch(() => {});
  }, [role]);

  useEffect(() => {
    if (!socket) return;

    const onRealtimeNotification = (item) => {
      console.log('New Notification:', item);
      if (!item?._id) {
        return;
      }
      setList((prev) => {
        const exists = prev.some((row) => row.id && item?._id && row.id === item._id);
        if (exists) return prev;

        return [
          {
            id: item._id,
            title: item.title,
            description: item.message,
            time: new Date(item.createdAt || Date.now()).toLocaleDateString(),
            type: item.type || 'general',
            isUnread: !item.read
          },
          ...prev
        ];
      });
    };

    socket.on('notification', onRealtimeNotification);
    socket.on('notification:new', onRealtimeNotification);
    socket.on('notification:role', onRealtimeNotification);

    return () => {
      socket.off('notification', onRealtimeNotification);
      socket.off('notification:new', onRealtimeNotification);
      socket.off('notification:role', onRealtimeNotification);
    };
  }, [socket]);

  const unreadCount = useMemo(() => list.filter((item) => item.isUnread).length, [list]);
  const visibleList = useMemo(() => {
    if (typeFilter === 'all') return list;
    return list.filter((item) => item.type === typeFilter);
  }, [list, typeFilter]);

  const sendNotification = async () => {
    if (role === 'faculty') {
      await facultyService.sendNotification(payload);
    } else {
      await adminService.sendNotification(payload);
    }
    setSendModalOpen(false);
    setPayload({ title: '', message: '', targetRole: 'student', scheduleAt: '' });
  };

  return (
    <section className="space-y-3">
      {canControlNotifications && (
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <p className="text-xs text-gray-400">{unreadCount} unread notifications</p>
            <select className="h-8 rounded-lg border border-white/10 bg-[#0b152a] px-2 text-xs" value={typeFilter} onChange={(e) => setTypeFilter(e.target.value)}>
              <option value="all">All</option>
              <option value="general">General</option>
              <option value="assignment">Assignment</option>
              <option value="exam">Exam</option>
              <option value="fee">Fee</option>
              <option value="placement">Placement</option>
              <option value="library">Library</option>
            </select>
          </div>
          <button className="rounded-lg border border-border bg-muted px-3 py-2 text-xs text-gray-200" onClick={() => setSendModalOpen(true)}>Send Notification</button>
        </div>
      )}

      {visibleList.map((item, index) => {
        const Icon = iconByType[item.type] || Bell;

        return (
          <Card
            key={`${item.title}-${index}`}
            className={`p-5 ${
              item.isUnread ? 'border-cyan-500/40 bg-[#051227]' : 'border-white/10 bg-[#020617]/60 opacity-80'
            }`}
          >
            <div className="flex items-start justify-between gap-4">
              <div className="flex min-w-0 items-start gap-3">
                <div
                  className={`grid h-10 w-10 shrink-0 place-items-center rounded-xl ${
                    item.isUnread ? 'bg-cyan-500/10 text-cyan-400' : 'bg-[#1a2740] text-[#6f86a6]'
                  }`}
                >
                  <Icon className="h-5 w-5" />
                </div>

                <div className="min-w-0">
                  <p className={`truncate text-2xl font-semibold ${item.isUnread ? 'text-white' : 'text-[#9db0ca]'}`}>
                    {item.title}
                  </p>
                  <p className={`mt-1 text-sm ${item.isUnread ? 'text-[#8aa2c1]' : 'text-[#7489a7]'}`}>{item.description}</p>
                </div>
              </div>

              <span className={`shrink-0 text-sm ${item.isUnread ? 'text-[#7f9ac0]' : 'text-[#6c82a2]'}`}>{item.time}</span>
            </div>
          </Card>
        );
      })}

      <ActionModal open={sendModalOpen} onClose={() => setSendModalOpen(false)} title="Send Notification">
        <div className="space-y-3">
          <input className="h-10 w-full rounded-lg border border-white/10 bg-[#0b152a] px-3 text-sm" placeholder="Title" value={payload.title} onChange={(e) => setPayload((prev) => ({ ...prev, title: e.target.value }))} />
          <textarea className="min-h-[110px] w-full rounded-lg border border-white/10 bg-[#0b152a] px-3 py-2 text-sm" placeholder="Message" value={payload.message} onChange={(e) => setPayload((prev) => ({ ...prev, message: e.target.value }))} />
          <select className="h-10 w-full rounded-lg border border-white/10 bg-[#0b152a] px-3 text-sm" value={payload.targetRole} onChange={(e) => setPayload((prev) => ({ ...prev, targetRole: e.target.value }))}>
            <option value="student">Students</option>
            <option value="faculty">Faculty</option>
            {role !== 'faculty' && <option value="all">All Users</option>}
          </select>
          {role !== 'faculty' && (
            <input type="datetime-local" className="h-10 w-full rounded-lg border border-white/10 bg-[#0b152a] px-3 text-sm" value={payload.scheduleAt} onChange={(e) => setPayload((prev) => ({ ...prev, scheduleAt: e.target.value }))} />
          )}
          <button className="rounded-lg border border-border bg-muted px-3 py-2 text-xs text-gray-200" onClick={sendNotification}>
            Send
          </button>
        </div>
      </ActionModal>
    </section>
  );
}
