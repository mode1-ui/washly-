export type UserRole = 'siswa' | 'laundry' | 'admin';

export type ReportCategory = 'telat' | 'hilang' | 'rusak' | 'tertukar' | 'lainnya';

export type ReportStatus =
  | 'dikirim'
  | 'diterima'
  | 'diproses'
  | 'menunggu_konfirmasi'
  | 'selesai'
  | 'ditolak'
  | 'eskalasi';

export type ReportPriority = 'rendah' | 'sedang' | 'tinggi';

export interface Profile {
  id: string;
  nama: string;
  role: UserRole;
  kelas_asrama: string | null;
  no_hp: string | null;
  created_at: string;
}

export interface LaundryVendor {
  id: string;
  nama_laundry: string;
  kontak: string | null;
  pemilik_id: string | null;
  created_at: string;
}

export interface Report {
  id: string;
  kode_laporan: string;
  siswa_id: string;
  vendor_id: string;
  order_id: string | null;
  kategori: ReportCategory;
  judul: string;
  deskripsi: string;
  status: ReportStatus;
  prioritas: ReportPriority;
  created_at: string;
  updated_at: string;
}
