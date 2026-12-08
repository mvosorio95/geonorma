import { AlertCircle, CheckCircle2, Info } from 'lucide-react';
import { ComplianceLevel } from '../types/compliance';

interface LevelBadgeProps {
  level: ComplianceLevel;
}

export function LevelBadge({ level }: LevelBadgeProps) {
  if (level === 'Obligatorio') {
    return (
      <span className="inline-flex items-center gap-1.5 px-2 py-0.5 text-xs font-semibold rounded border border-red-200 bg-red-50 text-red-800 whitespace-nowrap shrink-0">
        <AlertCircle className="w-3.5 h-3.5 text-red-600 shrink-0" />
        Obligatorio
      </span>
    );
  }
  if (level === 'Recomendado') {
    return (
      <span className="inline-flex items-center gap-1.5 px-2 py-0.5 text-xs font-semibold rounded border border-amber-200 bg-amber-50 text-amber-800 whitespace-nowrap shrink-0">
        <Info className="w-3.5 h-3.5 text-amber-600 shrink-0" />
        Recomendado
      </span>
    );
  }
  return (
    <span className="inline-flex items-center gap-1.5 px-2 py-0.5 text-xs font-semibold rounded border border-emerald-200 bg-emerald-50 text-emerald-800 whitespace-nowrap shrink-0">
      <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
      Buena práctica
    </span>
  );
}
