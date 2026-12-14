import type { Metadata } from 'next';
import { Plus_Jakarta_Sans } from 'next/font/google';
import './globals.css';

const plusJakarta = Plus_Jakarta_Sans({
  subsets: ['latin'],
  variable: '--font-sans',
});

export const metadata: Metadata = {
  title: 'WASHLY — Lapor Cepat, Laundry Tanggap, Masalah Tuntas',
  description:
    'Aplikasi web untuk membantu siswa melaporkan masalah laundry dan memudahkan pihak laundry merespon dengan bukti secara transparan.',
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="id" className={plusJakarta.variable}>
      <body
        className="min-h-screen flex flex-col bg-[#F4F9FF] text-slate-800 font-sans antialiased bg-cover bg-center bg-fixed bg-no-repeat"
        style={{ backgroundImage: "url('/images/bg-washly.jpg')" }}
      >
        {children}
      </body>
    </html>
  );
}
