'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import {
  FilePlus2,
  Upload,
  X,
  AlertCircle,
  CheckCircle2,
} from 'lucide-react';
import { createClient } from '@/lib/supabase/client';
import { isDemoMode } from '@/lib/demo-auth';
import { compressImage } from '@/lib/utils/image-compress';
import { LaundryVendor, ReportCategory } from '@/types/database';
import { Navbar } from '@/components/layout/Navbar';
import { Footer } from '@/components/layout/Footer';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';

const KATEGORI_OPTIONS: { value: ReportCategory; label: string }[] = [
  { value: 'telat', label: 'Telat Diantar' },
  { value: 'hilang', label: 'Pakaian Hilang' },
  { value: 'rusak', label: 'Pakaian Rusak' },
  { value: 'tertukar', label: 'Tertukar' },
  { value: 'lainnya', label: 'Lainnya' },
];

export default function BuatLaporanPage() {
  const router = useRouter();
  const [vendors, setVendors] = useState<LaundryVendor[]>([]);
  const [vendorId, setVendorId] = useState('');
  const [kategori, setKategori] = useState<ReportCategory>('telat');
  const [judul, setJudul] = useState('');
  const [deskripsi, setDeskripsi] = useState('');
  const [files, setFiles] = useState<File[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [successCode, setSuccessCode] = useState<string | null>(null);

  useEffect(() => {
    async function loadVendors() {
      const supabase = createClient();
      const { data } = await supabase
        .from('laundry_vendors')
        .select('*')
        .order('nama_laundry');
      if (data && data.length > 0) {
        setVendors(data);
        setVendorId(data[0].id);
      } else {
        const fallbackVendors: LaundryVendor[] = [
          {
            id: 'clinic-clean',
            nama_laundry: 'Clinic Clean',
            kontak: null,
            pemilik_id: null,
            created_at: new Date().toISOString(),
          },
          {
            id: 'washly',
            nama_laundry: 'Washly',
            kontak: null,
            pemilik_id: null,
            created_at: new Date().toISOString(),
          },
        ];
        setVendors(fallbackVendors);
        setVendorId(fallbackVendors[0].id);
      }
    }
    loadVendors();
  }, []);

  function handleFileChange(e: React.ChangeEvent<HTMLInputElement>) {
    const selected = Array.from(e.target.files ?? []);
    if (files.length + selected.length > 5) {
      setError('Maksimal 5 foto/bukti yang dapat diunggah.');
      return;
    }
    setError(null);
    setFiles((prev) => [...prev, ...selected]);
  }

  function removeFile(index: number) {
    setFiles((prev) => prev.filter((_, i) => i !== index));
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!vendorId) {
      setError('Pilih pihak laundry terlebih dahulu.');
      return;
    }
    setLoading(true);
    setError(null);

    const randomNum = Math.floor(1000 + Math.random() * 9000);
    const kodeLaporan = `WSH-2026-${randomNum}`;

    if (isDemoMode()) {
      const rawUser = localStorage.getItem('washly_demo_user');
      const demoUser = rawUser ? JSON.parse(rawUser) : null;
      const selectedVendor = vendors.find((v) => v.id === vendorId);

      const demoReport = {
        id: `demo-rep-${Date.now()}`,
        kode_laporan: kodeLaporan,
        siswa_id: demoUser?.id ?? 'demo-user-1',
        siswa_nama: demoUser?.nama ?? 'Siswa',
        siswa_email: demoUser?.email ?? '',
        siswa_kelas: demoUser?.kelas_asrama ?? '-',
        vendor_id: vendorId,
        vendor_nama: selectedVendor?.nama_laundry ?? vendorId,
        order_id: null,
        kategori,
        judul: judul.trim(),
        deskripsi: deskripsi.trim(),
        status: 'dikirim',
        prioritas: kategori === 'hilang' ? 'tinggi' : 'sedang',
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
      };
      const existing = JSON.parse(
        localStorage.getItem('washly_demo_reports') ?? '[]'
      );
      localStorage.setItem(
        'washly_demo_reports',
        JSON.stringify([demoReport, ...existing])
      );
      setSuccessCode(kodeLaporan);
      setLoading(false);
      setTimeout(() => {
        window.location.href = '/siswa/laporan';
      }, 900);
      return;
    }

    const supabase = createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      router.push('/login');
      return;
    }

    const { data: report, error: insertError } = await supabase
      .from('reports')
      .insert({
        kode_laporan: kodeLaporan,
        siswa_id: user.id,
        vendor_id: vendorId,
        kategori,
        judul: judul.trim(),
        deskripsi: deskripsi.trim(),
        status: 'dikirim',
        prioritas: kategori === 'hilang' ? 'tinggi' : 'sedang',
      })
      .select()
      .single();

    if (insertError || !report) {
      setError('Gagal mengirim laporan. Pastikan semua data sudah benar.');
      setLoading(false);
      return;
    }

    await supabase.from('status_logs').insert({
      report_id: report.id,
      status_lama: null,
      status_baru: 'dikirim',
      diubah_oleh: user.id,
      catatan: 'Laporan dibuat oleh siswa',
    });

    for (const file of files) {
      const compressed = await compressImage(file);
      const filePath = `${user.id}/${report.id}/${Date.now()}-${compressed.name}`;
      const { error: uploadError } = await supabase.storage
        .from('bukti-laporan')
        .upload(filePath, compressed);

      if (!uploadError) {
        const { data: publicData } = supabase.storage
          .from('bukti-laporan')
          .getPublicUrl(filePath);

        await supabase.from('report_attachments').insert({
          report_id: report.id,
          uploader_id: user.id,
          file_url: publicData.publicUrl,
          tipe: 'foto',
        });
      }
    }

    setSuccessCode(kodeLaporan);
    setLoading(false);
    setTimeout(() => {
      router.push(`/siswa/laporan/${report.id}`);
    }, 1200);
  }

  return (
    <>
      <Navbar />
      <main className="flex-1 max-w-2xl w-full mx-auto px-4 sm:px-6 py-8">
        <Card>
          <div className="flex items-center gap-3 mb-6">
            <div className="w-11 h-11 rounded-2xl bg-sky-100 text-sky-600 flex items-center justify-center">
              <FilePlus2 className="w-6 h-6" />
            </div>
            <div>
              <h1 className="text-xl sm:text-2xl font-extrabold text-sky-950">
                Buat Laporan Baru
              </h1>
              <p className="text-sm text-slate-600">
                Isi form singkat ini dalam waktu kurang dari 2 menit.
              </p>
            </div>
          </div>

          {error && (
            <div className="mb-4 p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-sm flex items-center gap-2">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          {successCode && (
            <div className="mb-4 p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-700 text-sm flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 shrink-0" />
              <span>
                Laporan <strong>{successCode}</strong> berhasil dikirim! Mengalihkan...
              </span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-sm font-semibold text-slate-700 mb-1.5">
                Pihak Laundry
              </label>
              <div className="grid grid-cols-2 gap-2.5">
                {vendors.map((v) => (
                  <button
                    key={v.id}
                    type="button"
                    onClick={() => setVendorId(v.id)}
                    className={`py-3 px-4 rounded-xl text-sm font-semibold border transition-all cursor-pointer ${
                      vendorId === v.id
                        ? 'bg-[#3478C6] text-white border-[#3478C6] shadow-xs'
                        : 'bg-white text-slate-700 border-sky-200 hover:bg-sky-50'
                    }`}
                  >
                    {v.nama_laundry}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label className="block text-sm font-semibold text-slate-700 mb-1.5">
                Kategori Masalah
              </label>
              <div className="flex flex-wrap gap-2">
                {KATEGORI_OPTIONS.map((opt) => (
                  <button
                    key={opt.value}
                    type="button"
                    onClick={() => setKategori(opt.value)}
                    className={`px-3.5 py-2 rounded-full text-xs sm:text-sm font-semibold border transition-all cursor-pointer ${
                      kategori === opt.value
                        ? 'bg-[#3478C6] text-white border-[#3478C6]'
                        : 'bg-white text-slate-700 border-sky-200 hover:bg-sky-50'
                    }`}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label className="block text-sm font-semibold text-slate-700 mb-1">
                Judul Singkat
              </label>
              <input
                type="text"
                required
                value={judul}
                onChange={(e) => setJudul(e.target.value)}
                placeholder="Contoh: Seragam batik belum diantar sejak Senin"
                className="w-full px-4 py-2.5 rounded-xl border border-sky-200 bg-white text-slate-800 focus:outline-none focus:ring-2 focus:ring-sky-400"
              />
            </div>

            <div>
              <label className="block text-sm font-semibold text-slate-700 mb-1">
                Deskripsi Masalah
              </label>
              <textarea
                required
                rows={4}
                value={deskripsi}
                onChange={(e) => setDeskripsi(e.target.value)}
                placeholder="Jelaskan detail pakaian, tanggal masuk laundry, atau ciri-ciri khusus..."
                className="w-full px-4 py-2.5 rounded-xl border border-sky-200 bg-white text-slate-800 focus:outline-none focus:ring-2 focus:ring-sky-400"
              />
            </div>

            <div>
              <label className="block text-sm font-semibold text-slate-700 mb-1.5">
                Foto / Bukti Pendukung (Maks. 5 file)
              </label>
              <label className="flex flex-col items-center justify-center gap-2 p-5 rounded-2xl border-2 border-dashed border-sky-200 bg-sky-50/50 hover:bg-sky-50 cursor-pointer transition-colors">
                <Upload className="w-6 h-6 text-sky-600" />
                <span className="text-sm font-medium text-sky-800">
                  Klik untuk pilih foto dari galeri / kamera
                </span>
                <input
                  type="file"
                  accept="image/*"
                  multiple
                  onChange={handleFileChange}
                  className="hidden"
                />
              </label>

              {files.length > 0 && (
                <div className="mt-3 flex flex-wrap gap-2">
                  {files.map((file, idx) => (
                    <div
                      key={idx}
                      className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-sky-100 text-sky-800 text-xs font-medium"
                    >
                      <span className="max-w-[140px] truncate">{file.name}</span>
                      <button
                        type="button"
                        onClick={() => removeFile(idx)}
                        className="text-sky-600 hover:text-rose-600 cursor-pointer"
                      >
                        <X className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <Button type="submit" disabled={loading} className="w-full" size="lg">
              {loading ? 'Mengirim Laporan...' : 'Kirim Laporan'}
            </Button>
          </form>
        </Card>
      </main>
      <Footer />
    </>
  );
}
