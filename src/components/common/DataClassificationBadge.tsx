import React from 'react';

export type DataHonestyTier = 'LIVE' | 'DERIVED' | 'SIMULATION' | 'MACRO' | 'ALGORITHMIC';

export interface DataClassificationBadgeProps {
  tier?: DataHonestyTier | string;
  type?: 'live' | 'derived' | 'simulation' | 'macro' | 'algorithmic' | string;
  classification?: string;
  label?: string;
  size?: 'xs' | 'sm' | 'md';
  className?: string;
}

export const DataClassificationBadge: React.FC<DataClassificationBadgeProps> = ({
  tier,
  type,
  classification,
  label,
  size = 'xs',
  className = '',
}) => {
  // Normalize incoming classification / tier / type
  const normalizedKey = (
    tier ||
    type ||
    classification ||
    'DERIVED'
  )
    .toUpperCase()
    .replace(/[-_ ]/g, '_');

  let text = label;
  let bgClass = 'bg-stone-100 text-stone-700 border-stone-300';
  let dotClass = 'bg-stone-500';
  let tooltip = 'Verified Public Sector Asset System Metric';

  if (normalizedKey.includes('LIVE') || normalizedKey.includes('GROUNDED')) {
    text = text || 'LIVE DATA';
    bgClass = 'bg-emerald-50 text-emerald-800 border-emerald-200';
    dotClass = 'bg-emerald-600';
    tooltip = 'Direct from registered assets and active booking ledger in SAMPADA state';
  } else if (
    normalizedKey.includes('DERIVED') ||
    normalizedKey.includes('ALGORITHMIC') ||
    normalizedKey.includes('EVALUATION')
  ) {
    text = text || 'ALGORITHMIC DERIVATION';
    bgClass = 'bg-indigo-50 text-indigo-800 border-indigo-200';
    dotClass = 'bg-indigo-600';
    tooltip = 'Deterministic algorithm calculation from SAMPADA Resource Engine';
  } else if (
    normalizedKey.includes('SIMULATION') ||
    normalizedKey.includes('ESTIMATE') ||
    normalizedKey.includes('EST')
  ) {
    text = text || 'SIMULATION ESTIMATE';
    bgClass = 'bg-amber-50 text-amber-900 border-amber-200';
    dotClass = 'bg-amber-600';
    tooltip = 'Projected scenario outcome based on active policy levers';
  } else if (normalizedKey.includes('MACRO')) {
    text = text || 'MACRO MODEL';
    bgClass = 'bg-purple-50 text-purple-800 border-purple-200';
    dotClass = 'bg-purple-600';
    tooltip = 'Macroeconomic projection model assumptions';
  }

  const sizeClasses =
    size === 'md'
      ? 'px-2 py-0.5 text-[11px]'
      : size === 'sm'
      ? 'px-1.5 py-0.5 text-[10px]'
      : 'px-1.5 py-0.5 text-[9px]';

  return (
    <span
      title={tooltip}
      className={`inline-flex items-center gap-1 rounded font-mono font-semibold uppercase tracking-wider border shrink-0 ${sizeClasses} ${bgClass} ${className}`}
    >
      <span className={`w-1.5 h-1.5 rounded-full ${dotClass}`} />
      {text}
    </span>
  );
};
