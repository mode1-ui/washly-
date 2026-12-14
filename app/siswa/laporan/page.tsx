'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { ClipboardList, FilePlus2, Search } from 'lucide-react';
import { createClient } from '@/lib/supabase/client';
import { isDemoMode } from '@/lib/demo-auth';
import { Report, ReportCategory, ReportStatus } from '@/types/database';
import { Navbar } from '@/components/layout/Navbar';
import { Footer } from '@/components/layout/Footer';
import { Card } from '@/components/ui/Card';
import { StatusBadge } from '@/components/ui/StatusBadge';

export default function LaporanSayaPage() {
  const [reports, setReports] = useState<Report[]>([]);
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState<ReportStatus | 'semua'>('semua');
  const [kategoriFilter, setKategoriFilter] = useState<ReportCategory | 'semua'>('semua');

  useEffect(() => {
    async function loadReports() {
      if (isDemoMode()) {
        const rawUser = localStorage.getItem('washly_demo_user');
        const demoUser = rawUser ? JSON.parse(rawUser) : null;
        const demo = JSON.parse(
          localStorage.getItem('washly_demo_reports') ?? '[]'
        );
        const ownReports = demoUser
          ? demo.filter(
              (r: {
                siswa_id?: string;
                siswa_nama?: string;
                siswa_email?: string;
              }) =>
                (Boolean(r.siswa_nama) &&
                  r.siswa_nama?.toLowerCase() === demoUser.nama?.toLowerCase()) ||
                (Boolean(r.siswa_email) &&
                  r.siswa_email?.toLowerCase() === demoUser.email?.toLowerCase())
            )
          : [];
        setReports(ownReports);
        setLoading(false);
        return;
      }

      const supabase = createClient();
      const {
        data: { user },
      } = await supabase.auth.getUser();

      if (!user) {
        setLoading(false);
        return;
      }

      const { data } = await supabase
        .from('reports')
        .select('*')
        .eq('siswa_id', user.id)
        .order('created_at', { ascending: false });

      setReports(data ?? []);
      setLoading(false);
    }
    loadReports();
  }, []);

  const filtered = reports.filter((r) => {
    const matchStatus = statusFilter === 'semua' || r.status === statusFilter;
    const matchKategori = kategoriFilter === 'semua' || r.kategori === kategoriFilter;
    return matchStatus && matchKategori;
  });

  return (
    <>
      <Navbar />
      <main className="flex-1 max-w-5xl w-full mx-auto px-4 sm:px-6 py-8 space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-extrabold text-sky-950 flex items-center gap-2">
              <ClipboardList className="w-6 h-6 text-[#3478C6]" />
              Laporan Saya
            </h1>
            <p className="text-sm text-slate-600">
              Pantau semua laporan laundry yang pernah Anda kirim.
            </p>
          </div>
          <Link
            href="/siswa/buat-laporan"
            className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-full bg-[#3478C6] text-white text-sm font-semibold hover:bg-sky-700 shadow-sm"
          >
            <FilePlus2 className="w-4 h-4" />
            + Buat Laporan
          </Link>
        </div>

        {/* Filters */}
        <Card className="p-4 flex flex-col sm:flex-row gap-3">
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value as ReportStatus | 'semua')}
            className="px-4 py-2 rounded-xl border border-sky-200 bg-white text-sm font-medium text-slate-700"
          >
            <option value="semua">Semua Status</option>
            <option value="dikirim">Dikirim</option>
            <option value="diterima">Diterima</option>
            <option value="diproses">Diproses</option>
            <option value="menunggu_konfirmasi">Menunggu Konfirmasi</option>
            <option value="selesai">Selesai</option>
            <option value="ditolak">Ditolak</option>
          </select>

          <select
            value={kategoriFilter}
            onChange={(e) => setKategoriFilter(e.target.value as ReportCategory | 'semua')}
            className="px-4 py-2 rounded-xl border border-sky-200 bg-white text-sm font-medium text-slate-700"
          >
            <option value="semua">Semua Kategori</option>
            <option value="telat">Telat Diantar</option>
            <option value="hilang">Pakaian Hilang</option>
            <option value="rusak">Pakaian Rusak</option>
            <option value="tertukar">Tertukar</option>
            <option value="lainnya">Lainnya</option>
          </select>
        </Card>

        {loading ? (
          <Card>
            <p className="text-sm text-slate-500">Memuat daftar laporan...</p>
          </Card>
        ) : filtered.length === 0 ? (
          <Card className="text-center py-12">
            <Search className="w-10 h-10 text-sky-300 mx-auto mb-3" />
            <p className="font-semibold text-slate-700">Belum ada laporan</p>
            <p className="text-sm text-slate-500 mt-1">
              Buat laporan baru jika ada masalah dengan cucian Anda.
            </p>
          </Card>
        ) : (
          <div className="space-y-3">
            {filtered.map((report) => (
              <Link key={report.id} href={`/siswa/laporan/${report.id}`}>
                <Card className="hover:border-sky-300 transition-all cursor-pointer mb-3">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                    <div>
                      <div className="flex flex-wrap items-center gap-2 text-xs font-semibold text-sky-700">
                        <span
                          className={`px-2 py-0.5 rounded-full text-[11px] font-bold ${
                            report.kode_laporan.startsWith('INF-')
                              ? 'bg-amber-100 text-amber-800'
                              : 'bg-sky-100 text-sky-800'
                          }`}
                        >
                          {report.kode_laporan.startsWith('INF-')
                            ? 'Dari Pihak Laundry'
                            : 'Laporan Saya'}
                        </span>
                        <span>{report.kode_laporan}</span>
                        <span>•</span>
                        <span className="capitalize">{report.kategori}</span>
                        {(report as { vendor_nama?: string }).vendor_nama && (
                          <>
                            <span>•</span>
                            <span>{(report as { vendor_nama?: string }).vendor_nama}</span>
                          </>
                        )}
                      </div>
                      <h2 className="font-bold text-slate-900 mt-1">
                        {report.judul}
                      </h2>
                      <p className="text-sm text-slate-600 line-clamp-1 mt-0.5">
                        {report.deskripsi}
                      </p>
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
