'use client';

import { useEffect, useState } from 'react';
import { useParams } from 'next/navigation';
import Link from 'next/link';
import {
  ArrowLeft,
  Send,
  Upload,
  XCircle,
  CheckCircle2,
  Clock,
} from 'lucide-react';
import { createClient } from '@/lib/supabase/client';
import { isDemoMode } from '@/lib/demo-auth';
import { compressImage } from '@/lib/utils/image-compress';
import { Report, ReportStatus } from '@/types/database';
import { Navbar } from '@/components/layout/Navbar';
import { Footer } from '@/components/layout/Footer';
import { Card } from '@/components/ui/Card';
import { StatusBadge } from '@/components/ui/StatusBadge';
import { Button } from '@/components/ui/Button';

const QUICK_TEMPLATES = [
  'Terdapat noda berat pada pakaian, membutuhkan treatment khusus.',
  'Pakaian membutuhkan pencucian ulang / treatment tambahan (estimasi +1 hari).',
  'Sedang kami cek, estimasi 1×24 jam.',
  'Pakaian sudah ditemukan dan siap diantar hari ini.',
  'Mohon maaf atas keterlambatan, cucian sedang dalam pengiriman.',
];

export default function LaundryDetailLaporanPage() {
  const params = useParams<{ id: string }>();
  const reportId = params.id;

  const [report, setReport] = useState<Report | null>(null);
  const [pesan, setPesan] = useState('');
  const [responses, setResponses] = useState<
    { id: string; pesan: string; created_at: string }[]
  >([]);
  const [sentNotice, setSentNotice] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [studentRating, setStudentRating] = useState<{ skor: number } | null>(null);
  const [file, setFile] = useState<File | null>(null);
  const [rejectReason, setRejectReason] = useState('');
  const [showReject, setShowReject] = useState(false);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  async function loadDetail() {
    if (isDemoMode()) {
      const demo: Report[] = JSON.parse(
        localStorage.getItem('washly_demo_reports') ?? '[]'
      );
      setReport(demo.find((r) => r.id === reportId) ?? null);
      const res = JSON.parse(
        localStorage.getItem(`washly_demo_responses_${reportId}`) ?? '[]'
      );
      setResponses(res);
      const rat = localStorage.getItem(`washly_demo_rating_${reportId}`);
      setStudentRating(rat ? JSON.parse(rat) : null);
      setLoading(false);
      return;
    }
    const supabase = createClient();
    const { data } = await supabase
      .from('reports')
      .select('*')
      .eq('id', reportId)
      .single();
    setReport(data ?? null);
    setLoading(false);
  }

  useEffect(() => {
    loadDetail();
  }, [reportId]);

  async function updateStatus(nextStatus: ReportStatus, catatan: string) {
    if (!report) return;
    setSubmitting(true);

    if (isDemoMode()) {
      const demo: Report[] = JSON.parse(
        localStorage.getItem('washly_demo_reports') ?? '[]'
      );
      const updated = demo.map((r) =>
        r.id === report.id
          ? { ...r, status: nextStatus, updated_at: new Date().toISOString() }
          : r
      );
      localStorage.setItem('washly_demo_reports', JSON.stringify(updated));
      setSubmitting(false);
      setShowReject(false);
      await loadDetail();
      return;
    }

    const supabase = createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();
    if (!user) return;

    await supabase
      .from('reports')
      .update({ status: nextStatus, updated_at: new Date().toISOString() })
      .eq('id', report.id);

    await supabase.from('status_logs').insert({
      report_id: report.id,
      status_lama: report.status,
      status_baru: nextStatus,
      diubah_oleh: user.id,
      catatan,
    });

    setSubmitting(false);
    setShowReject(false);
    await loadDetail();
  }

  async function handleSendResponse(e: React.FormEvent) {
    e.preventDefault();
    if (!pesan.trim() && !file) return;
    setSubmitting(true);

    if (isDemoMode()) {
      if (pesan.trim()) {
        const key = `washly_demo_responses_${reportId}`;
        const existing = JSON.parse(localStorage.getItem(key) ?? '[]');
        if (isEditing && existing.length > 0) {
          const updated = existing.map((item: { id: string; pesan: string }, idx: number) =>
            idx === existing.length - 1
              ? { ...item, pesan: `[Laundry] ${pesan.trim()}` }
              : item
          );
          localStorage.setItem(key, JSON.stringify(updated));
        } else {
          localStorage.setItem(
            key,
            JSON.stringify([
              ...existing,
              {
                id: `demo-res-${Date.now()}`,
                pesan: `[Laundry] ${pesan.trim()}`,
                tipe: 'balasan',
                created_at: new Date().toISOString(),
              },
            ])
          );
        }
      }
      setPesan('');
      setFile(null);
      setIsEditing(false);
      setSubmitting(false);
      setSentNotice(true);
      await loadDetail();
      return;
    }

    const supabase = createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();
    if (!user) return;

    if (pesan.trim()) {
      await supabase.from('report_responses').insert({
        report_id: reportId,
        penulis_id: user.id,
        pesan: pesan.trim(),
        tipe: file ? 'data_pendukung' : 'balasan',
      });
    }

    if (file) {
      const compressed = await compressImage(file);
      const filePath = `laundry/${reportId}/${Date.now()}-${compressed.name}`;
      const { error: uploadErr } = await supabase.storage
        .from('bukti-laporan')
        .upload(filePath, compressed);

      if (!uploadErr) {
        const { data: pub } = supabase.storage
          .from('bukti-laporan')
          .getPublicUrl(filePath);
        await supabase.from('report_attachments').insert({
          report_id: reportId,
          uploader_id: user.id,
          file_url: pub.publicUrl,
          tipe: 'foto',
        });
      }
    }

    setPesan('');
    setFile(null);
    setSubmitting(false);
    await loadDetail();
  }

  return (
    <>
      <Navbar />
      <main className="flex-1 max-w-4xl w-full mx-auto px-4 sm:px-6 py-8 space-y-6">
        <Link
          href="/laundry/laporan"
          className="inline-flex items-center gap-1.5 text-sm font-semibold text-sky-700 hover:underline"
        >
          <ArrowLeft className="w-4 h-4" />
          Kembali ke Laporan Masuk
        </Link>

        {loading ? (
          <Card>
            <p className="text-sm text-slate-500">Memuat detail laporan...</p>
          </Card>
        ) : !report ? (
          <Card>
            <p className="text-sm text-rose-600">Laporan tidak ditemukan.</p>
          </Card>
        ) : (
          <>
            <Card>
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <span className="text-xs font-bold text-sky-700">
                    {report.kode_laporan} •{' '}
                    <span className="capitalize">{report.kategori}</span>
                    {(report as { vendor_nama?: string }).vendor_nama &&
                      ` • ${(report as { vendor_nama?: string }).vendor_nama}`}
                  </span>
                  <h1 className="text-xl sm:text-2xl font-extrabold text-sky-950 mt-1">
                    {report.judul}
                  </h1>
                  {(report as { siswa_nama?: string }).siswa_nama && (
                    <p className="text-xs font-semibold text-slate-500 mt-1">
                      Pengirim: {(report as { siswa_nama?: string }).siswa_nama}
                      {(report as { siswa_kelas?: string }).siswa_kelas
                        ? ` (${(report as { siswa_kelas?: string }).siswa_kelas})`
                        : ''}
                    </p>
                  )}
                </div>
                <StatusBadge status={report.status} />
              </div>
              <p className="mt-4 text-slate-700 whitespace-pre-line">
                {report.deskripsi}
              </p>

              {studentRating && (
                <div className="mt-4 p-3 rounded-xl bg-amber-50 border border-amber-200 text-sm font-semibold text-amber-900">
                  Penilaian dari Siswa: {studentRating.skor} / 5 ⭐
                </div>
              )}

              {/* Status Actions */}
              <div className="mt-6 pt-5 border-t border-sky-100 flex flex-wrap gap-2">
                {report.status === 'dikirim' && (
                  <Button
                    size="sm"
                    disabled={submitting}
                    onClick={() => updateStatus('diterima', 'Laporan diterima pihak laundry')}
                  >
                    <CheckCircle2 className="w-4 h-4" />
                    Terima Laporan
                  </Button>
                )}
                {(report.status === 'dikirim' || report.status === 'diterima') && (
                  <Button
                    size="sm"
                    variant="secondary"
                    disabled={submitting}
                    onClick={() => updateStatus('diproses', 'Sedang ditindaklanjuti laundry')}
                  >
                    <Clock className="w-4 h-4" />
                    Tandai Diproses
                  </Button>
                )}
                {report.status !== 'selesai' &&
                  report.status !== 'ditolak' &&
                  report.status !== 'menunggu_konfirmasi' && (
                    <Button
                      size="sm"
                      disabled={submitting}
                      onClick={() =>
                        updateStatus(
                          'menunggu_konfirmasi',
                          'Solusi dikirim, menunggu konfirmasi siswa'
                        )
                      }
                    >
                      Minta Konfirmasi Siswa
                    </Button>
                  )}
                {report.status !== 'selesai' && report.status !== 'ditolak' && (
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => setShowReject(!showReject)}
                  >
                    <XCircle className="w-4 h-4 text-rose-600" />
                    Tolak
                  </Button>
                )}
              </div>

              {showReject && (
                <div className="mt-4 p-4 rounded-2xl bg-rose-50 border border-rose-200 space-y-3">
                  <label className="block text-sm font-semibold text-rose-900">
                    Alasan Penolakan (Wajib diisi)
                  </label>
                  <input
                    type="text"
                    value={rejectReason}
                    onChange={(e) => setRejectReason(e.target.value)}
                    placeholder="Contoh: Nota tidak sesuai dengan tanggal layanan"
                    className="w-full px-4 py-2 rounded-xl border border-rose-200 bg-white text-sm"
                  />
                  <Button
                    size="sm"
                    disabled={!rejectReason.trim() || submitting}
                    onClick={() => updateStatus('ditolak', rejectReason.trim())}
                  >
                    Konfirmasi Tolak
                  </Button>
                </div>
              )}
            </Card>

            {/* Form Respon & Template */}
            <Card>
              <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
                <h2 className="font-bold text-slate-900">
                  {report.kode_laporan.startsWith('INF-')
                    ? 'Update Info Noda / Treatment ke Siswa'
                    : 'Respon Keluhan Pakaian Siswa'}
                </h2>
                <span
                  className={`px-2.5 py-1 rounded-full text-xs font-bold ${
                    report.kode_laporan.startsWith('INF-')
                      ? 'bg-amber-100 text-amber-800'
                      : 'bg-sky-100 text-sky-800'
                  }`}
                >
                  {report.kode_laporan.startsWith('INF-')
                    ? 'Info Noda / Treatment'
                    : 'Keluhan Pakaian Siswa'}
                </span>
              </div>

              <div className="flex flex-wrap gap-2 mb-4">
                {QUICK_TEMPLATES.map((tpl, i) => (
                  <button
                    key={i}
                    type="button"
                    onClick={() => setPesan(tpl)}
                    className="text-xs px-3 py-1.5 rounded-full bg-sky-50 text-sky-700 border border-sky-200 hover:bg-sky-100 cursor-pointer"
                  >
                    {tpl}
                  </button>
                ))}
              </div>

              {sentNotice && (
                <div className="mb-3 p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-700 text-sm font-medium">
                  Respon berhasil dikirim!
                </div>
              )}

              {responses.length > 0 && !isEditing ? (
                <div className="mb-2 space-y-3">
                  <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-100 text-emerald-800 text-xs font-bold">
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    Respon Selesai
                  </div>
                  {responses.map((res) => (
                    <div
                      key={res.id}
                      className="p-3 rounded-xl bg-sky-50/70 border border-sky-100 text-sm text-slate-800"
                    >
                      {res.pesan}
                    </div>
                  ))}
                  <Button
                    type="button"
                    size="sm"
                    variant="outline"
                    onClick={() => {
                      const last = responses[responses.length - 1];
                      setPesan(last.pesan.replace(/^\[Laundry\]\s*/, ''));
                      setIsEditing(true);
                      setSentNotice(false);
                    }}
                  >
                    Edit Jawaban
                  </Button>
                </div>
              ) : (
                <form onSubmit={handleSendResponse} className="space-y-3">
                  <textarea
                    rows={3}
                    value={pesan}
                    onChange={(e) => setPesan(e.target.value)}
                    placeholder="Tulis balasan atau keterangan untuk siswa..."
                    className="w-full px-4 py-2.5 rounded-xl border border-sky-200 bg-white text-slate-800 placeholder:text-slate-400 text-sm focus:outline-none focus:ring-2 focus:ring-sky-400"
                  />

                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <label className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-sky-50 text-sky-700 text-xs font-semibold border border-sky-200 cursor-pointer hover:bg-sky-100">
                      <Upload className="w-4 h-4" />
                      {file ? file.name : 'Lampirkan Foto / Nota'}
                      <input
                        type="file"
                        accept="image/*"
                        onChange={(e) => setFile(e.target.files?.[0] ?? null)}
                        className="hidden"
                      />
                    </label>

                    <div className="flex items-center gap-2">
                      {isEditing && (
                        <Button
                          type="button"
                          size="sm"
                          variant="ghost"
                          onClick={() => {
                            setIsEditing(false);
                            setPesan('');
                          }}
                        >
                          Batal
                        </Button>
                      )}
                      <Button type="submit" disabled={submitting} size="sm">
                        <Send className="w-4 h-4" />
                        {submitting
                          ? 'Menyimpan...'
                          : isEditing
                            ? 'Simpan Perubahan'
                            : 'Kirim Respon'}
                      </Button>
                    </div>
                  </div>
                </form>
              )}
            </Card>
          </>
        )}
      </main>
      <Footer />
    </>
  );
}
