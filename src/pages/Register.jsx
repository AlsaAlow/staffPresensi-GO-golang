import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import API_BASE_URL from "../config";

export default function Register() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [role, setRole] = useState("user");
  const [error, setError] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const navigate = useNavigate();

  const handleRegister = async (e) => {
    e.preventDefault();
    setIsLoading(true);
    setError("");
    try {
      const response = await fetch(`${API_BASE_URL}/register`, {
        method: "POST",
        headers: { 
          "Content-Type": "application/json",
          "ngrok-skip-browser-warning": "true"
        },
        body: JSON.stringify({ name, email, password, role })
      });
      const data = await response.json();
      if (response.ok) {
        alert("Pendaftaran Berhasil! Silakan Login.");
        navigate("/");
      } else {
        setError(data.error || "Gagal melakukan pendaftaran");
      }
    } catch (err) {
      setError("Gagal terhubung ke server");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-6 bg-gradient-to-br from-purple-600 via-indigo-700 to-slate-900 relative overflow-hidden">
      {/* Background Decorative Blobs */}
      <div className="absolute top-[-10%] right-[-10%] w-96 h-96 bg-indigo-500/30 rounded-full blur-[120px] animate-pulse"></div>
      <div className="absolute bottom-[-10%] left-[-10%] w-96 h-96 bg-blue-500/30 rounded-full blur-[120px] animate-pulse"></div>

      <div className="w-full max-w-md glass p-10 rounded-[2.5rem] shadow-2xl relative z-10 border border-white/20">
        <div className="text-center mb-10">
          <div className="h-16 w-16 bg-gradient-to-tr from-white to-purple-100 rounded-2xl flex items-center justify-center mx-auto mb-6 shadow-xl transform rotate-6">
            <svg xmlns="http://www.w3.org/2000/svg" className="h-10 w-10 text-purple-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" />
            </svg>
          </div>
          <h1 className="text-4xl font-black text-white tracking-tighter mb-2">BUAT AKUN</h1>
        </div>

        {error && (
          <div className="mb-6 p-4 bg-red-500/20 border border-red-500/30 rounded-2xl text-red-100 text-sm font-bold text-center animate-shake">
            {error}
          </div>
        )}

        <form onSubmit={handleRegister} className="space-y-4">
          <div className="space-y-2">
            <label className="text-xs font-black text-purple-100 uppercase tracking-widest ml-1">Full Name</label>
            <div className="relative">
               <span className="absolute inset-y-0 left-0 pl-4 flex items-center text-purple-300">
                  <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" /></svg>
               </span>
               <input
                 type="text"
                 className="w-full bg-white/10 border border-white/10 p-4 pl-12 rounded-2xl text-white placeholder-purple-200/40 focus:outline-none focus:ring-2 focus:ring-purple-400 transition-all font-semibold"
                 placeholder="John Doe"
                 value={name}
                 onChange={(e) => setName(e.target.value)}
                 required
               />
            </div>
          </div>

          <div className="space-y-2">
            <label className="text-xs font-black text-purple-100 uppercase tracking-widest ml-1">Email Address</label>
            <div className="relative">
               <span className="absolute inset-y-0 left-0 pl-4 flex items-center text-purple-300">
                  <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 12a4 4 0 10-8 0 4 4 0 008 0zm0 0v1.5a2.5 2.5 0 005 0V12a9 9 0 10-9 9m4.5-1.206a8.959 8.959 0 01-4.5 1.206" /></svg>
               </span>
               <input
                 type="email"
                 className="w-full bg-white/10 border border-white/10 p-4 pl-12 rounded-2xl text-white placeholder-purple-200/40 focus:outline-none focus:ring-2 focus:ring-purple-400 transition-all font-semibold"
                 placeholder="nama@email.com"
                 value={email}
                 onChange={(e) => setEmail(e.target.value)}
                 required
               />
            </div>
          </div>

          <div className="space-y-2">
            <label className="text-xs font-black text-purple-100 uppercase tracking-widest ml-1">Secure Password</label>
            <div className="relative">
               <span className="absolute inset-y-0 left-0 pl-4 flex items-center text-purple-300">
                  <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" /></svg>
               </span>
               <input
                 type="password"
                 className="w-full bg-white/10 border border-white/10 p-4 pl-12 rounded-2xl text-white placeholder-purple-200/40 focus:outline-none focus:ring-2 focus:ring-purple-400 transition-all font-semibold"
                 placeholder="••••••••"
                 value={password}
                 onChange={(e) => setPassword(e.target.value)}
                 required
               />
            </div>
          </div>

          <div className="space-y-2">
            <label className="text-xs font-black text-purple-100 uppercase tracking-widest ml-1">Daftar Sebagai</label>
            <div className="relative">
               <span className="absolute inset-y-0 left-0 pl-4 flex items-center text-purple-300">
                  <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" /></svg>
               </span>
               <select
                 className="w-full bg-white/10 border border-white/10 p-4 pl-12 rounded-2xl text-white focus:outline-none focus:ring-2 focus:ring-purple-400 transition-all font-semibold appearance-none"
                 value={role}
                 onChange={(e) => setRole(e.target.value)}
               >
                 <option value="user" className="text-gray-900">User (Mahasiswa / Dosen)</option>
                 <option value="admin" className="text-gray-900">Admin</option>
               </select>
               <span className="absolute inset-y-0 right-0 pr-4 flex items-center pointer-events-none text-purple-300">
                  <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" /></svg>
               </span>
            </div>
          </div>

          <button
            type="submit"
            disabled={isLoading}
            className="w-full bg-white text-purple-700 font-black p-5 rounded-2xl shadow-xl hover:scale-[1.02] active:scale-95 transition-all text-sm uppercase tracking-[0.2em] mt-6 flex items-center justify-center space-x-2"
          >
            {isLoading ? (
              <span className="h-5 w-5 border-2 border-purple-700 border-t-transparent rounded-full animate-spin"></span>
            ) : (
              <span>Daftar Sekarang</span>
            )}
          </button>
        </form>

        <div className="mt-10 text-center">
          <p className="text-purple-200/60 font-semibold text-sm">
            Sudah punya akun?{" "}
            <Link to="/" className="text-white font-black hover:underline underline-offset-4 decoration-2">
              Login di Sini
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
