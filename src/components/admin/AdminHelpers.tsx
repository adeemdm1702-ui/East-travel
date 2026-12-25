import React from 'react';
import type { Language } from '../../types';
import { getTranslation } from '../../data/translations';

export const inputCls =
  'w-full px-3.5 py-2 text-sm bg-[#041230] border border-white/15 rounded-lg text-white placeholder:text-white/35 focus:outline-none focus:border-[#F4B52B] transition-colors';

export const labelCls = 'text-xs font-semibold text-[#F4B52B]';

export const selectCls =
  'text-xs font-semibold bg-[#041230] border border-white/15 rounded-md px-2.5 py-1.5 text-white focus:outline-none focus:border-[#F4B52B] cursor-pointer';

export const StatusLabel: React.FC<{ status: string; language: Language }> = ({ status, language }) => {
  const t = getTranslation(language);
  const label = (t.status as Record<string, string>)[status] || status;

  let tone = 'text-[#C7D7EF] bg-white/10 border border-white/15';
  if (['confirmed', 'completed', 'approved', 'issued', 'vip'].includes(status)) {
    tone = 'text-[#4ADE80] bg-[#16A34A]/18 border border-[#4ADE80]/30';
  } else if (['pending', 'requested', 'reserved', 'under_review', 'submitted', 'changed'].includes(status)) {
    tone = 'text-[#F4B52B] bg-[#F4B52B]/15 border border-[#F4B52B]/35';
  } else if (['cancelled', 'rejected'].includes(status)) {
    tone = 'text-[#FDBA74] bg-[#F58220]/18 border border-[#F58220]/35';
  } else if (['new', 'regular'].includes(status)) {
    tone = 'text-[#93C5FD] bg-[#0B3D78]/70 border border-[#60A5FA]/30';
  }

  return (
    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-md text-[11px] font-bold whitespace-nowrap ${tone}`}>
      {label}
    </span>
  );
};

export function exportToCsv(filename: string, headers: string[], rows: (string | number)[][]) {
  const escape = (val: string | number) => {
    const str = String(val ?? '');
    if (/[",\n]/.test(str)) {
      return `"${str.replace(/"/g, '""')}"`;
    }
    return str;
  };
  const csvContent =
    '\uFEFF' + [headers.map(escape).join(','), ...rows.map((r) => r.map(escape).join(','))].join('\n');
  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}
