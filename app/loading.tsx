export default function Loading() {
  return (
    <div className="min-h-screen flex items-center justify-center">
      <div className="flex flex-col items-center gap-3">
        <div className="w-10 h-10 rounded-full border-4 border-sky-200 border-t-[#3478C6] animate-spin" />
        <p className="text-sm font-semibold text-sky-800">Memuat WASHLY...</p>
      </div>
    </div>
  );
}
