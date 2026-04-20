import ProgressBar from './ProgressBar';
import StatusIcon from './StatusIcon';

import { Card, CardContent, CardHeader } from '@/components/ui/Card';

const getPercentageColor = (percentage) => {
  if (percentage >= 75) return 'text-emerald-400';
  if (percentage >= 65) return 'text-amber-400';
  return 'text-red-400';
};

export default function AttendanceCard({ course }) {
  const percentage = course.total ? Math.round((course.present / course.total) * 100) : 0;

  return (
    <Card className="min-h-[160px] p-5">
      <div className="flex h-full flex-col justify-between">
        <CardContent className="space-y-2">
          <CardHeader className="items-start gap-3">
            <div>
              <p className="text-xs text-gray-400">{course.code}</p>
              <h3 className="mt-1 text-base font-semibold leading-snug text-white">{course.name}</h3>
            </div>
            <StatusIcon percentage={percentage} />
          </CardHeader>

          <div className="flex items-center gap-2 text-sm text-gray-400">
            <span>
              Present: {course.present}/{course.total}
            </span>
            <span className={`text-base font-semibold ${getPercentageColor(percentage)}`}>{percentage}%</span>
          </div>
        </CardContent>

        <CardContent className="pt-2">
          <ProgressBar percentage={percentage} />
        </CardContent>
      </div>
    </Card>
  );
}
