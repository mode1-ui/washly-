# WASHLY — Lapor Cepat, Laundry Tanggap, Masalah Tuntas

Web app berbasis **Next.js + Tailwind CSS + Supabase** untuk membantu siswa melaporkan masalah laundry dan memudahkan pihak laundry merespon dengan bukti secara transparan.

## Fitur Utama (M1–M8)
- **Autentikasi & 3 Peran**: Siswa, Pihak Laundry, dan Admin dengan proteksi rute & RLS.
- **Laporan Siswa (< 2 Menit)**: Form ringkas, kompresi foto otomatis, kode laporan unik (`WSH-2026-XXXX`), filter & detail timeline.
- **Dashboard Laundry**: Statistik status, template balasan cepat, upload bukti, dan log perubahan status.
- **Notifikasi Realtime**: Pembaruan status dan balasan muncul otomatis di ikon lonceng.
- **Admin & Rating**: Statistik, penanganan eskalasi, ekspor CSV, dan rating bintang 1–5.

## Menjalankan Secara Lokal
1. Salin `.env.local.example` ke `.env.local` dan isi kredensial Supabase Anda.
2. Jalankan SQL di `supabase/migrations/0001_initial_schema.sql` dan `0002_seed_vendors.sql` pada SQL Editor Supabase.
3. Jalankan `npm run dev` dan buka `http://localhost:3000`.
