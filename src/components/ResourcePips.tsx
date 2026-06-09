import React from 'react';

interface ResourcePipsProps {
  label?: string;
  current: number;
  max: number;
  filledIcon: string;
  emptyIcon: string;
  colorClass?: string;
}

export function ResourcePips({ label, current, max, filledIcon, emptyIcon, colorClass = "text-white" }: ResourcePipsProps) {
  const pips = [];
  for (let i = 0; i < max; i++) {
    pips.push(
      <span key={i} className={`text-sm ${i < current ? colorClass : 'text-[#3f4756]'}`}>
        {i < current ? filledIcon : emptyIcon}
      </span>
    );
  }

  return (
    <div className="flex flex-col gap-1">
      {label && <span className="text-[10px] font-black text-[#94a3b8] uppercase tracking-widest">{label}</span>}
      <div className="flex items-center gap-2">
        <div className="flex gap-1">
          {pips}
        </div>
        <span className="text-xs font-bold text-[#d1d5db] ml-2">
          {current} / {max}
        </span>
      </div>
    </div>
  );
}
