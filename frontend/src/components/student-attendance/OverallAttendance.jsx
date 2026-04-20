import { CheckCircle2, AlertTriangle } from 'lucide-react';

import { Card } from '@/components/ui/Card';

export default function OverallAttendance({ overall }) {
  const good = overall >= 75;

  return (
    <Card className="p-5">
      <div className="flex items-center gap-4">
        <div className="rounded-xl bg-teal-500/10 px-4 py-3 text-4xl font-semibold text-teal-400">
          {overall}%
        </div>

        <div>
          <h2 className="text-base font-semibold text-white">Overall Attendance</h2>
          <div className="mt-1 flex items-center gap-2 text-sm text-gray-400">
            <span>
              {good ? "You're meeting the minimum requirement" : "You're below the minimum requirement"}
            </span>
            {good ? <CheckCircle2 size={14} className="text-emerald-400" /> : <AlertTriangle size={14} className="text-amber-400" />}
          </div>
        </div>
      </div>
    </Card>
  );
}
