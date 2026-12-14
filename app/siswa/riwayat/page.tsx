'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { CheckCircle2, History } from 'lucide-react';
import { createClient } from '@/lib/supabase/client';
import { isDemoMode } from '@/lib/demo-auth';
import { Report } from '@/types/database';
import { Navbar } from '@/components/layout/Navbar';
import { Footer } from '@/components/layout/Footer';
import { Card } from '@/components/ui/Card';
import { StatusBadge } from '@/components/ui/StatusBadge';

export default function RiwayatPage() {
  const [reports, setReports] = useState<Report[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function loadHistory() {
      if (isDemoMode()) {
        const rawUser = localStorage.getItem('washly_demo_user');
        const demoUser = rawUser ? JSON.parse(rawUser) : null;
        const demo: Report[] = JSON.parse(
          localStorage.getItem('washly_demo_reports') ?? '[]'
        );
        const completed = demoUser
          ? demo.filter(
              (r: Report & { siswa_nama?: string; siswa_email?: string }) =>
                r.status === 'selesai' &&
                ((Boolean(r.siswa_nama) &&
                  r.siswa_nama?.toLowerCase() === demoUser.nama?.toLowerCase()) ||
                  (Boolean(r.siswa_email) &&
                    r.siswa_email?.toLowerCase() === demoUser.email?.toLowerCase()))
            )
          : [];
        setReports(completed);
        setLoading(false);
        return;
      }

      const supabase = createClient();
      const {
        data: { user },
      } = await supabase.auth.getUser();
      if (user) {
        const { data } = await supabase
          .from('reports')
          .select('*')
          .eq('siswa_id', user.id)
          .eq('status', 'selesai')
          .order('updated_at', { ascending: false });
        setReports(data ?? []);
      }
      setLoading(false);
    }
    loadHistory();
  }, []);

  return (
    <>
      <Navbar />
      <main className="flex-1 max-w-5xl w-full mx-auto px-4 sm:px-6 py-8 space-y-6">
        <div>
          <h1 className="text-2xl font-extrabold text-sky-950 flex items-center gap-2">
            <History className="w-6 h-6 text-[#3478C6]" />
            Riwayat Laporan Selesai
          </h1>
          <p className="text-sm text-slate-600">
            Daftar laporan yang sudah dikonfirmasi selesai.
          </p>
        </div>

        {loading ? (
          <Card>
            <p className="text-sm text-slate-500">Memuat riwayat...</p>
          </Card>
        ) : reports.length === 0 ? (
          <Card className="text-center py-12">
            <CheckCircle2 className="w-10 h-10 text-emerald-300 mx-auto mb-3" />
            <p className="font-semibold text-slate-700">
              Belum ada laporan yang selesai
            </p>
          </Card>
        ) : (
          <div className="space-y-3">
            {reports.map((report) => (
              <Link key={report.id} href={`/siswa/laporan/${report.id}`}>
                <Card className="hover:border-sky-300 transition-all cursor-pointer mb-3">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                    <div>
                      <span className="text-xs font-bold text-emerald-700">
                        {report.kode_laporan} • SELESAI!
                      </span>
                      <h2 className="font-bold text-slate-900 mt-1">
                        {report.judul}
                      </h2>
                    </div>
                    <StatusBadge status={report.status} />
                  </div>
                </Card>
              </Link>
            ))}
          </div>
        )}
      </main>
      <Footer />
    </>
  );
}
