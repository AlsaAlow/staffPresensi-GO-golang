import { useState, useEffect } from "react";
import API_BASE_URL from "../config";

export default function History() {
  const [history, setHistory] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const user = JSON.parse(localStorage.getItem("user"));

  // [LOGIKA: AMBIL DATA RIWAYAT]
  // Menarik seluruh data absen dari database untuk ditampilkan
  useEffect(() => {
    if (user) {
      fetch(`${API_BASE_URL}/history/${user.id}`, {
        headers: { "ngrok-skip-browser-warning": "true" }
      })
        .then((res) => res.json())
        .then((data) => {
          if (Array.isArray(data)) setHistory(data);
          setIsLoading(false);
        })
        .catch(() => setIsLoading(false));
    }
  }, [user.id]);

  return (
    <div className="max-w-4xl mx-auto space-y-8">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-black text-[var(--text-primary)] tracking-tighter uppercase">Riwayat Absensi</h1>
          <p className="text-[var(--text-secondary)] font-semibold">Pantau kedisiplinan waktu anda</p>
        </div>
        <div className="h-14 w-14 bg-emerald-500/10 rounded-2xl flex items-center justify-center border border-emerald-500/20">
          <svg xmlns="http://www.w3.org/2000/svg" className="h-8 w-8 text-emerald-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
          </svg>
        </div>
      </div>

      {isLoading ? (
        <div className="flex justify-center py-20">
          <div className="h-12 w-12 border-4 border-[var(--accent-primary)] border-t-transparent rounded-full animate-spin"></div>
        </div>
      ) : history.length > 0 ? (
        <div className="space-y-4">
          {history.map((item, idx) => (
            <div key={idx} className="bg-[var(--bg-secondary)] p-6 rounded-[2rem] border border-[var(--border-color)] card-hover flex flex-col md:flex-row md:items-center justify-between gap-6 shadow-sm">
              <div className="flex items-center space-x-6">
                 <div className="h-16 w-16 bg-[var(--bg-primary)] rounded-2xl flex flex-col items-center justify-center border border-[var(--border-color)]">
                    <span className="text-[10px] font-black text-[var(--text-secondary)] uppercase">{new Date(item.date).toLocaleString('id-ID', { month: 'short' })}</span>
                    <span className="text-2xl font-black text-[var(--text-primary)] leading-tight">{new Date(item.date).getDate()}</span>
                 </div>
                 <div>
                    <p className="text-xs font-black text-[var(--text-secondary)] uppercase tracking-widest mb-1">{new Date(item.date).toLocaleString('id-ID', { weekday: 'long' })}</p>
                    <p className="text-lg font-bold text-[var(--text-primary)]">{item.date}</p>
                 </div>
              </div>

              <div className="grid grid-cols-2 gap-8 md:gap-12 flex-1 md:max-w-xs">
                 <div>
                    <p className="text-[10px] font-black text-[var(--text-secondary)] uppercase tracking-tighter mb-1">Check-In</p>
                    <p className="text-md font-mono font-bold text-blue-500">{item.checkin || "--:--"}</p>
                 </div>
                 <div>
                    <p className="text-[10px] font-black text-[var(--text-secondary)] uppercase tracking-tighter mb-1">Check-Out</p>
                    <p className="text-md font-mono font-bold text-rose-500">{item.checkout || "--:--"}</p>
                 </div>
              </div>

              <div className="flex items-center justify-between md:justify-end gap-4 border-t md:border-t-0 pt-4 md:pt-0 border-[var(--border-color)]">
                 <span className={`px-4 py-2 rounded-full text-[10px] font-black uppercase tracking-widest ${item.status === 'Hadir' ? 'bg-emerald-500/10 text-emerald-500 border border-emerald-500/20' : 'bg-amber-500/10 text-amber-500 border border-amber-500/20'}`}>
                   {item.status}
                 </span>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="text-center py-20 glass rounded-[3rem]">
          <div className="h-20 w-20 bg-gray-100 dark:bg-gray-800 rounded-full flex items-center justify-center mx-auto mb-6">
            <svg xmlns="http://www.w3.org/2000/svg" className="h-10 w-10 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
            </svg>
          </div>
          <p className="text-[var(--text-secondary)] font-bold">Belum ada riwayat absensi.</p>
        </div>
      )}
    </div>
  );
}