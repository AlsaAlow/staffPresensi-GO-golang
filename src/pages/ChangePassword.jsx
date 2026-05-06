import { useState } from "react";
import { useNavigate } from "react-router-dom";
import API_BASE_URL from "../config";

export default function ChangePassword() {
  const [oldPassword, setOldPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [error, setError] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const navigate = useNavigate();
  const user = JSON.parse(localStorage.getItem("user"));

  // [LOGIKA: PROSES GANTI PASSWORD]
  // Mengirim password lama dan baru untuk diperbarui di database
  const handleChangePassword = async (e) => {
    e.preventDefault();
    if (newPassword !== confirmPassword) {
      setError("Password baru tidak cocok!");
      return;
    }

    setIsLoading(true);
    setError("");
    try {
      const response = await fetch(`${API_BASE_URL}/change-password`, {
        method: "POST",
        headers: { 
          "Content-Type": "application/json",
          "ngrok-skip-browser-warning": "true"
        },
        body: JSON.stringify({
          user_id: user.id,
          old_password: oldPassword,
          new_password: newPassword,
        }),
      });
      const data = await response.json();
      if (response.ok) {
        alert("Password berhasil diubah!");
        navigate("/dashboard");
      } else {
        setError(data.error || "Gagal mengubah password");
      }
    } catch (err) {
      setError("Gagal terhubung ke server");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="flex flex-col items-center justify-center min-h-[70vh]">
      <div className="w-full max-w-md bg-[var(--bg-secondary)] p-10 rounded-[2.5rem] shadow-2xl border border-[var(--border-color)] relative overflow-hidden">
        <div className="absolute top-0 right-0 w-32 h-32 bg-amber-500/10 rounded-bl-[100%]"></div>
        
        <div className="text-center mb-10 relative z-10">
          <div className="h-20 w-20 bg-amber-500/10 rounded-3xl flex items-center justify-center mx-auto mb-6 border border-amber-500/20 shadow-inner">
            <svg xmlns="http://www.w3.org/2000/svg" className="h-10 w-10 text-amber-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
            </svg>
          </div>
          <h1 className="text-3xl font-black text-[var(--text-primary)] tracking-tighter mb-2 uppercase">Ganti Password</h1>
          <p className="text-[var(--text-secondary)] font-semibold text-sm">Amankan akun anda dengan password baru</p>
        </div>

        {error && (
          <div className="mb-6 p-4 bg-red-500/10 border border-red-500/20 rounded-2xl text-red-500 text-sm font-bold text-center">
            {error}
          </div>
        )}

        <form onSubmit={handleChangePassword} className="space-y-4 relative z-10">
          <div className="space-y-2">
            <label className="text-[10px] font-black text-[var(--text-secondary)] uppercase tracking-widest ml-1">Password Lama</label>
            <input
              type="password"
              className="w-full bg-[var(--bg-primary)] border border-[var(--border-color)] p-4 rounded-2xl text-[var(--text-primary)] focus:outline-none focus:ring-2 focus:ring-amber-400 transition-all font-semibold"
              placeholder="••••••••"
              value={oldPassword}
              onChange={(e) => setOldPassword(e.target.value)}
              required
            />
          </div>

          <div className="space-y-2">
            <label className="text-[10px] font-black text-[var(--text-secondary)] uppercase tracking-widest ml-1">Password Baru</label>
            <input
              type="password"
              className="w-full bg-[var(--bg-primary)] border border-[var(--border-color)] p-4 rounded-2xl text-[var(--text-primary)] focus:outline-none focus:ring-2 focus:ring-amber-400 transition-all font-semibold"
              placeholder="••••••••"
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              required
            />
          </div>

          <div className="space-y-2">
            <label className="text-[10px] font-black text-[var(--text-secondary)] uppercase tracking-widest ml-1">Konfirmasi Password Baru</label>
            <input
              type="password"
              className="w-full bg-[var(--bg-primary)] border border-[var(--border-color)] p-4 rounded-2xl text-[var(--text-primary)] focus:outline-none focus:ring-2 focus:ring-amber-400 transition-all font-semibold"
              placeholder="••••••••"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              required
            />
          </div>

          <button
            type="submit"
            disabled={isLoading}
            className="w-full bg-amber-500 hover:bg-amber-600 text-white font-black p-5 rounded-2xl shadow-xl shadow-amber-500/25 hover:scale-[1.02] active:scale-95 transition-all text-sm uppercase tracking-[0.2em] mt-4 flex items-center justify-center space-x-2"
          >
            {isLoading ? (
              <span className="h-5 w-5 border-2 border-white border-t-transparent rounded-full animate-spin"></span>
            ) : (
              <span>Simpan Password</span>
            )}
          </button>
        </form>
      </div>
    </div>
  );
}
