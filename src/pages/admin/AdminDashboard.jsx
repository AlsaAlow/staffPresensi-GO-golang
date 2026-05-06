import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import API_BASE_URL from "../../config";

const API_ADMIN = API_BASE_URL.replace("/api", "/api/admin");

export default function AdminDashboard() {
  const [stats, setStats] = useState(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    fetchStats();
  }, []);

  const fetchStats = async () => {
    try {
      const res = await fetch(`${API_ADMIN}/stats`, {
        headers: { "ngrok-skip-browser-warning": "true" },
      });
      const data = await res.json();
      setStats(data);
    } catch (err) {
      console.error(err);
    } finally {
      setIsLoading(false);
    }
  };

  if (isLoading) {
    return (
      <div className="flex justify-center py-20">
        <div className="h-12 w-12 border-4 border-red-500 border-t-transparent rounded-full animate-spin"></div>
      </div>
    );
  }

  const statCards = [
    {
      title: "Total User",
      value: stats?.total_users || 0,
      icon: "M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197M13 7a4 4 0 11-8 0 4 4 0 018 0z",
      color: "from-blue-500 to-indigo-600",
      bgAccent: "blue",
    },
    {
      title: "User Aktif",
      value: stats?.active_users || 0,
      icon: "M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z",
      color: "from-emerald-500 to-teal-600",
      bgAccent: "emerald",
    },
    {
      title: "Hadir Hari Ini",
      value: stats?.today_unique || 0,
      icon: "M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z",
      color: "from-amber-500 to-orange-600",
      bgAccent: "amber",
    },
    {
      title: "Persentase",
      value: `${stats?.percentage || "0.0"}%`,
      icon: "M16 8v8m-4-5v5m-4-2v2m-2 4h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z",
      color: "from-purple-500 to-pink-600",
      bgAccent: "purple",
    },
  ];

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-4xl font-black text-[var(--text-primary)] tracking-tighter">
            Dashboard <span className="text-red-500">Admin</span>
          </h1>
          <p className="text-[var(--text-secondary)] font-medium mt-1">
            Pantau seluruh aktivitas presensi dari sini.
          </p>
        </div>
        <div className="flex gap-3">
          <Link to="/admin/users" className="px-5 py-3 bg-[var(--bg-secondary)] border border-[var(--border-color)] rounded-2xl font-bold text-sm text-[var(--text-primary)] hover:scale-105 active:scale-95 transition-all flex items-center space-x-2">
            <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197M13 7a4 4 0 11-8 0 4 4 0 018 0z" /></svg>
            <span>Kelola User</span>
          </Link>
          <Link to="/admin/attendance" className="px-5 py-3 bg-red-500 text-white rounded-2xl font-bold text-sm hover:scale-105 active:scale-95 transition-all shadow-lg shadow-red-500/25 flex items-center space-x-2">
            <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" /></svg>
            <span>Data Presensi</span>
          </Link>
        </div>
      </div>

      {/* Stat Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
        {statCards.map((card, idx) => (
          <div key={idx} className="relative p-6 sm:p-8 rounded-[2rem] bg-[var(--bg-secondary)] border border-[var(--border-color)] card-hover overflow-hidden group">
            <div className={`absolute top-0 right-0 w-24 h-24 bg-gradient-to-br ${card.color} opacity-5 group-hover:opacity-10 transition-opacity rounded-bl-[100%]`}></div>
            <div className={`h-12 w-12 rounded-2xl bg-gradient-to-br ${card.color} flex items-center justify-center text-white shadow-lg mb-4`}>
              <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d={card.icon} /></svg>
            </div>
            <p className="text-[10px] font-black text-[var(--text-secondary)] uppercase tracking-widest mb-1">{card.title}</p>
            <p className="text-3xl sm:text-4xl font-black text-[var(--text-primary)] tracking-tighter">{card.value}</p>
          </div>
        ))}
      </div>

      {/* Charts & Lists */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Weekly Chart */}
        <div className="lg:col-span-2 bg-[var(--bg-secondary)] p-6 sm:p-8 rounded-[2rem] border border-[var(--border-color)]">
          <h3 className="text-lg font-black text-[var(--text-primary)] mb-6 uppercase tracking-widest">Kehadiran 7 Hari Terakhir</h3>
          <div className="flex items-end justify-between gap-2 h-48">
            {stats?.weekly_stats?.map((day, idx) => {
              const maxCount = Math.max(...(stats.weekly_stats?.map(d => d.count) || [1]), 1);
              const heightPercent = maxCount > 0 ? (day.count / maxCount) * 100 : 0;
              const dayLabel = new Date(day.date + "T00:00:00").toLocaleDateString("id-ID", { weekday: "short" });
              return (
                <div key={idx} className="flex-1 flex flex-col items-center gap-2">
                  <span className="text-xs font-bold text-[var(--text-primary)]">{day.count}</span>
                  <div className="w-full rounded-xl bg-[var(--bg-primary)] overflow-hidden" style={{ height: "140px" }}>
                    <div
                      className="w-full bg-gradient-to-t from-red-500 to-orange-400 rounded-xl transition-all duration-700"
                      style={{ height: `${Math.max(heightPercent, 5)}%`, marginTop: `${100 - Math.max(heightPercent, 5)}%` }}
                    ></div>
                  </div>
                  <span className="text-[10px] font-black text-[var(--text-secondary)] uppercase">{dayLabel}</span>
                </div>
              );
            })}
          </div>
        </div>

        {/* Top Users */}
        <div className="bg-gradient-to-br from-red-500 to-orange-600 p-6 sm:p-8 rounded-[2rem] text-white shadow-xl relative overflow-hidden">
          <div className="absolute -bottom-10 -right-10 w-40 h-40 bg-white/10 rounded-full"></div>
          <h3 className="text-sm font-black uppercase tracking-widest mb-6 text-red-100">🏆 Top 5 Paling Rajin</h3>
          <div className="space-y-3 relative z-10">
            {stats?.top_users?.length > 0 ? stats.top_users.map((u, idx) => (
              <div key={idx} className="flex items-center justify-between bg-white/10 backdrop-blur-sm p-3 rounded-xl border border-white/10">
                <div className="flex items-center space-x-3">
                  <span className="h-8 w-8 rounded-lg bg-white/20 flex items-center justify-center font-black text-sm">{idx + 1}</span>
                  <span className="font-bold text-sm truncate max-w-[120px]">{u.user_name}</span>
                </div>
                <span className="font-black text-lg">{u.count}x</span>
              </div>
            )) : (
              <p className="text-white/60 font-semibold text-sm text-center py-8">Belum ada data kehadiran</p>
            )}
          </div>
        </div>
      </div>

      {/* Quick Info */}
      <div className="bg-[var(--bg-secondary)] p-6 rounded-[2rem] border border-[var(--border-color)] flex flex-col sm:flex-row items-center justify-between gap-4">
        <div className="flex items-center space-x-4">
          <div className="h-12 w-12 bg-red-500/10 rounded-2xl flex items-center justify-center border border-red-500/20">
            <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 text-red-500" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
          </div>
          <div>
            <p className="font-black text-[var(--text-primary)]">Total Check-in Hari Ini: {stats?.today_attendance || 0}</p>
            <p className="text-sm text-[var(--text-secondary)] font-medium">Termasuk multi-sesi dari user yang sama</p>
          </div>
        </div>
        <button onClick={fetchStats} className="px-6 py-3 bg-[var(--bg-primary)] border border-[var(--border-color)] rounded-xl font-bold text-sm text-[var(--text-secondary)] hover:text-[var(--text-primary)] transition-all">
          ↻ Refresh Data
        </button>
      </div>
    </div>
  );
}
