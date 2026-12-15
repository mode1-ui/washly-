'use client';

import { useEffect, useState } from 'react';
import { createClient } from '@/lib/supabase/client';
import { isDemoMode } from '@/lib/demo-auth';

export interface AppNotification {
  id: string;
  title: string;
  message: string;
  reportId: string;
  href?: string;
  read: boolean;
  createdAt: string;
}

export function useNotifications() {
  const [notifications, setNotifications] = useState<AppNotification[]>([]);

  useEffect(() => {
    if (isDemoMode()) {
      try {
        const rawUser = localStorage.getItem('washly_demo_user');
        const demoUser = rawUser ? JSON.parse(rawUser) : null;
        if (!demoUser) return;

        const reports = JSON.parse(
          localStorage.getItem('washly_demo_reports') ?? '[]'
        ) as {
          id: string;
          kode_laporan: string;
          siswa_nama?: string;
          vendor_nama?: string;
          judul: string;
          created_at: string;
        }[];

        const demoNotifs: AppNotification[] = [];

        if (demoUser.role === 'laundry') {
          for (const r of reports) {
            const ratRaw = localStorage.getItem(`washly_demo_rating_${r.id}`);
            if (ratRaw) {
              const rat = JSON.parse(ratRaw) as { skor: number };
              demoNotifs.push({
                id: `rat-${r.id}`,
                title: `Penilaian dari ${r.siswa_nama || 'Siswa'}`,
                message: `Memberi rating ${rat.skor} / 5 ⭐ untuk ${r.kode_laporan}`,
                reportId: r.id,
                href: `/laundry/laporan/${r.id}`,
                read: false,
                createdAt: new Date(r.created_at).toLocaleTimeString('id-ID', {
                  hour: '2-digit',
                  minute: '2-digit',
                }),
              });
            }
          }
          const readIds: string[] = JSON.parse(
            localStorage.getItem('washly_read_notifications') ?? '[]'
          );
          setNotifications(
            demoNotifs.map((n) => ({
              ...n,
              read: readIds.includes(n.id),
            }))
          );
          return;
        }

        if (demoUser.role !== 'siswa') return;

        const ownReports = reports.filter(
          (r) =>
            r.siswa_nama &&
            r.siswa_nama.toLowerCase() === demoUser.nama?.toLowerCase()
        );

        for (const r of ownReports) {
          if (r.kode_laporan.startsWith('INF-')) {
            demoNotifs.push({
              id: `inf-${r.id}`,
              title: `Info dari ${r.vendor_nama || 'Laundry'}`,
              message: r.judul,
              reportId: r.id,
              read: false,
              createdAt: new Date(r.created_at).toLocaleTimeString('id-ID', {
                hour: '2-digit',
                minute: '2-digit',
              }),
            });
          }

          const resList = JSON.parse(
            localStorage.getItem(`washly_demo_responses_${r.id}`) ?? '[]'
          ) as { id: string; pesan: string; created_at: string }[];

          for (const res of resList) {
            if (res.pesan.startsWith('[Laundry]')) {
              demoNotifs.push({
                id: `res-${res.id}`,
                title: `Balasan Laundry (${r.kode_laporan})`,
                message: res.pesan.replace(/^\[Laundry\]\s*/, ''),
                reportId: r.id,
                read: false,
                createdAt: new Date(res.created_at).toLocaleTimeString('id-ID', {
                  hour: '2-digit',
                  minute: '2-digit',
                }),
              });
            }
          }
        }

        const readIds: string[] = JSON.parse(
          localStorage.getItem('washly_read_notifications') ?? '[]'
        );

        setNotifications(
          demoNotifs.map((n) => ({
            ...n,
            read: readIds.includes(n.id),
          }))
        );
      } catch {
        // ignore
      }
      return;
    }

    const supabase = createClient();

    const channel = supabase
      .channel('washly-realtime-notifications')
      .on(
        'postgres_changes',
        { event: 'INSERT', schema: 'public', table: 'reports' },
        (payload) => {
          const created = payload.new as {
            id: string;
            kode_laporan: string;
            judul: string;
          };
          setNotifications((prev) => [
            {
              id: `new-${created.id}-${Date.now()}`,
              title: `Laporan baru ${created.kode_laporan}`,
              message: created.judul,
              reportId: created.id,
              href: `/laundry/laporan/${created.id}`,
              read: false,
              createdAt: new Date().toLocaleTimeString('id-ID', {
                hour: '2-digit',
                minute: '2-digit',
              }),
            },
            ...prev,
          ]);
        }
      )
      .on(
        'postgres_changes',
        { event: 'UPDATE', schema: 'public', table: 'reports' },
        (payload) => {
          const updated = payload.new as {
            id: string;
            kode_laporan: string;
            status: string;
          };
          setNotifications((prev) => [
            {
              id: `rep-${updated.id}-${Date.now()}`,
              title: `Status ${updated.kode_laporan} diperbarui`,
              message: `Status berubah menjadi: ${updated.status.replace('_', ' ')}`,
              reportId: updated.id,
              read: false,
              createdAt: new Date().toLocaleTimeString('id-ID', {
                hour: '2-digit',
                minute: '2-digit',
              }),
            },
            ...prev,
          ]);
        }
      )
      .on(
        'postgres_changes',
        { event: 'INSERT', schema: 'public', table: 'report_responses' },
        (payload) => {
          const res = payload.new as {
            id: string;
            report_id: string;
            pesan: string;
          };
          setNotifications((prev) => [
            {
              id: `res-${res.id}`,
              title: 'Balasan baru pada laporan',
              message: res.pesan,
              reportId: res.report_id,
              read: false,
              createdAt: new Date().toLocaleTimeString('id-ID', {
                hour: '2-digit',
                minute: '2-digit',
              }),
            },
            ...prev,
          ]);
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, []);

  const unreadCount = notifications.filter((n) => !n.read).length;

  function markAllRead() {
    setNotifications((prev) => {
      const readIds: string[] = JSON.parse(
        localStorage.getItem('washly_read_notifications') ?? '[]'
      );
      const merged = Array.from(
        new Set([...readIds, ...prev.map((n) => n.id)])
      );
      localStorage.setItem(
        'washly_read_notifications',
        JSON.stringify(merged)
      );
      return prev.map((n) => ({ ...n, read: true }));
    });
  }

  return { notifications, unreadCount, markAllRead };
}
