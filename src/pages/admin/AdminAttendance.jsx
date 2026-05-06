import { useState, useEffect } from "react";
import API_BASE_URL from "../../config";

const API_ADMIN = API_BASE_URL.replace("/api", "/api/admin");

export default function AdminAttendance() {
  const [attendance, setAttendance] = useState([]);
  const [search, setSearch] = useState("");
  const [dateFilter, setDateFilter] = useState("");
  const [isLoading, setIsLoading] = useState(true);
  const [editItem, setEditItem] = useState(null);
  const [editForm, setEditForm] = useState({ checkin: "", checkout: "", status: "" });
  const [message, setMessage] = useState({ text: "", type: "" });

  useEffect(() => { fetchAttendance(); }, []);

  const fetchAttendance = async (s = search, d = dateFilter) => {
    setIsLoading(true);
    try {
      const params = new URLSearchParams();
      if (s) params.append("search", s);
      if (d) params.append("date", d);
      const res = await fetch(`${API_ADMIN}/attendance?${params.toString()}`, {
        headers: { "ngrok-skip-browser-warning": "true" },
      });
      const data = await res.json();
      setAttendance(Array.isArray(data) ? data : []);
    } catch (err) { console.error(err); }
    finally { setIsLoading(false); }
  };

  const showMsg = (text, type = "success") => {
    setMessage({ text, type });
    setTimeout(() => setMessage({ text: "", type: "" }), 3000);
  };

  const handleSearch = (e) => {
    setSearch(e.target.value);
    fetchAttendance(e.target.value, dateFilter);
  };

  const handleDateFilter = (e) => {
    setDateFilter(e.target.value);
    fetchAttendance(search, e.target.value);
  };

  const clearFilters = () => {
    setSearch("");
    setDateFilter("");
    fetchAttendance("", "");
  };

  const openEditModal = (item) => {
    setEditItem(item);
    setEditForm({ checkin: item.checkin, checkout: item.checkout, status: item.status });
  };

  const handleUpdate = async (e) => {
    e.preventDefault();
    try {
      const res = await fetch(`${API_ADMIN}/attendance/${editItem.id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(editForm),
      });
      const data = await res.json();
      if (res.ok) { showMsg("Data presensi berhasil diperbarui!"); }
      else { showMsg(data.error || "Gagal", "error"); }
      setEditItem(null);
      fetchAttendance();
    } catch (err) { showMsg("Gagal terhubung ke server", "error"); }
  };

  const handleDelete = async (item) => {
    if (!confirm(`Hapus data presensi ${item.user_name} tanggal ${item.date}?`)) return;
    try {
      const res = await fetch(`${API_ADMIN}/attendance/${item.id}`, { method: "DELETE" });
      const data = await res.json();
      if (res.ok) { showMsg(data.message); }
      else { showMsg(data.error, "error"); }
      fetchAttendance();
    } catch (err) { showMsg("Gagal menghapus", "error"); }
  };

  return (
    <div className="space-y-6">
      {/* Toast */}
      {message.text && (
        <div className={`fixed top-6 right-6 z-50 px-6 py-4 rounded-2xl shadow-2xl font-bold text-sm animate-in slide-in-from-right duration-300 ${message.type === "error" ? "bg-red-500 text-white" : "bg-emerald-500 text-white"}`}>
          {message.text}
        </div>
      )}

      {/* Header */}
      <div>
        <h1 className="text-3xl font-black text-[var(--text-primary)] tracking-tighter uppercase">Data Presensi</h1>
        <p className="text-[var(--text-secondary)] font-semibold">Lihat, edit, dan kelola semua data absensi</p>
      </div>

      {/* Filters */}
      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <span className="absolute inset-y-0 left-0 pl-5 flex items-center text-[var(--text-secondary)]">
            <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" /></svg>
          </span>
          <input
            type="text"
            className="w-full bg-[var(--bg-secondary)] border border-[var(--border-color)] p-4 pl-14 rounded-2xl text-[var(--text-primary)] placeholder-[var(--text-secondary)] focus:outline-none focus:ring-2 focus:ring-red-400 transition-all font-semibold"
            placeholder="Cari nama atau email..."
            value={search}
            onChange={handleSearch}
          />
        </div>
        <div className="relative">
          <input
            type="date"
            className="w-full sm:w-auto bg-[var(--bg-secondary)] border border-[var(--border-color)] p-4 rounded-2xl text-[var(--text-primary)] focus:outline-none focus:ring-2 focus:ring-red-400 transition-all font-semibold"
            value={dateFilter}
            onChange={handleDateFilter}
          />
        </div>
        {(search || dateFilter) && (
          <button onClick={clearFilters} className="px-5 py-4 bg-[var(--bg-secondary)] border border-[var(--border-color)] rounded-2xl font-bold text-sm text-[var(--text-secondary)] hover:text-red-500 transition-all">
            ✕ Clear
          </button>
        )}
      </div>

      {/* Summary */}
      <div className="bg-[var(--bg-secondary)] p-4 rounded-2xl border border-[var(--border-color)] flex items-center justify-between">
        <p className="text-sm font-bold text-[var(--text-secondary)]">
          Menampilkan <span className="text-[var(--text-primary)]">{attendance.length}</span> data presensi
          {dateFilter && <span> untuk tanggal <span className="text-red-500 font-mono">{dateFilter}</span></span>}
        </p>
        <button onClick={() => fetchAttendance()} className="text-sm font-bold text-[var(--text-secondary)] hover:text-[var(--text-primary)] transition-all">↻ Refresh</button>
      </div>

      {/* Table */}
      {isLoading ? (
        <div className="flex justify-center py-20">
          <div className="h-12 w-12 border-4 border-red-500 border-t-transparent rounded-full animate-spin"></div>
        </div>
      ) : (
        <div className="bg-[var(--bg-secondary)] rounded-[2rem] border border-[var(--border-color)] overflow-hidden">
          {/* Desktop */}
          <div className="hidden md:block overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-[var(--border-color)]">
                  <th className="text-left p-5 text-[10px] font-black text-[var(--text-secondary)] uppercase tracking-widest">User</th>
                  <th className="text-left p-5 text-[10px] font-black text-[var(--text-secondary)] uppercase tracking-widest">Tanggal</th>
                  <th className="text-left p-5 text-[10px] font-black text-[var(--text-secondary)] uppercase tracking-widest">Check-In</th>
                  <th className="text-left p-5 text-[10px] font-black text-[var(--text-secondary)] uppercase tracking-widest">Check-Out</th>
                  <th className="text-left p-5 text-[10px] font-black text-[var(--text-secondary)] uppercase tracking-widest">Status</th>
                  <th className="text-right p-5 text-[10px] font-black text-[var(--text-secondary)] uppercase tracking-widest">Aksi</th>
                </tr>
              </thead>
              <tbody>
                {attendance.map((item) => (
                  <tr key={item.id} className="border-b border-[var(--border-color)] hover:bg-[var(--bg-primary)] transition-colors">
                    <td className="p-5">
                      <div className="flex items-center space-x-3">
                        <div className="h-9 w-9 rounded-xl bg-gradient-to-tr from-indigo-500 to-purple-500 flex items-center justify-center font-bold text-white text-sm">
                          {item.user_name?.charAt(0).toUpperCase()}
                        </div>
                        <div>
                          <p className="font-bold text-[var(--text-primary)] text-sm">{item.user_name}</p>
                          <p className="text-[10px] text-[var(--text-secondary)]">{item.email}</p>
                        </div>
                      </div>
                    </td>
                    <td className="p-5">
                      <span className="font-mono font-bold text-sm text-[var(--text-primary)]">{item.date}</span>
                    </td>
                    <td className="p-5">
                      <span className="font-mono font-bold text-sm text-blue-500">{item.checkin || "--:--"}</span>
                    </td>
                    <td className="p-5">
                      <span className={`font-mono font-bold text-sm ${item.checkout === "-" ? "text-amber-500" : "text-rose-500"}`}>{item.checkout || "--:--"}</span>
                    </td>
                    <td className="p-5">
                      <span className={`px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-widest ${item.status === "Hadir" ? "bg-emerald-500/10 text-emerald-500 border border-emerald-500/20" : "bg-amber-500/10 text-amber-500 border border-amber-500/20"}`}>
                        {item.status}
                      </span>
                    </td>
                    <td className="p-5">
                      <div className="flex items-center justify-end space-x-2">
                        <button onClick={() => openEditModal(item)} className="p-2 rounded-xl hover:bg-blue-500/10 text-blue-500 transition-all" title="Edit">
                          <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" /></svg>
                        </button>
                        <button onClick={() => handleDelete(item)} className="p-2 rounded-xl hover:bg-red-500/10 text-red-500 transition-all" title="Hapus">
                          <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" /></svg>
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Mobile */}
          <div className="md:hidden divide-y divide-[var(--border-color)]">
            {attendance.map((item) => (
              <div key={item.id} className="p-5 space-y-3">
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-3">
                    <div className="h-10 w-10 rounded-xl bg-gradient-to-tr from-indigo-500 to-purple-500 flex items-center justify-center font-bold text-white">
                      {item.user_name?.charAt(0).toUpperCase()}
                    </div>
                    <div>
                      <p className="font-bold text-[var(--text-primary)]">{item.user_name}</p>
                      <p className="text-xs text-[var(--text-secondary)]">{item.email}</p>
                    </div>
                  </div>
                  <span className={`px-2 py-1 rounded-full text-[9px] font-black uppercase ${item.status === "Hadir" ? "bg-emerald-500/10 text-emerald-500" : "bg-amber-500/10 text-amber-500"}`}>{item.status}</span>
                </div>
                <div className="grid grid-cols-3 gap-2 bg-[var(--bg-primary)] p-3 rounded-xl">
                  <div>
                    <p className="text-[9px] font-black text-[var(--text-secondary)] uppercase">Tanggal</p>
                    <p className="font-mono font-bold text-xs text-[var(--text-primary)]">{item.date}</p>
                  </div>
                  <div>
                    <p className="text-[9px] font-black text-[var(--text-secondary)] uppercase">Masuk</p>
                    <p className="font-mono font-bold text-xs text-blue-500">{item.checkin}</p>
                  </div>
                  <div>
                    <p className="text-[9px] font-black text-[var(--text-secondary)] uppercase">Keluar</p>
                    <p className={`font-mono font-bold text-xs ${item.checkout === "-" ? "text-amber-500" : "text-rose-500"}`}>{item.checkout}</p>
                  </div>
                </div>
                <div className="flex gap-2">
                  <button onClick={() => openEditModal(item)} className="flex-1 py-2 bg-blue-500/10 text-blue-500 rounded-xl text-xs font-bold">Edit</button>
                  <button onClick={() => handleDelete(item)} className="py-2 px-4 bg-red-500/10 text-red-500 rounded-xl text-xs font-bold">Hapus</button>
                </div>
              </div>
            ))}
          </div>

          {attendance.length === 0 && (
            <div className="text-center py-16">
              <p className="text-[var(--text-secondary)] font-bold">Tidak ada data presensi ditemukan.</p>
            </div>
          )}
        </div>
      )}

      {/* Edit Modal */}
      {editItem && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4" onClick={() => setEditItem(null)}>
          <div className="w-full max-w-md bg-[var(--bg-secondary)] rounded-[2rem] border border-[var(--border-color)] shadow-2xl p-8 animate-in zoom-in duration-200" onClick={(e) => e.stopPropagation()}>
            <h2 className="text-2xl font-black text-[var(--text-primary)] tracking-tighter mb-2">Edit Presensi</h2>
            <p className="text-sm text-[var(--text-secondary)] font-medium mb-6">{editItem.user_name} — {editItem.date}</p>
            <form onSubmit={handleUpdate} className="space-y-4">
              <div className="space-y-2">
                <label className="text-[10px] font-black text-[var(--text-secondary)] uppercase tracking-widest">Waktu Check-In</label>
                <input type="text" className="w-full bg-[var(--bg-primary)] border border-[var(--border-color)] p-4 rounded-2xl text-[var(--text-primary)] focus:outline-none focus:ring-2 focus:ring-red-400 font-mono font-bold" value={editForm.checkin} onChange={(e) => setEditForm({...editForm, checkin: e.target.value})} placeholder="HH:MM:SS" />
              </div>
              <div className="space-y-2">
                <label className="text-[10px] font-black text-[var(--text-secondary)] uppercase tracking-widest">Waktu Check-Out</label>
                <input type="text" className="w-full bg-[var(--bg-primary)] border border-[var(--border-color)] p-4 rounded-2xl text-[var(--text-primary)] focus:outline-none focus:ring-2 focus:ring-red-400 font-mono font-bold" value={editForm.checkout} onChange={(e) => setEditForm({...editForm, checkout: e.target.value})} placeholder="HH:MM:SS atau -" />
              </div>
              <div className="space-y-2">
                <label className="text-[10px] font-black text-[var(--text-secondary)] uppercase tracking-widest">Status</label>
                <select className="w-full bg-[var(--bg-primary)] border border-[var(--border-color)] p-4 rounded-2xl text-[var(--text-primary)] focus:outline-none focus:ring-2 focus:ring-red-400 font-semibold" value={editForm.status} onChange={(e) => setEditForm({...editForm, status: e.target.value})}>
                  <option value="Hadir">Hadir</option>
                  <option value="Izin">Izin</option>
                  <option value="Sakit">Sakit</option>
                  <option value="Alpha">Alpha</option>
                </select>
              </div>
              <div className="flex gap-3 pt-4">
                <button type="button" onClick={() => setEditItem(null)} className="flex-1 py-4 bg-[var(--bg-primary)] border border-[var(--border-color)] rounded-2xl font-bold text-[var(--text-secondary)]">Batal</button>
                <button type="submit" className="flex-1 py-4 bg-red-500 text-white rounded-2xl font-bold shadow-lg shadow-red-500/25 hover:scale-[1.02] active:scale-95 transition-all">Simpan</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
