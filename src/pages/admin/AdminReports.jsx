import { useState, useEffect } from "react";
import API_BASE_URL from "../../config";

const API_ADMIN = API_BASE_URL.replace("/api", "/api/admin");

export default function AdminReports() {
  const [attendance, setAttendance] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [filters, setFilters] = useState({
    date: new Date().toISOString().split("T")[0],
    search: ""
  });

  useEffect(() => {
    fetchAttendance();
  }, [filters]);

  const fetchAttendance = async () => {
    try {
      const query = new URLSearchParams(filters).toString();
      const res = await fetch(`${API_ADMIN}/attendance?${query}`, {
        headers: { "ngrok-skip-browser-warning": "true" },
      });
      const data = await res.json();
      setAttendance(data);
    } catch (err) {
      console.error(err);
    } finally {
      setIsLoading(false);
    }
  };

  const handleExport = () => {
    // Simulasi Export CSV
    let csvContent = "data:text/csv;charset=utf-8,";
    csvContent += "ID,Nama,Email,Tanggal,Check-In,Check-Out,Status\n";
    
    attendance.forEach(row => {
      csvContent += `${row.id},${row.user_name},${row.email},${row.date},${row.checkin},${row.checkout},${row.status}\n`;
    });

    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", `Laporan_Presensi_${filters.date}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-black text-[var(--text-primary)] tracking-tighter uppercase">Laporan & Riwayat</h1>
          <p className="text-[var(--text-secondary)] font-semibold">Pantau dan ekspor data kehadiran mahasiswa</p>
        </div>
        <button 
          onClick={handleExport}
          className="px-6 py-3 bg-emerald-500 text-white rounded-2xl font-bold text-sm hover:scale-105 active:scale-95 transition-all shadow-lg shadow-emerald-500/25 flex items-center space-x-2"
        >
          <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" /></svg>
          <span>Ekspor CSV</span>
        </button>
      </div>

      {/* Filters */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="md:col-span-2 relative">
          <span className="absolute inset-y-0 left-0 pl-5 flex items-center text-[var(--text-secondary)]">
            <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" /></svg>
          </span>
          <input
            type="text"
            className="w-full bg-[var(--bg-secondary)] border border-[var(--border-color)] p-4 pl-14 rounded-2xl text-[var(--text-primary)] placeholder-[var(--text-secondary)] focus:outline-none focus:ring-2 focus:ring-red-400 transition-all font-semibold"
            placeholder="Cari nama mahasiswa..."
            value={filters.search}
            onChange={(e) => setFilters({...filters, search: e.target.value})}
          />
        </div>
        <div className="relative">
          <input
            type="date"
            className="w-full bg-[var(--bg-secondary)] border border-[var(--border-color)] p-4 rounded-2xl text-[var(--text-primary)] focus:outline-none focus:ring-2 focus:ring-red-400 transition-all font-bold"
            value={filters.date}
            onChange={(e) => setFilters({...filters, date: e.target.value})}
          />
        </div>
      </div>

      {/* Table */}
      <div className="bg-[var(--bg-secondary)] rounded-[2.5rem] border border-[var(--border-color)] overflow-hidden shadow-xl">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b border-[var(--border-color)] bg-[var(--bg-primary)]/50">
                <th className="text-left p-5 text-[10px] font-black text-[var(--text-secondary)] uppercase tracking-widest">Nama / Email</th>
                <th className="text-left p-5 text-[10px] font-black text-[var(--text-secondary)] uppercase tracking-widest">Tanggal</th>
                <th className="text-left p-5 text-[10px] font-black text-[var(--text-secondary)] uppercase tracking-widest">Jam Masuk</th>
                <th className="text-left p-5 text-[10px] font-black text-[var(--text-secondary)] uppercase tracking-widest">Jam Keluar</th>
                <th className="text-center p-5 text-[10px] font-black text-[var(--text-secondary)] uppercase tracking-widest">Status</th>
              </tr>
            </thead>
            <tbody>
              {isLoading ? (
                <tr>
                  <td colSpan="5" className="p-10 text-center">
                    <div className="h-8 w-8 border-4 border-red-500 border-t-transparent rounded-full animate-spin mx-auto"></div>
                  </td>
                </tr>
              ) : attendance.length > 0 ? (
                attendance.map((row) => (
                  <tr key={row.id} className="border-b border-[var(--border-color)] hover:bg-[var(--bg-primary)] transition-colors">
                    <td className="p-5">
                      <div>
                        <p className="font-bold text-[var(--text-primary)]">{row.user_name}</p>
                        <p className="text-[10px] font-medium text-[var(--text-secondary)]">{row.email}</p>
                      </div>
                    </td>
                    <td className="p-5 text-sm font-bold text-[var(--text-primary)]">{row.date}</td>
                    <td className="p-5">
                      <span className="px-3 py-1.5 bg-blue-500/10 text-blue-500 rounded-lg text-xs font-black border border-blue-500/20">{row.checkin}</span>
                    </td>
                    <td className="p-5">
                      <span className={`px-3 py-1.5 rounded-lg text-xs font-black border ${row.checkout === "-" ? "bg-gray-500/10 text-gray-500 border-gray-500/20" : "bg-purple-500/10 text-purple-500 border-purple-500/20"}`}>
                        {row.checkout}
                      </span>
                    </td>
                    <td className="p-5 text-center">
                      <span className="px-3 py-1.5 bg-emerald-500/10 text-emerald-500 rounded-full text-[10px] font-black uppercase tracking-widest border border-emerald-500/20">
                        {row.status}
                      </span>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan="5" className="p-10 text-center text-[var(--text-secondary)] font-bold">
                    Tidak ada data ditemukan untuk tanggal/filter ini.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
