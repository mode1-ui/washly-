'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import {
  ShieldCheck,
  Download,
  BarChart3,
  AlertTriangle,
  Star,
  User,
} from 'lucide-react';
import { createClient } from '@/lib/supabase/client';
import { Report } from '@/types/database';
import { Navbar } from '@/components/layout/Navbar';
import { Footer } from '@/components/layout/Footer';
import { Card } from '@/components/ui/Card';
import { StatusBadge } from '@/components/ui/StatusBadge';
import { Button } from '@/components/ui/Button';

export default function AdminDashboardPage() {
  const [reports, setReports] = useState<Report[]>([]);
  const [avgRating, setAvgRating] = useState<string>('-');
  const [loading, setLoading] = useState(true);

  async function loadData() {
    const supabase = createClient();
    const [{ data: rep }, { data: rat }] = await Promise.all([
      supabase
        .from('reports')
        .select('*')
        .order('created_at', { ascending: false }),
      supabase.from('ratings').select('skor'),
    ]);

    setReports(rep ?? []);
    if (rat && rat.length > 0) {
      const total = rat.reduce((sum, r) => sum + r.skor, 0);
      setAvgRating((total / rat.length).toFixed(1));
    }
    setLoading(false);
  }

  useEffect(() => {
    loadData();
  }, []);

  const total = reports.length;
  const selesai = reports.filter((r) => r.status === 'selesai').length;
  const eskalasi = reports.filter((r) => r.status === 'eskalasi');

  function exportCSV() {
    const headers = ['Kode', 'Kategori', 'Judul', 'Status', 'Prioritas', 'Tanggal'];
    const rows = reports.map((r) => [
      r.kode_laporan,
      r.kategori,
      `"${r.judul.replace(/"/g, '""')}"`,
      r.status,
      r.prioritas,
      r.created_at,
    ]);
    const csv = [headers.join(','), ...rows.map((row) => row.join(','))].join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `rekap-laporan-washly.csv`;
    a.click();
    URL.revokeObjectURL(url);
  }

  async function resolveEscalation(reportId: string) {
    const supabase = createClient();
    await supabase
      .from('reports')
      .update({ status: 'selesai', updated_at: new Date().toISOString() })
      .eq('id', reportId);
    await loadData();
  }

  return (
    <>
      <Navbar />
      <main className="flex-1 max-w-6xl w-full mx-auto px-4 sm:px-6 py-8 space-y-6">
        <Card className="bg-gradient-to-r from-sky-100/80 via-white to-blue-50">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <h1 className="text-2xl sm:text-3xl font-extrabold text-sky-950 flex items-center gap-2">
                <ShieldCheck className="w-7 h-7 text-[#3478C6]" />
                Dashboard Admin & Pengawas
              </h1>
              <p className="text-slate-600 mt-1">
                Statistik laporan, penanganan eskalasi, dan ekspor data CSV.
              </p>
            </div>
            <div className="flex flex-wrap gap-2">
              <Button size="sm" onClick={exportCSV}>
                <Download className="w-4 h-4" />
                Unduh CSV
              </Button>
              <Link
                href="/profil"
                className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-white text-slate-700 text-sm font-semibold border border-sky-200 hover:bg-sky-50"
              >
                <User className="w-4 h-4" />
                Profil
              </Link>
            </div>
          </div>
        </Card>

        {/* Statistik */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <Card>
            <div className="flex items-center gap-2 text-xs font-semibold text-slate-500">
              <BarChart3 className="w-4 h-4 text-sky-600" />
              Total Laporan
            </div>
            <p className="text-2xl font-extrabold text-sky-950 mt-2">{total}</p>
          </Card>
          <Card>
            <div className="flex items-center gap-2 text-xs font-semibold text-slate-500">
              <ShieldCheck className="w-4 h-4 text-emerald-600" />
              Selesai
            </div>
            <p className="text-2xl font-extrabold text-sky-950 mt-2">{selesai}</p>
          </Card>
          <Card>
            <div className="flex items-center gap-2 text-xs font-semibold text-slate-500">
              <AlertTriangle className="w-4 h-4 text-purple-600" />
              Eskalasi
            </div>
            <p className="text-2xl font-extrabold text-sky-950 mt-2">
              {eskalasi.length}
            </p>
          </Card>
          <Card>
            <div className="flex items-center gap-2 text-xs font-semibold text-slate-500">
              <Star className="w-4 h-4 text-amber-500" />
              Rata-rata Rating
            </div>
            <p className="text-2xl font-extrabold text-sky-950 mt-2">
              {avgRating} / 5
            </p>
          </Card>
        </div>

        {/* Penanganan Eskalasi */}
        <Card>
          <h2 className="font-bold text-lg text-slate-900 mb-3">
            Laporan Eskalasi
          </h2>
          {loading ? (
            <p className="text-sm text-slate-500">Memuat data...</p>
          ) : eskalasi.length === 0 ? (
            <p className="text-sm text-slate-500">
              Tidak ada laporan yang dieskalasi saat ini.
            </p>
          ) : (
            <div className="space-y-3">
              {eskalasi.map((r) => (
                <div
                  key={r.id}
                  className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-3 rounded-xl border border-purple-200 bg-purple-50/40"
                >
                  <div>
                    <span className="text-xs font-bold text-purple-700">
                      {r.kode_laporan}
                    </span>
                    <p className="font-semibold text-slate-900">{r.judul}</p>
                  </div>
                  <div className="flex items-center gap-2">
                    <StatusBadge status={r.status} />
                    <Button size="sm" onClick={() => resolveEscalation(r.id)}>
                      Tandai Selesai
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </Card>
      </main>
      <Footer />
    </>
  );
}
