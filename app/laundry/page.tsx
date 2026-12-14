'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { Inbox, Clock, CheckCircle2, AlertCircle, User, Send, Upload } from 'lucide-react';
import { compressImage } from '@/lib/utils/image-compress';
import { createClient } from '@/lib/supabase/client';
import { isDemoMode } from '@/lib/demo-auth';
import { Report } from '@/types/database';
import { Navbar } from '@/components/layout/Navbar';
import { Footer } from '@/components/layout/Footer';
import { Card } from '@/components/ui/Card';
import { StatusBadge } from '@/components/ui/StatusBadge';
import { Button } from '@/components/ui/Button';

export default function LaundryDashboardPage() {
  const [reports, setReports] = useState<Report[]>([]);
  const [loading, setLoading] = useState(true);
  const [siswaNama, setSiswaNama] = useState('');
  const [infoJudul, setInfoJudul] = useState('');
  const [infoDeskripsi, setInfoDeskripsi] = useState('');
  const [infoFile, setInfoFile] = useState<File | null>(null);
  const [infoSent, setInfoSent] = useState(false);

  useEffect(() => {
    async function load() {
      if (isDemoMode()) {
        const demo = JSON.parse(
          localStorage.getItem('washly_demo_reports') ?? '[]'
        );
        setReports(demo);
        setLoading(false);
        return;
      }
      const supabase = createClient();
      const { data } = await supabase
        .from('reports')
        .select('*')
        .order('created_at', { ascending: false })
        .limit(20);
      setReports(data ?? []);
      setLoading(false);
    }
    load();
  }, []);

  const countByStatus = (status: string) =>
    reports.filter((r) => r.status === status).length;

  async function handleSendLaundryInfo(e: React.FormEvent) {
    e.preventDefault();
    if (!siswaNama.trim() || !infoJudul.trim()) return;
    const rawUser = localStorage.getItem('washly_demo_user');
    const demoUser = rawUser ? JSON.parse(rawUser) : null;
    const reportId = `demo-rep-${Date.now()}`;
    const newNotice = {
      id: reportId,
      kode_laporan: `INF-2026-${Math.floor(1000 + Math.random() * 9000)}`,
      siswa_id: `siswa-${siswaNama.trim().toLowerCase()}`,
      siswa_nama: siswaNama.trim(),
      vendor_id: 'clinic-clean',
      vendor_nama: demoUser?.nama || 'Clinic Clean',
      order_id: null,
      kategori: 'lainnya' as const,
      judul: infoJudul.trim(),
      deskripsi:
        infoDeskripsi.trim() ||
        'Pakaian terkena noda berat dan membutuhkan treatment khusus.',
      status: 'menunggu_konfirmasi' as const,
      prioritas: 'sedang' as const,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    };

    if (infoFile) {
      const compressed = await compressImage(infoFile);
      const dataUrl = await new Promise<string>((resolve) => {
        const reader = new FileReader();
        reader.onload = () => resolve(String(reader.result ?? ''));
        reader.readAsDataURL(compressed);
      });
      if (dataUrl) {
        localStorage.setItem(
          `washly_demo_attachments_${reportId}`,
          JSON.stringify([
            { id: `att-${Date.now()}`, file_url: dataUrl, tipe: 'foto' },
          ])
        );
      }
    }

    const existing = JSON.parse(
      localStorage.getItem('washly_demo_reports') ?? '[]'
    );
    const updated = [newNotice, ...existing];
    localStorage.setItem('washly_demo_reports', JSON.stringify(updated));
    setReports(updated);
    setSiswaNama('');
    setInfoJudul('');
    setInfoDeskripsi('');
    setInfoFile(null);
    setInfoSent(true);
  }

  return (
    <>
      <Navbar />
      <main className="flex-1 max-w-6xl w-full mx-auto px-4 sm:px-6 py-8 space-y-6">
        <Card className="bg-gradient-to-r from-sky-100/80 via-white to-blue-50">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <h1 className="text-2xl sm:text-3xl font-extrabold text-sky-950">
                Dashboard Pihak Laundry
              </h1>
              <p className="text-slate-600 mt-1">
                Kelola laporan masuk, kirim bukti pendukung, dan perbarui status.
              </p>
            </div>
            <div className="flex flex-wrap gap-2">
              <Link
                href="/laundry/laporan"
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-[#3478C6] text-white text-sm font-semibold hover:bg-sky-700 shadow-sm"
              >
                <Inbox className="w-4 h-4" />
                Semua Laporan
              </Link>
              <Link
                href="/profil"
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-full bg-white text-slate-700 text-sm font-semibold border border-sky-200 hover:bg-sky-50"
              >
                <User className="w-4 h-4" />
                Profil
              </Link>
            </div>
          </div>
        </Card>

        {/* Stats */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <Card>
            <div className="flex items-center gap-2 text-xs font-semibold text-slate-500">
              <AlertCircle className="w-4 h-4 text-sky-600" />
              Baru Masuk
            </div>
            <p className="text-2xl font-extrabold text-sky-950 mt-2">
              {countByStatus('dikirim')}
            </p>
          </Card>
          <Card>
            <div className="flex items-center gap-2 text-xs font-semibold text-slate-500">
              <Clock className="w-4 h-4 text-blue-600" />
              Diproses
            </div>
            <p className="text-2xl font-extrabold text-sky-950 mt-2">
              {countByStatus('diproses') + countByStatus('diterima')}
            </p>
          </Card>
          <Card>
            <div className="flex items-center gap-2 text-xs font-semibold text-slate-500">
              <Clock className="w-4 h-4 text-amber-600" />
              Menunggu Siswa
            </div>
            <p className="text-2xl font-extrabold text-sky-950 mt-2">
              {countByStatus('menunggu_konfirmasi')}
            </p>
          </Card>
          <Card>
            <div className="flex items-center gap-2 text-xs font-semibold text-slate-500">
              <CheckCircle2 className="w-4 h-4 text-emerald-600" />
              Selesai
            </div>
            <p className="text-2xl font-extrabold text-sky-950 mt-2">
              {countByStatus('selesai')}
            </p>
          </Card>
        </div>

        {/* Terbaru */}
        <Card>
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-bold text-lg text-slate-900">Laporan Terbaru</h2>
            <Link
              href="/laundry/laporan"
              className="text-sm font-semibold text-sky-600 hover:underline"
            >
              Lihat Semua →
            </Link>
          </div>

          {loading ? (
            <p className="text-sm text-slate-500">Memuat laporan...</p>
          ) : reports.length === 0 ? (
            <p className="text-sm text-slate-500">Belum ada laporan masuk.</p>
          ) : (
            <div className="space-y-3">
              {reports.slice(0, 5).map((r) => (
                <Link
                  key={r.id}
                  href={`/laundry/laporan/${r.id}`}
                  className="flex items-center justify-between gap-3 p-3 rounded-xl border border-sky-100 hover:bg-sky-50/60 transition-colors"
                >
                  <div>
                    <span className="text-xs font-bold text-sky-700">
                      {r.kode_laporan} •{' '}
                      <span className="capitalize">{r.kategori}</span>
                    </span>
                    <p className="font-semibold text-slate-900">{r.judul}</p>
                  </div>
                  <StatusBadge status={r.status} />
                </Link>
              ))}
            </div>
          )}
        </Card>
      </main>
      <Footer />
    </>
  );
}
