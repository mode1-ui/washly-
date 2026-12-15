'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { Inbox, Search, Send, Upload } from 'lucide-react';
import { createClient } from '@/lib/supabase/client';
import { isDemoMode } from '@/lib/demo-auth';
import { compressImage } from '@/lib/utils/image-compress';
import { Report, ReportCategory, ReportStatus } from '@/types/database';
import { Navbar } from '@/components/layout/Navbar';
import { Footer } from '@/components/layout/Footer';
import { Card } from '@/components/ui/Card';
import { StatusBadge } from '@/components/ui/StatusBadge';
import { Button } from '@/components/ui/Button';

export default function LaundryLaporanListPage() {
  const [reports, setReports] = useState<Report[]>([]);
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState<ReportStatus | 'semua'>('semua');
  const [kategoriFilter, setKategoriFilter] = useState<ReportCategory | 'semua'>('semua');
  const [siswaNama, setSiswaNama] = useState('');
  const [infoJudul, setInfoJudul] = useState('');
  const [infoDeskripsi, setInfoDeskripsi] = useState('');
  const [infoFile, setInfoFile] = useState<File | null>(null);
  const [infoSent, setInfoSent] = useState(false);

  async function handleSendLaundryInfo(e: React.FormEvent) {
    e.preventDefault();
    if (!siswaNama.trim() || !infoJudul.trim()) return;

    if (!isDemoMode()) {
      const supabase = createClient();
      const target = siswaNama.trim();
      const { data: targetProfile } = await supabase
        .from('profiles')
        .select('id')
        .ilike('nama', `%${target.split('@')[0]}%`)
        .limit(1)
        .maybeSingle();

      const { data: vendor } = await supabase
        .from('laundry_vendors')
        .select('id')
        .limit(1)
        .maybeSingle();

      if (!targetProfile || !vendor) {
        alert('Siswa atau vendor tidak ditemukan di database.');
        return;
      }

      const kode = `INF-2026-${Math.floor(1000 + Math.random() * 9000)}`;
      const { data: inserted, error: repErr } = await supabase
        .from('reports')
        .insert({
          kode_laporan: kode,
          siswa_id: targetProfile.id,
          vendor_id: vendor.id,
          kategori: 'lainnya',
          judul: infoJudul.trim(),
          deskripsi:
            infoDeskripsi.trim() ||
            'Pakaian terkena noda berat dan membutuhkan treatment khusus.',
          status: 'menunggu_konfirmasi',
          prioritas: 'sedang',
        })
        .select()
        .single();

      if (repErr || !inserted) {
        alert(`Gagal mengirim info: ${repErr?.message ?? 'Error'}`);
        return;
      }

      if (infoFile) {
        const compressed = await compressImage(infoFile);
        const filePath = `laundry/${inserted.id}/${Date.now()}-${compressed.name}`;
        const { error: upErr } = await supabase.storage
          .from('bukti-laporan')
          .upload(filePath, compressed);
        if (!upErr) {
          const { data: pub } = supabase.storage
            .from('bukti-laporan')
            .getPublicUrl(filePath);
          const {
            data: { user },
          } = await supabase.auth.getUser();
          if (user) {
            await supabase.from('report_attachments').insert({
              report_id: inserted.id,
              uploader_id: user.id,
              file_url: pub.publicUrl,
              tipe: 'foto',
            });
          }
        }
      }

      setReports((prev) => [inserted, ...prev]);
      setSiswaNama('');
      setInfoJudul('');
      setInfoDeskripsi('');
      setInfoFile(null);
      setInfoSent(true);
      return;
    }

    const rawUser = localStorage.getItem('washly_demo_user');
    const demoUser = rawUser ? JSON.parse(rawUser) : null;
    const reportId = `demo-rep-${Date.now()}`;
    const target = siswaNama.trim();
    const isEmail = target.includes('@');
    const newNotice = {
      id: reportId,
      kode_laporan: `INF-2026-${Math.floor(1000 + Math.random() * 9000)}`,
      siswa_id: `siswa-${target.toLowerCase()}`,
      siswa_nama: isEmail ? target.split('@')[0] : target,
      siswa_email: isEmail ? target.toLowerCase() : '',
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
        .order('created_at', { ascending: false });
      setReports(data ?? []);
      setLoading(false);
    }
    load();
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
        <div>
          <h1 className="text-2xl font-extrabold text-sky-950 flex items-center gap-2">
            <Inbox className="w-6 h-6 text-[#3478C6]" />
            Laporan Masuk Laundry
          </h1>
          <p className="text-sm text-slate-600">
            Pilih laporan untuk membalas, melampirkan bukti, dan mengubah status.
          </p>
        </div>

        {/* Kirim Info Kondisi Pakaian ke Siswa */}
        <Card>
          <h2 className="font-bold text-lg text-slate-900 mb-1">
            Kirim Info Kondisi Pakaian ke Siswa
          </h2>
          <p className="text-xs text-slate-500 mb-4">
            Sampaikan jika pakaian siswa terkena noda berat, butuh treatment khusus, atau ada kendala lain.
          </p>
          {infoSent && (
            <div className="mb-3 p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-700 text-sm font-medium">
              Informasi berhasil dikirim ke siswa!
            </div>
          )}
          <form onSubmit={handleSendLaundryInfo} className="space-y-3">
            <div className="flex flex-wrap gap-2">
              {[
                {
                  judul: 'Noda tinta / noda berat pada pakaian',
                  desc: 'Pakaian terkena noda berat/tinta dan membutuhkan treatment khusus sebelum dicuci.',
                },
                {
                  judul: 'Pakaian membutuhkan treatment khusus',
                  desc: 'Bahan pakaian memerlukan penanganan khusus agar tidak rusak.',
                },
              ].map((preset) => (
                <button
                  key={preset.judul}
                  type="button"
                  onClick={() => {
                    setInfoJudul(preset.judul);
                    setInfoDeskripsi(preset.desc);
                  }}
                  className="text-xs px-3 py-1.5 rounded-full bg-amber-50 text-amber-800 border border-amber-200 hover:bg-amber-100 cursor-pointer"
                >
                  + {preset.judul}
                </button>
              ))}
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <input
                type="text"
                required
                value={siswaNama}
                onChange={(e) => setSiswaNama(e.target.value)}
                placeholder="Email atau Nama Siswa (contoh: 51elma04@smpialazhar51iibs.sch.id)"
                className="px-4 py-2.5 rounded-xl border border-sky-200 bg-white text-sm text-slate-800"
              />
              <input
                type="text"
                required
                value={infoJudul}
                onChange={(e) => setInfoJudul(e.target.value)}
                placeholder="Judul (contoh: Noda berat butuh treatment)"
                className="px-4 py-2.5 rounded-xl border border-sky-200 bg-white text-sm text-slate-800"
              />
            </div>
            <textarea
              rows={2}
              value={infoDeskripsi}
              onChange={(e) => setInfoDeskripsi(e.target.value)}
              placeholder="Keterangan detail untuk siswa (opsional)..."
              className="w-full px-4 py-2.5 rounded-xl border border-sky-200 bg-white text-sm text-slate-800"
            />
            <div className="flex flex-wrap items-center justify-between gap-3">
              <label className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-sky-50 text-sky-700 text-xs font-semibold border border-sky-200 cursor-pointer hover:bg-sky-100">
                <Upload className="w-4 h-4" />
                {infoFile ? infoFile.name : 'Upload Foto Bukti Noda'}
                <input
                  type="file"
                  accept="image/*"
                  onChange={(e) => setInfoFile(e.target.files?.[0] ?? null)}
                  className="hidden"
                />
              </label>

              <Button type="submit" size="sm">
                <Send className="w-4 h-4" />
                Kirim Info ke Siswa
              </Button>
            </div>
          </form>
        </Card>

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
            <p className="text-sm text-slate-500">Memuat laporan...</p>
          </Card>
        ) : filtered.length === 0 ? (
          <Card className="text-center py-12">
            <Search className="w-10 h-10 text-sky-300 mx-auto mb-3" />
            <p className="font-semibold text-slate-700">Tidak ada laporan</p>
          </Card>
        ) : (
          <div className="space-y-3">
            {filtered.map((r) => (
              <Link key={r.id} href={`/laundry/laporan/${r.id}`}>
                <Card className="hover:border-sky-300 transition-all cursor-pointer mb-3">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                    <div>
                      <div className="flex flex-wrap items-center gap-2 text-xs font-bold text-sky-700">
                        <span
                          className={`px-2 py-0.5 rounded-full text-[11px] font-bold ${
                            r.kode_laporan.startsWith('INF-')
                              ? 'bg-amber-100 text-amber-800'
                              : 'bg-sky-100 text-sky-800'
                          }`}
                        >
                          {r.kode_laporan.startsWith('INF-')
                            ? 'Info dari Laundry'
                            : 'Laporan dari Siswa'}
                        </span>
                        <span>
                          {r.kode_laporan} •{' '}
                          <span className="capitalize">{r.kategori}</span>
                          {(r as { vendor_nama?: string }).vendor_nama &&
                            ` • ${(r as { vendor_nama?: string }).vendor_nama}`}
                        </span>
                      </div>
                      <h2 className="font-bold text-slate-900 mt-1">{r.judul}</h2>
                      {(r as { siswa_nama?: string }).siswa_nama && (
                        <p className="text-xs font-medium text-slate-500 mt-0.5">
                          Pengirim: {(r as { siswa_nama?: string }).siswa_nama}
                          {(r as { siswa_kelas?: string }).siswa_kelas
                            ? ` (${(r as { siswa_kelas?: string }).siswa_kelas})`
                            : ''}
                        </p>
                      )}
                      <p className="text-sm text-slate-600 line-clamp-1 mt-0.5">
                        {r.deskripsi}
                      </p>
                    </div>
                    <StatusBadge status={r.status} />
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
