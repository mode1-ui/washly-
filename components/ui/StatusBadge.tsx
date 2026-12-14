import React from 'react';
import { ReportStatus } from '@/types/database';

const STATUS_CONFIG: Record<
  ReportStatus,
  { label: string; className: string }
> = {
  dikirim: { label: 'Dikirim', className: 'bg-slate-100 text-slate-700' },
  diterima: { label: 'Diterima', className: 'bg-sky-100 text-sky-700' },
  diproses: { label: 'Diproses', className: 'bg-blue-100 text-blue-700' },
  menunggu_konfirmasi: {
    label: 'Menunggu Konfirmasi',
    className: 'bg-amber-100 text-amber-800',
  },
  selesai: { label: 'Selesai', className: 'bg-emerald-100 text-emerald-700' },
  ditolak: { label: 'Ditolak', className: 'bg-rose-100 text-rose-700' },
  eskalasi: { label: 'Eskalasi', className: 'bg-purple-100 text-purple-700' },
};

export function StatusBadge({ status }: { status: ReportStatus }) {
  const config = STATUS_CONFIG[status] ?? STATUS_CONFIG.dikirim;
  return (
    <span
      className={`inline-flex items-center px-2.5 py-1 rounded-full text-xs font-semibold ${config.className}`}
    >
      {config.label}
    </span>
  );
}
