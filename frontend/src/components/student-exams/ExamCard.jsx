'use client';

import { Calendar, Clock3, FileText, MapPin } from 'lucide-react';

import { Badge } from '@/components/ui/Badge';
import { Card, CardContent, CardHeader } from '@/components/ui/Card';

const badgeClassByStatus = {
  upcoming: 'bg-yellow-900/50 text-yellow-300',
  completed: 'bg-emerald-900/50 text-emerald-300'
};

export default function ExamCard({ exam }) {
  const status = (exam.status || 'upcoming').toLowerCase();

  return (
    <Card className="min-h-[180px] overflow-hidden p-5">
      <div className="flex h-full flex-col justify-between">
        <CardContent className="space-y-2">
          <CardHeader>
            <Badge className="bg-cyan-900/50 text-cyan-300">{exam.subjectCode}</Badge>
            <Badge className={badgeClassByStatus[status] || badgeClassByStatus.upcoming}>{status}</Badge>
          </CardHeader>

          <h3 className="line-clamp-1 text-base font-semibold leading-snug text-white">{exam.title}</h3>
          <div className="space-y-1 text-sm leading-snug text-gray-400">
            <p className="flex items-center gap-2">
              <Calendar className="h-4 w-4" />
              {exam.dateLabel}
            </p>
            <p className="flex items-center gap-2">
              <Clock3 className="h-4 w-4" />
              {exam.timeLabel}
            </p>
            <p className="flex items-center gap-2">
              <MapPin className="h-4 w-4" />
              {exam.location}
            </p>
          </div>
        </CardContent>

        <CardContent className="pt-2 text-xs text-gray-400">
          <p className="flex items-center gap-2">
            <FileText className="h-4 w-4" />
            Max Marks: {exam.maxMarks}
          </p>
        </CardContent>
      </div>
    </Card>
  );
}
