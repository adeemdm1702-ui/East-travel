import React from 'react';
import { AlertCircle, Inbox, RotateCcw } from 'lucide-react';

export const TableSkeleton: React.FC<{ rows?: number }> = ({ rows = 5 }) => (
  <div className="space-y-3 py-4" aria-busy="true">
    {Array.from({ length: rows }).map((_, i) => (
      <div key={i} className="h-11 rounded-lg bg-white/10 animate-pulse" />
    ))}
  </div>
);

export const EmptyState: React.FC<{
  title: string;
  subtitle: string;
  actionLabel?: string;
  onAction?: () => void;
}> = ({ title, subtitle, actionLabel, onAction }) => (
  <div className="flex flex-col items-center justify-center text-center py-14 px-6">
    <div className="w-12 h-12 rounded-xl bg-[#0B3D78]/60 border border-[#F4B52B]/25 flex items-center justify-center mb-4">
      <Inbox className="w-6 h-6 text-[#F4B52B]" strokeWidth={1.5} />
    </div>
    <h4 className="text-base font-bold text-white">{title}</h4>
    <p className="text-sm text-[#C7D7EF] mt-1 max-w-md">{subtitle}</p>
    {actionLabel && onAction && (
      <button
        type="button"
        onClick={onAction}
        className="mt-5 px-4 py-2 text-sm font-semibold text-[#061B45] bg-[#F4B52B] hover:bg-[#F58220] hover:text-white rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
      >
        {actionLabel}
      </button>
    )}
  </div>
);

export const ErrorState: React.FC<{
  message: string;
  retryLabel: string;
  onRetry: () => void;
}> = ({ message, retryLabel, onRetry }) => (
  <div className="flex flex-col items-center justify-center text-center py-12 px-6 border border-[#F58220]/35 bg-[#F58220]/10 rounded-xl">
    <AlertCircle className="w-7 h-7 text-[#F58220] mb-3" strokeWidth={1.5} />
    <p className="text-sm font-medium text-white">{message}</p>
    <button
      type="button"
      onClick={onRetry}
      className="mt-4 inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold text-white bg-[#0B3D78] border border-white/15 rounded-lg hover:bg-[#124E96] transition-colors cursor-pointer"
    >
      <RotateCcw className="w-3.5 h-3.5" />
      {retryLabel}
    </button>
  </div>
);
