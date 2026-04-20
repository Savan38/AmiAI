import { CheckCircle2, AlertTriangle, XCircle } from 'lucide-react';

export default function StatusIcon({ percentage }) {
  if (percentage >= 75) {
    return <CheckCircle2 size={20} className="text-emerald-400" />;
  }

  if (percentage >= 65) {
    return <AlertTriangle size={20} className="text-amber-400" />;
  }

  return <XCircle size={20} className="text-red-400" />;
}
