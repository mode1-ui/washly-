'use client';

import { useEffect, useState } from 'react';
import { useParams } from 'next/navigation';
import Link from 'next/link';
import {
  ArrowLeft,
  Clock,
  MessageSquare,
  Send,
  CheckCircle2,
  XCircle,
  Star,
} from 'lucide-react';
import { createClient } from '@/lib/supabase/client';
import { isDemoMode } from '@/lib/demo-auth';
import { Report } from '@/types/database';
import { Navbar } from '@/components/layout/Navbar';
import { Footer } from '@/components/layout/Footer';
import { Card } from '@/components/ui/Card';
import { StatusBadge } from '@/components/ui/StatusBadge';
import { Button } from '@/components/ui/Button';

interface Attachment {
  id: string;
  file_url: string;
  tipe: string;
}

interface ResponseItem {
  id: string;
  pesan: string;
  tipe: string;
  created_at: string;
}

interface StatusLog {
  id: string;
  status_baru: string;
  catatan: string | null;
  created_at: string;
}

export default function DetailLaporanSiswaPage() {
  const params = useParams<{ id: string }>();
  const reportId = params.id;

  const [report, setReport] = useState<Report | null>(null);
  const [attachments, setAttachments] = useState<Attachment[]>([]);
  const [responses, setResponses] = useState<ResponseItem[]>([]);
  const [logs, setLogs] = useState<StatusLog[]>([]);
  const [pesan, setPesan] = useState('');
  const [loading, setLoading] = useState(true);
  const [sending, setSending] = useState(false);
  const [ratingSkor, setRatingSkor] = useState(5);
  const [ratingKomentar, setRatingKomentar] = useState('');
  const [existingRating, setExistingRating] = useState<{
    skor: number;
    komentar: string | null;
  } | null>(null);

  async function loadDetail() {
    if (isDemoMode()) {
      const demo: Report[] = JSON.parse(
        localStorage.getItem('washly_demo_reports') ?? '[]'
      );
      setReport(demo.find((r) => r.id === reportId) ?? null);
      const att = JSON.parse(
        localStorage.getItem(`washly_demo_attachments_${reportId}`) ?? '[]'
      );
      setAttachments(att);
      const res = JSON.parse(
        localStorage.getItem(`washly_demo_responses_${reportId}`) ?? '[]'
      );
      setResponses(res);
      const rat = localStorage.getItem(`washly_demo_rating_${reportId}`);
      setExistingRating(rat ? JSON.parse(rat) : null);
      setLoading(false);
      return;
    }

    const supabase = createClient();
    const [{ data: rep }, { data: att }, { data: res }, { data: log }, { data: rat }] =
      await Promise.all([
        supabase.from('reports').select('*').eq('id', reportId).single(),
        supabase
          .from('report_attachments')
          .select('*')
          .eq('report_id', reportId),
        supabase
          .from('report_responses')
          .select('*')
          .eq('report_id', reportId)
          .order('created_at', { ascending: true }),
        supabase
          .from('status_logs')
          .select('*')
          .eq('report_id', reportId)
          .order('created_at', { ascending: true }),
        supabase.from('ratings').select('*').eq('report_id', reportId).maybeSingle(),
      ]);

    setReport(rep ?? null);
    setAttachments(att ?? []);
    setResponses(res ?? []);
    setLogs(log ?? []);
    setExistingRating(rat ?? null);
    setLoading(false);
  }

  useEffect(() => {
    loadDetail();
  }, [reportId]);

  async function handleSendReply(e: React.FormEvent) {
    e.preventDefault();
    if (!pesan.trim()) return;
    setSending(true);

    if (isDemoMode()) {
      const key = `washly_demo_responses_${reportId}`;
      const existing = JSON.parse(localStorage.getItem(key) ?? '[]');
      localStorage.setItem(
        key,
        JSON.stringify([
          ...existing,
          {
            id: `demo-res-${Date.now()}`,
            pesan: `[Siswa] ${pesan.trim()}`,
            tipe: 'balasan',
            created_at: new Date().toISOString(),
          },
        ])
      );
      setPesan('');
      setSending(false);
      await loadDetail();
      return;
    }

    const supabase = createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (user) {
      await supabase.from('report_responses').insert({
        report_id: reportId,
        penulis_id: user.id,
        pesan: pesan.trim(),
        tipe: 'balasan',
      });
      setPesan('');
      await loadDetail();
    }
    setSending(false);
  }

  async function handleConfirm(selesai: boolean) {
    if (!report) return;
    const nextStatus = selesai ? 'selesai' : 'diproses';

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
      catatan: selesai
        ? 'Siswa mengonfirmasi masalah selesai'
        : 'Siswa menandai masalah belum beres',
    });

    await loadDetail();
  }

  async function handleSubmitRating(e: React.FormEvent) {
    e.preventDefault();
    if (!report) return;

    if (isDemoMode()) {
      const ratingData = {
        skor: ratingSkor,
        komentar: ratingKomentar.trim() || null,
      };
      localStorage.setItem(
        `washly_demo_rating_${report.id}`,
        JSON.stringify(ratingData)
      );
      setExistingRating(ratingData);
      return;
    }

    const supabase = createClient();
    await supabase.from('ratings').insert({
      report_id: report.id,
      skor: ratingSkor,
      komentar: ratingKomentar.trim() || null,
    });
    await loadDetail();
  }

  return (
    <>
      <Navbar />
      <main className="flex-1 max-w-4xl w-full mx-auto px-4 sm:px-6 py-8 space-y-6">
        <Link
          href="/siswa/laporan"
          className="inline-flex items-center gap-1.5 text-sm font-semibold text-sky-700 hover:underline"
        >
          <ArrowLeft className="w-4 h-4" />
          Kembali ke Laporan Saya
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
                  </span>
                  <h1 className="text-xl sm:text-2xl font-extrabold text-sky-950 mt-1">
                    {report.judul}
                  </h1>
                </div>
                <StatusBadge status={report.status} />
              </div>

              <p className="mt-4 text-slate-700 leading-relaxed whitespace-pre-line">
                {report.deskripsi}
              </p>

              {attachments.length > 0 && (
                <div className="mt-5">
                  <h3 className="text-sm font-bold text-slate-800 mb-2">
                    Lampiran Foto
                  </h3>
                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                    {attachments.map((att) => (
                      <a
                        key={att.id}
                        href={att.file_url}
                        target="_blank"
                        rel="noreferrer"
                        className="block rounded-xl overflow-hidden border border-sky-100 bg-sky-50"
                      >
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                          src={att.file_url}
                          alt="Bukti laporan"
                          className="w-full h-32 object-cover"
                        />
                      </a>
                    ))}
                  </div>
                </div>
              )}

              {report.status === 'selesai' && (
                <div className="mt-6 p-4 rounded-2xl bg-emerald-50 border border-emerald-200 text-emerald-800 font-extrabold text-lg flex items-center gap-2">
                  <CheckCircle2 className="w-6 h-6 text-emerald-600" />
                  SELESAI!
                </div>
              )}
              {!report.kode_laporan.startsWith('INF-') &&
                (report.status !== 'dikirim' || responses.length > 0) && (
                <div className="mt-6 p-4 rounded-2xl bg-sky-50 border border-sky-200">
                  <h3 className="font-bold text-sky-950 flex items-center gap-2 mb-2">
                    <Star className="w-5 h-5 text-amber-500 fill-amber-400" />
                    Penilaian Layanan
                  </h3>
                  {existingRating ? (
                    <div className="text-sm text-slate-700 space-y-1">
                      <p className="font-extrabold text-emerald-700 text-base">
                        TERIMAKASIH!
                      </p>
                      <p className="font-semibold">
                        Rating Anda: {existingRating.skor} / 5 ⭐
                      </p>
                      {existingRating.komentar && (
                        <p className="mt-1 text-slate-600">
                          &ldquo;{existingRating.komentar}&rdquo;
                        </p>
                      )}
                    </div>
                  ) : (
                    <form onSubmit={handleSubmitRating} className="space-y-3">
                      <div className="flex items-center gap-2">
                        {[1, 2, 3, 4, 5].map((n) => (
                          <button
                            key={n}
                            type="button"
                            onClick={() => setRatingSkor(n)}
                            className={`px-3 py-1.5 rounded-full text-sm font-bold border cursor-pointer ${
                              ratingSkor >= n
                                ? 'bg-amber-400 text-white border-amber-400'
                                : 'bg-white text-slate-500 border-sky-200'
                            }`}
                          >
                            {n} ★
                          </button>
                        ))}
                      </div>
                      <Button type="submit" size="sm">
                        Kirim Penilaian
                      </Button>
                    </form>
                  )}
                </div>
              )}

              {report.status === 'menunggu_konfirmasi' && (
                <div className="mt-6 p-4 rounded-2xl bg-amber-50 border border-amber-200 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <p className="text-sm font-semibold text-amber-900">
                    Pihak laundry sudah memberi solusi. Apakah masalah Anda
                    sudah beres?
                  </p>
                  <div className="flex gap-2">
                    <Button size="sm" onClick={() => handleConfirm(true)}>
                      <CheckCircle2 className="w-4 h-4" />
                      Konfirmasi Selesai
                    </Button>
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => handleConfirm(false)}
                    >
                      <XCircle className="w-4 h-4" />
                      Belum Beres
                    </Button>
                  </div>
                </div>
              )}
            </Card>

            {/* Timeline Status */}
            <Card>
              <h2 className="font-bold text-slate-900 flex items-center gap-2 mb-4">
                <Clock className="w-5 h-5 text-[#3478C6]" />
                Riwayat Status
              </h2>
              <div className="space-y-3">
                {logs.map((log) => (
                  <div
                    key={log.id}
                    className="flex items-start gap-3 text-sm border-l-2 border-sky-200 pl-3"
                  >
                    <div>
                      <p className="font-semibold text-slate-800 capitalize">
                        {log.status_baru.replace('_', ' ')}
                      </p>
                      {log.catatan && (
                        <p className="text-slate-600">{log.catatan}</p>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </Card>

            {/* Thread Balasan */}
            <Card>
              <h2 className="font-bold text-slate-900 flex items-center gap-2 mb-4">
                <MessageSquare className="w-5 h-5 text-[#3478C6]" />
                Tanggapan & Balasan Siswa
              </h2>

              <div className="space-y-3 mb-4">
                {responses.length === 0 ? (
                  <p className="text-sm text-slate-500">
                    Belum ada balasan dari pihak laundry.
                  </p>
                ) : (
                  responses.map((res) => {
                    const isLaundry = res.pesan.startsWith('[Laundry]');
                    const cleanText = res.pesan.replace(
                      /^\[(Laundry|Siswa)\]\s*/,
                      ''
                    );
                    return (
                      <div
                        key={res.id}
                        className={`p-3.5 rounded-2xl border text-sm ${
                          isLaundry
                            ? 'bg-sky-50 border-sky-200 text-sky-950'
                            : 'bg-emerald-50/70 border-emerald-200 text-slate-800 ml-6'
                        }`}
                      >
                        <span
                          className={`inline-block text-[11px] font-bold mb-1 ${
                            isLaundry ? 'text-[#3478C6]' : 'text-emerald-700'
                          }`}
                        >
                          {isLaundry ? 'Pihak Laundry' : 'Anda (Siswa)'}
                        </span>
                        <p>{cleanText}</p>
                      </div>
                    );
                  })
                )}
              </div>

              {report.status !== 'selesai' && report.status !== 'ditolak' && (
                <div className="space-y-2.5">
                  <div className="flex flex-wrap gap-2">
                    {[
                      'Baik, terima kasih infonya.',
                      'Mohon segera diproses ya.',
                      'Setuju untuk dilakukan treatment.',
                    ].map((tpl) => (
                      <button
                        key={tpl}
                        type="button"
                        onClick={() => setPesan(tpl)}
                        className="text-xs px-3 py-1.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200 hover:bg-emerald-100 cursor-pointer"
                      >
                        {tpl}
                      </button>
                    ))}
                  </div>
                  <form onSubmit={handleSendReply} className="flex gap-2">
                    <input
                      type="text"
                      value={pesan}
                      onChange={(e) => setPesan(e.target.value)}
                      placeholder="Tulis tanggapan Anda untuk pihak laundry..."
                      className="flex-1 px-4 py-2.5 rounded-full border border-sky-200 bg-white text-sm text-slate-800 focus:outline-none focus:ring-2 focus:ring-sky-400"
                    />
                    <Button type="submit" disabled={sending} size="sm">
                      <Send className="w-4 h-4" />
                      Kirim
                    </Button>
                  </form>
                </div>
              )}
            </Card>
          </>
        )}
      </main>
      <Footer />
    </>
  );
}
