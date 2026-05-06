import { useState, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import API_BASE_URL from "../config";

export default function Dashboard() {
  const [status, setStatus] = useState({ has_active_session: false, attendance_count: 0, is_limit_reached: false });
  const user = JSON.parse(localStorage.getItem("user"));
  const navigate = useNavigate();

  // [LOGIKA: CEK STATUS ABSEN USER]
  // Mengecek kuota absen dan sesi aktif dari server
  useEffect(() => {
    if (user) {
      fetch(`${API_BASE_URL}/status/${user.id}`, { headers: { "ngrok-skip-browser-warning": "true" } })
        .then((res) => res.json())
        .then((data) => setStatus(data));
    }
  }, [user.id]);

  const cards = [
    {
      title: "Check-In",
      desc: "Lakukan absensi masuk",
      path: "/checkin",
      disabled: status.has_active_session || status.is_limit_reached,
      color: "from-blue-500 to-indigo-600",
      icon: "M11 16l-4-4m0 0l4-4m-4 4h14m-5 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1"
    },
    {
      title: "Check-Out",
      desc: "Lakukan absensi keluar",
      path: "/checkout",
      disabled: !status.has_active_session,
      color: "from-purple-500 to-pink-600",
      icon: "M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1"
    },
    {
      title: "Riwayat",
      desc: "Lihat data absensi",
      path: "/history",
      color: "from-emerald-500 to-teal-600",
      icon: "M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"
    }
  ];

  return (
    <div className="space-y-10">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div>
          <h1 className="text-4xl font-black text-[var(--text-primary)] tracking-tighter">
            Halo, <span className="text-[var(--accent-primary)]">{user?.name}</span> 👋
          </h1>
          <p className="text-[var(--text-secondary)] font-medium mt-1">
            Silakan pilih aktivitas absensi anda hari ini.
          </p>
        </div>
        <div className="glass p-4 rounded-2xl flex items-center space-x-4">
           <div className="text-right">
             <p className="text-[10px] font-black text-[var(--text-secondary)] uppercase tracking-widest">Status Anda</p>
             <p className="text-sm font-bold text-[var(--text-primary)]">
               {status.has_active_session 
                 ? "Sedang Bekerja" 
                 : status.is_limit_reached 
                   ? "Tugas Selesai" 
                   : status.attendance_count > 0 
                     ? "Sesi Berakhir" 
                     : "Belum Absen"}
             </p>
           </div>
           <div className={`h-3 w-3 rounded-full ${status.has_active_session ? 'bg-blue-500' : status.is_limit_reached ? 'bg-green-500' : status.attendance_count > 0 ? 'bg-amber-500' : 'bg-red-500'} animate-pulse`}></div>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
        {cards.map((card, idx) => (
          <Link
            key={idx}
            to={card.disabled ? "#" : card.path}
            className={`group relative p-8 rounded-[2rem] bg-[var(--bg-secondary)] border border-[var(--border-color)] card-hover overflow-hidden ${card.disabled ? 'opacity-50 grayscale cursor-not-allowed' : ''}`}
          >
            <div className={`absolute top-0 right-0 w-32 h-32 bg-gradient-to-br ${card.color} opacity-5 group-hover:opacity-10 transition-opacity rounded-bl-[100%]`}></div>
            
            <div className={`h-14 w-14 rounded-2xl bg-gradient-to-br ${card.color} flex items-center justify-center text-white shadow-lg mb-6 group-hover:scale-110 transition-transform`}>
              <svg xmlns="http://www.w3.org/2000/svg" className="h-7 w-7" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d={card.icon} /></svg>
            </div>

            <h3 className="text-xl font-black text-[var(--text-primary)] mb-2 tracking-tight">{card.title}</h3>
            <p className="text-sm text-[var(--text-secondary)] font-semibold leading-relaxed mb-4">{card.desc}</p>
            
            {status.has_active_session && card.title === "Check-In" && (
              <div className="inline-flex items-center space-x-1 px-3 py-1 rounded-full bg-blue-500/10 border border-blue-500/20 text-blue-500 text-[10px] font-black uppercase tracking-widest">
                <span>Sedang Berjalan</span>
              </div>
            )}
            {status.is_limit_reached && card.title === "Check-In" && (
              <div className="inline-flex items-center space-x-1 px-3 py-1 rounded-full bg-green-500/10 border border-green-500/20 text-green-500 text-[10px] font-black uppercase tracking-widest">
                <span>Kuota Habis</span>
              </div>
            )}
          </Link>
        ))}
      </div>

      {/* Stats Section Placeholder */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
         <div className="lg:col-span-2 glass p-8 rounded-[2rem] border border-[var(--border-color)]">
            <h3 className="text-lg font-black text-[var(--text-primary)] mb-6 uppercase tracking-widest">Aktivitas Terbaru</h3>
            <div className="space-y-4">
               {[1, 2, 3].map(i => (
                 <div key={i} className="flex items-center justify-between p-4 bg-[var(--bg-primary)] rounded-2xl border border-[var(--border-color)]">
                    <div className="flex items-center space-x-4">
                       <div className="h-2 w-2 bg-indigo-500 rounded-full"></div>
                       <p className="text-sm font-bold text-[var(--text-primary)]">Sistem Berhasil Diperbarui</p>
                    </div>
                    <span className="text-[10px] font-black text-[var(--text-secondary)] uppercase">Hari ini</span>
                 </div>
               ))}
            </div>
         </div>
         <div className="bg-gradient-to-br from-indigo-600 to-purple-700 p-8 rounded-[2rem] text-white shadow-xl flex flex-col justify-between overflow-hidden relative group">
            <div className="absolute -bottom-10 -right-10 w-40 h-40 bg-white/10 rounded-full group-hover:scale-150 transition-transform duration-700"></div>
            <div>
              <h3 className="text-2xl font-black leading-tight mb-2">Siap Bekerja Hari Ini?</h3>
              <p className="text-indigo-100 text-sm font-medium opacity-80">Pastikan GPS aktif sebelum melakukan absensi.</p>
            </div>
            <Link to="/history" className="mt-10 bg-white text-indigo-600 font-black py-4 rounded-2xl text-center shadow-lg hover:scale-105 active:scale-95 transition-all text-sm uppercase tracking-widest">Lihat Riwayat</Link>
         </div>
      </div>
    </div>
  );
}