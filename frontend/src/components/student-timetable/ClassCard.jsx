import { Clock3 } from 'lucide-react';

import TagBadge from './TagBadge';

import { Card, CardContent, CardHeader } from '@/components/ui/Card';

export default function ClassCard({ item }) {
  return (
    <Card className="min-h-[140px] w-full p-5">
      <div className="flex h-full flex-col justify-between">
        <CardHeader className="items-start gap-3">
          <div className="flex items-center gap-2 text-xs text-gray-400">
            <Clock3 className="h-4 w-4" />
            <span>{item.time}</span>
          </div>
          <TagBadge type={item.type} />
        </CardHeader>

        <CardContent className="space-y-2 pt-2">
          <h3 className="text-base font-semibold leading-snug text-white">{item.subject}</h3>

          <p className="text-sm text-gray-400">Room: {item.room}</p>
          {item.faculty && <p className="text-sm text-gray-400">Faculty: {item.faculty}</p>}
        </CardContent>
      </div>
    </Card>
  );
}
