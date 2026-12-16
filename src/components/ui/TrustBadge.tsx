'use client';

/**
 * TrustBadge — CoderNestHQ trust signals
 */

import { ShieldCheck, Award, Code2 } from 'lucide-react';

interface TrustBadgeProps {
  label: string;
  metric?: string;
  icon?: React.ReactNode;
}

const TRUST_BADGES = [
  {
    label: 'Enterprise Grade',
    metric: 'SOC-2 Ready',
    icon: <ShieldCheck className="w-4 h-4" />,
    color: 'text-blue-400',
    bg: 'bg-blue-400/10',
    border: 'border-blue-400/20',
  },
  {
    label: 'Client Satisfaction',
    metric: '4.9/5 Stars',
    icon: <Award className="w-4 h-4" />,
    color: 'text-emerald-400',
    bg: 'bg-emerald-400/10',
    border: 'border-emerald-400/20',
  },
  {
    label: 'Open Source',
    metric: 'MIT Licensed',
    icon: <Code2 className="w-4 h-4" />,
    color: 'text-purple-400',
    bg: 'bg-purple-400/10',
    border: 'border-purple-400/20',
  },
];

export default function TrustBadge({ label, metric, icon }: TrustBadgeProps) {
  const config = TRUST_BADGES.find(b => b.label === label) || TRUST_BADGES[0];

  return (
    <div className={`inline-flex items-center gap-2.5 px-4 py-2 rounded-xl border ${config.bg} ${config.border} hover:scale-[1.03] transition-all`}>
      <span className={config.color}>{icon || config.icon}</span>
      <div>
        <p className={`text-xs font-bold ${config.color} leading-none`}>{config.label}</p>
        {metric && (
          <p className="text-[10px] text-slate-400 mt-0.5">{metric}</p>
        )}
      </div>
    </div>
  );
}

// Pre-configured set for hero sections
export function TrustBadgeRow() {
  return (
    <div className="flex flex-wrap items-center gap-3">
      {TRUST_BADGES.map((badge) => (
        <TrustBadge key={badge.label} label={badge.label} metric={badge.metric} icon={badge.icon} />
      ))}
    </div>
  );
}
