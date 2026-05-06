import { useState, useEffect } from "react";
import API_BASE_URL from "../../config";

const API_ADMIN = API_BASE_URL.replace("/api", "/api/admin");

export default function AdminUsers() {
  const [users, setUsers] = useState([]);
  const [search, setSearch] = useState("");
  const [isLoading, setIsLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editUser, setEditUser] = useState(null);
  const [form, setForm] = useState({ name: "", email: "", password: "", role: "user" });
  const [message, setMessage] = useState({ text: "", type: "" });

  useEffect(() => { fetchUsers(); }, []);

  const fetchUsers = async (q = "") => {
    try {
      const res = await fetch(`${API_ADMIN}/users?search=${q}`, {
        headers: { "ngrok-skip-browser-warning": "true" },
      });
      const data = await res.json();
      setUsers(Array.isArray(data) ? data : []);
    } catch (err) { console.error(err); }
    finally { setIsLoading(false); }
  };

  const showMsg = (text, type = "success") => {
    setMessage({ text, type });
    setTimeout(() => setMessage({ text: "", type: "" }), 3000);
  };

  const handleSearch = (e) => {
    setSearch(e.target.value);
    fetchUsers(e.target.value);
  };

  const openCreateModal = () => {
    setEditUser(null);
    setForm({ name: "", email: "", password: "", role: "user" });
    setShowModal(true);
  };

  const openEditModal = (user) => {
    setEditUser(user);
    setForm({ name: user.name, email: user.email, password: "", role: user.role });
    setShowModal(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      if (editUser) {
        const res = await fetch(`${API_ADMIN}/users/${editUser.id}`, {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ name: form.name, email: form.email, role: form.role }),
        });
        const data = await res.json();
        if (res.ok) { showMsg("User berhasil diperbarui!"); }
        else { showMsg(data.error || "Gagal", "error"); }
      } else {
        const res = await fetch(`${API_ADMIN}/users`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(form),
        });
        const data = await res.json();
        if (res.ok) { showMsg("User berhasil ditambahkan!"); }
        else { showMsg(data.error || "Gagal", "error"); }
      }
      setShowModal(false);
      fetchUsers(search);
    } catch (err) { showMsg("Gagal terhubung ke server", "error"); }
  };

  const handleDelete = async (user) => {
    if (!confirm(`Hapus user "${user.name}" dan semua data presensinya?`)) return;
    try {
      const res = await fetch(`${API_ADMIN}/users/${user.id}`, { method: "DELETE" });
      const data = await res.json();
      if (res.ok) { showMsg(data.message); }
      else { showMsg(data.error, "error"); }
      fetchUsers(search);
    } catch (err) { showMsg("Gagal menghapus", "error"); }
  };

  const handleToggle = async (user) => {
    try {
      const res = await fetch(`${API_ADMIN}/users/${user.id}/toggle`, { method: "PUT" });
      const data = await res.json();
      if (res.ok) { showMsg(data.message); }
      else { showMsg(data.error, "error"); }
      fetchUsers(search);
    } catch (err) { showMsg("Gagal", "error"); }
  };

  const handleResetPassword = async (user) => {
    if (!confirm(`Reset password "${user.name}" ke default (123456)?`)) return;
    try {
      const res = await fetch(`${API_ADMIN}/users/${user.id}/reset`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ new_password: "123456" }),
      });
      const data = await res.json();
      if (res.ok) { showMsg(data.message); }
      else { showMsg(data.error, "error"); }
    } catch (err) { showMsg("Gagal reset", "error"); }
  };

  return (
    <div className="space-y-6">
      {/* Toast Message */}
      {message.text && (
        <div className={`fixed top-6 right-6 z-50 px-6 py-4 rounded-2xl shadow-2xl font-bold text-sm animate-in slide-in-from-right duration-300 ${message.type === "error" ? "bg-red-500 text-white" : "bg-emerald-500 text-white"}`}>
          {message.text}
        </div>
      )}

      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-black text-[var(--text-primary)] tracking-tighter uppercase">Manajemen User</h1>
          <p className="text-[var(--text-secondary)] font-semibold">Kelola semua akun mahasiswa dan dosen</p>
        </div>
        <button onClick={openCreateModal} className="px-6 py-3 bg-red-500 text-white rounded-2xl font-bold text-sm hover:scale-105 active:scale-95 transition-all shadow-lg shadow-red-500/25 flex items-center space-x-2 self-start">
          <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6v6m0 0v6m0-6h6m-6 0H6" /></svg>
          <span>Tambah User</span>
        </button>
      </div>

      {/* Search */}
      <div className="relative">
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

      {/* User Table */}
      {isLoading ? (
        <div className="flex justify-center py-20">
          <div className="h-12 w-12 border-4 border-red-500 border-t-transparent rounded-full animate-spin"></div>
        </div>
      ) : (
        <div className="bg-[var(--bg-secondary)] rounded-[2rem] border border-[var(--border-color)] overflow-hidden">
          {/* Desktop Table */}
          <div className="hidden md:block overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-[var(--border-color)]">
                  <th className="text-left p-5 text-[10px] font-black text-[var(--text-secondary)] uppercase tracking-widest">ID</th>
                  <th className="text-left p-5 text-[10px] font-black text-[var(--text-secondary)] uppercase tracking-widest">Nama</th>
                  <th className="text-left p-5 text-[10px] font-black text-[var(--text-secondary)] uppercase tracking-widest">Email</th>
                  <th className="text-left p-5 text-[10px] font-black text-[var(--text-secondary)] uppercase tracking-widest">Role</th>
                  <th className="text-left p-5 text-[10px] font-black text-[var(--text-secondary)] uppercase tracking-widest">Status</th>
                  <th className="text-right p-5 text-[10px] font-black text-[var(--text-secondary)] uppercase tracking-widest">Aksi</th>
                </tr>
              </thead>
              <tbody>
                {users.map((user) => (
                  <tr key={user.id} className="border-b border-[var(--border-color)] hover:bg-[var(--bg-primary)] transition-colors">
                    <td className="p-5 font-mono font-bold text-[var(--text-secondary)] text-sm">#{user.id}</td>
                    <td className="p-5">
                      <div className="flex items-center space-x-3">
                        <div className={`h-9 w-9 rounded-xl flex items-center justify-center font-bold text-white text-sm ${user.role === "admin" ? "bg-gradient-to-tr from-red-500 to-orange-500" : "bg-gradient-to-tr from-indigo-500 to-purple-500"}`}>
                          {user.name?.charAt(0).toUpperCase()}
                        </div>
                        <span className="font-bold text-[var(--text-primary)]">{user.name}</span>
                      </div>
                    </td>
                    <td className="p-5 text-sm text-[var(--text-secondary)] font-medium">{user.email}</td>
                    <td className="p-5">
                      <span className={`px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-widest ${user.role === "admin" ? "bg-red-500/10 text-red-500 border border-red-500/20" : "bg-indigo-500/10 text-indigo-500 border border-indigo-500/20"}`}>
                        {user.role === "admin" ? "Staff" : "User"}
                      </span>
                    </td>
                    <td className="p-5">
                      <span className={`px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-widest ${user.is_active ? "bg-emerald-500/10 text-emerald-500 border border-emerald-500/20" : "bg-gray-500/10 text-gray-500 border border-gray-500/20"}`}>
                        {user.is_active ? "Aktif" : "Nonaktif"}
                      </span>
                    </td>
                    <td className="p-5">
                      <div className="flex items-center justify-end space-x-2">
                        <button onClick={() => openEditModal(user)} className="p-2 rounded-xl hover:bg-blue-500/10 text-blue-500 transition-all" title="Edit">
                          <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" /></svg>
                        </button>
                        <button onClick={() => handleResetPassword(user)} className="p-2 rounded-xl hover:bg-amber-500/10 text-amber-500 transition-all" title="Reset Password">
                          <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 7a2 2 0 012 2m4 0a6 6 0 01-7.743 5.743L11 17H9v2H7v2H4a1 1 0 01-1-1v-2.586a1 1 0 01.293-.707l5.964-5.964A6 6 0 1121 9z" /></svg>
                        </button>
                        <button onClick={() => handleToggle(user)} className={`p-2 rounded-xl transition-all ${user.is_active ? "hover:bg-gray-500/10 text-gray-500" : "hover:bg-emerald-500/10 text-emerald-500"}`} title={user.is_active ? "Nonaktifkan" : "Aktifkan"}>
                          <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d={user.is_active ? "M18.364 18.364A9 9 0 005.636 5.636m12.728 12.728A9 9 0 015.636 5.636m12.728 12.728L5.636 5.636" : "M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"} /></svg>
                        </button>
                        <button onClick={() => handleDelete(user)} className="p-2 rounded-xl hover:bg-red-500/10 text-red-500 transition-all" title="Hapus">
                          <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" /></svg>
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Mobile Cards */}
          <div className="md:hidden divide-y divide-[var(--border-color)]">
            {users.map((user) => (
              <div key={user.id} className="p-5 space-y-3">
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-3">
                    <div className={`h-10 w-10 rounded-xl flex items-center justify-center font-bold text-white ${user.role === "admin" ? "bg-gradient-to-tr from-red-500 to-orange-500" : "bg-gradient-to-tr from-indigo-500 to-purple-500"}`}>
                      {user.name?.charAt(0).toUpperCase()}
                    </div>
                    <div>
                      <p className="font-bold text-[var(--text-primary)]">{user.name}</p>
                      <p className="text-xs text-[var(--text-secondary)]">{user.email}</p>
                    </div>
                  </div>
                  <span className="font-mono text-xs text-[var(--text-secondary)]">#{user.id}</span>
                </div>
                <div className="flex items-center gap-2">
                  <span className={`px-2 py-1 rounded-full text-[9px] font-black uppercase ${user.role === "admin" ? "bg-red-500/10 text-red-500" : "bg-indigo-500/10 text-indigo-500"}`}>{user.role === "admin" ? "Staff" : "User"}</span>
                  <span className={`px-2 py-1 rounded-full text-[9px] font-black uppercase ${user.is_active ? "bg-emerald-500/10 text-emerald-500" : "bg-gray-500/10 text-gray-500"}`}>{user.is_active ? "Aktif" : "Nonaktif"}</span>
                </div>
                <div className="flex gap-2 pt-1">
                  <button onClick={() => openEditModal(user)} className="flex-1 py-2 bg-blue-500/10 text-blue-500 rounded-xl text-xs font-bold">Edit</button>
                  <button onClick={() => handleResetPassword(user)} className="flex-1 py-2 bg-amber-500/10 text-amber-500 rounded-xl text-xs font-bold">Reset PW</button>
                  <button onClick={() => handleToggle(user)} className="flex-1 py-2 bg-gray-500/10 text-[var(--text-secondary)] rounded-xl text-xs font-bold">{user.is_active ? "Nonaktif" : "Aktifkan"}</button>
                  <button onClick={() => handleDelete(user)} className="py-2 px-3 bg-red-500/10 text-red-500 rounded-xl text-xs font-bold">Hapus</button>
                </div>
              </div>
            ))}
          </div>

          {users.length === 0 && (
            <div className="text-center py-16">
              <p className="text-[var(--text-secondary)] font-bold">Tidak ada user ditemukan.</p>
            </div>
          )}
        </div>
      )}

      {/* Modal Tambah/Edit User */}
      {showModal && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4" onClick={() => setShowModal(false)}>
          <div className="w-full max-w-md bg-[var(--bg-secondary)] rounded-[2rem] border border-[var(--border-color)] shadow-2xl p-8 animate-in zoom-in duration-200" onClick={(e) => e.stopPropagation()}>
            <h2 className="text-2xl font-black text-[var(--text-primary)] tracking-tighter mb-6">
              {editUser ? "Edit User" : "Tambah User Baru"}
            </h2>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="space-y-2">
                <label className="text-[10px] font-black text-[var(--text-secondary)] uppercase tracking-widest">Nama Lengkap</label>
                <input type="text" className="w-full bg-[var(--bg-primary)] border border-[var(--border-color)] p-4 rounded-2xl text-[var(--text-primary)] focus:outline-none focus:ring-2 focus:ring-red-400 font-semibold" value={form.name} onChange={(e) => setForm({...form, name: e.target.value})} required />
              </div>
              <div className="space-y-2">
                <label className="text-[10px] font-black text-[var(--text-secondary)] uppercase tracking-widest">Email</label>
                <input type="email" className="w-full bg-[var(--bg-primary)] border border-[var(--border-color)] p-4 rounded-2xl text-[var(--text-primary)] focus:outline-none focus:ring-2 focus:ring-red-400 font-semibold" value={form.email} onChange={(e) => setForm({...form, email: e.target.value})} required />
              </div>
              {!editUser && (
                <div className="space-y-2">
                  <label className="text-[10px] font-black text-[var(--text-secondary)] uppercase tracking-widest">Password <span className="text-[var(--text-secondary)] normal-case">(kosongkan = 123456)</span></label>
                  <input type="password" className="w-full bg-[var(--bg-primary)] border border-[var(--border-color)] p-4 rounded-2xl text-[var(--text-primary)] focus:outline-none focus:ring-2 focus:ring-red-400 font-semibold" value={form.password} onChange={(e) => setForm({...form, password: e.target.value})} placeholder="••••••••" />
                </div>
              )}
              <div className="space-y-2">
                <label className="text-[10px] font-black text-[var(--text-secondary)] uppercase tracking-widest">Role</label>
                <select className="w-full bg-[var(--bg-primary)] border border-[var(--border-color)] p-4 rounded-2xl text-[var(--text-primary)] focus:outline-none focus:ring-2 focus:ring-red-400 font-semibold" value={form.role} onChange={(e) => setForm({...form, role: e.target.value})}>
                  <option value="user">User</option>
                  <option value="admin">Staff</option>
                </select>
              </div>
              <div className="flex gap-3 pt-4">
                <button type="button" onClick={() => setShowModal(false)} className="flex-1 py-4 bg-[var(--bg-primary)] border border-[var(--border-color)] rounded-2xl font-bold text-[var(--text-secondary)]">Batal</button>
                <button type="submit" className="flex-1 py-4 bg-red-500 text-white rounded-2xl font-bold shadow-lg shadow-red-500/25 hover:scale-[1.02] active:scale-95 transition-all">
                  {editUser ? "Simpan" : "Tambah"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
