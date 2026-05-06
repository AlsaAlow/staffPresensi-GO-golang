import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import API_BASE_URL from "../config";

export default function Login() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [loginMode, setLoginMode] = useState("user"); // "user" or "admin"
  const navigate = useNavigate();

  // [LOGIKA: PROSES LOGIN]
  // Memvalidasi email dan password ke server
  const handleLogin = async (e) => {
    e.preventDefault();
    setIsLoading(true);
    setError("");
    try {
      const response = await fetch(`${API_BASE_URL}/login`, {
        method: "POST",
        headers: { 
          "Content-Type": "application/json",
          "ngrok-skip-browser-warning": "true"
        },
        body: JSON.stringify({ email, password })
      });
      const data = await response.json();
      if (response.ok) {
        // Validasi tambahan: jika user memilih mode Admin tapi role di DB adalah 'user', beri peringatan (opsional)
        if (loginMode === "admin" && data.user.role !== "admin") {
          setError("Akun ini tidak memiliki hak akses Administrator.");
          setIsLoading(false);
          return;
        }

        localStorage.setItem("user", JSON.stringify(data.user));
        if (data.user.role === "admin") {
          navigate("/admin");
        } else {
          navigate("/dashboard");
        }
      } else {
        setError(data.error || "Email atau password salah");
      }
    } catch (err) {
      setError("Gagal terhubung ke server");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className={`min-h-screen flex items-center justify-center p-6 bg-gradient-to-br transition-all duration-700 ${
      loginMode === "admin" 
      ? "from-slate-800 via-slate-900 to-black" 
      : "from-indigo-600 via-purple-700 to-slate-900"
    } relative overflow-hidden`}>
      {/* Background Decorative Blobs */}
      <div className={`absolute top-[-10%] left-[-10%] w-96 h-96 rounded-full blur-[120px] animate-pulse transition-colors duration-700 ${
        loginMode === "admin" ? "bg-amber-500/20" : "bg-blue-500/30"
      }`}></div>
      <div className={`absolute bottom-[-10%] right-[-10%] w-96 h-96 rounded-full blur-[120px] animate-pulse transition-colors duration-700 ${
        loginMode === "admin" ? "bg-slate-500/20" : "bg-purple-500/30"
      }`}></div>

      <div className="w-full max-w-md glass p-10 rounded-[2.5rem] shadow-2xl relative z-10 border border-white/20">
        {/* Mode Selector (User / Admin) */}
        <div className="flex bg-black/20 p-1.5 rounded-2xl mb-8 backdrop-blur-md border border-white/5">
          <button 
            onClick={() => setLoginMode("user")}
            className={`flex-1 py-3 text-xs font-black uppercase tracking-widest rounded-xl transition-all ${
              loginMode === "user" ? "bg-white text-indigo-700 shadow-lg" : "text-white/60 hover:text-white"
            }`}
          >
            User
          </button>
          <button 
            onClick={() => setLoginMode("admin")}
            className={`flex-1 py-3 text-xs font-black uppercase tracking-widest rounded-xl transition-all ${
              loginMode === "admin" ? "bg-amber-500 text-black shadow-lg" : "text-white/60 hover:text-white"
            }`}
          >
            Admin
          </button>
        </div>

        <div className="text-center mb-10">
          <div className={`h-16 w-16 rounded-2xl flex items-center justify-center mx-auto mb-6 shadow-xl transform -rotate-6 transition-all duration-500 ${
            loginMode === "admin" ? "bg-amber-500" : "bg-gradient-to-tr from-white to-indigo-100"
          }`}>
            {loginMode === "admin" ? (
              <svg xmlns="http://www.w3.org/2000/svg" className="h-10 w-10 text-black" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
              </svg>
            ) : (
              <svg xmlns="http://www.w3.org/2000/svg" className="h-10 w-10 text-indigo-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" />
              </svg>
            )}
          </div>
          <h1 className="text-4xl font-black text-white tracking-tighter mb-2">
            {loginMode === "admin" ? "ADMIN PORTAL" : "SELAMAT DATANG"}
          </h1>
          <p className="text-white/40 text-xs font-bold uppercase tracking-widest">
            {loginMode === "admin" ? "Restricted Access Only" : "Presensi Online Unklab"}
          </p>
        </div>

        {error && (
          <div className="mb-6 p-4 bg-red-500/20 border border-red-500/30 rounded-2xl text-red-100 text-sm font-bold text-center animate-shake">
            {error}
          </div>
        )}

        <form onSubmit={handleLogin} className="space-y-5">
          <div className="space-y-2">
            <label className={`text-xs font-black uppercase tracking-widest ml-1 transition-colors ${
              loginMode === "admin" ? "text-amber-200" : "text-indigo-100"
            }`}>Email Address</label>
            <div className="relative">
               <span className={`absolute inset-y-0 left-0 pl-4 flex items-center transition-colors ${
                 loginMode === "admin" ? "text-amber-400" : "text-indigo-300"
               }`}>
                  <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 12a4 4 0 10-8 0 4 4 0 008 0zm0 0v1.5a2.5 2.5 0 005 0V12a9 9 0 10-9 9m4.5-1.206a8.959 8.959 0 01-4.5 1.206" /></svg>
               </span>
               <input
                 type="email"
                 className={`w-full bg-white/10 border border-white/10 p-4 pl-12 rounded-2xl text-white placeholder-white/20 focus:outline-none focus:ring-2 transition-all font-semibold ${
                   loginMode === "admin" ? "focus:ring-amber-500" : "focus:ring-indigo-400"
                 }`}
                 placeholder="nama@email.com"
                 value={email}
                 onChange={(e) => setEmail(e.target.value)}
                 required
               />
            </div>
          </div>

          <div className="space-y-2">
            <label className={`text-xs font-black uppercase tracking-widest ml-1 transition-colors ${
              loginMode === "admin" ? "text-amber-200" : "text-indigo-100"
            }`}>Secure Password</label>
            <div className="relative">
               <span className={`absolute inset-y-0 left-0 pl-4 flex items-center transition-colors ${
                 loginMode === "admin" ? "text-amber-400" : "text-indigo-300"
               }`}>
                  <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" /></svg>
               </span>
               <input
                 type="password"
                 className={`w-full bg-white/10 border border-white/10 p-4 pl-12 rounded-2xl text-white placeholder-white/20 focus:outline-none focus:ring-2 transition-all font-semibold ${
                   loginMode === "admin" ? "focus:ring-amber-500" : "focus:ring-indigo-400"
                 }`}
                 placeholder="••••••••"
                 value={password}
                 onChange={(e) => setPassword(e.target.value)}
                 required
               />
            </div>
          </div>

          <button
            type="submit"
            disabled={isLoading}
            className={`w-full font-black p-5 rounded-2xl shadow-xl hover:scale-[1.02] active:scale-95 transition-all text-sm uppercase tracking-[0.2em] mt-6 flex items-center justify-center space-x-2 ${
              loginMode === "admin" 
              ? "bg-amber-500 text-black hover:bg-amber-400" 
              : "bg-white text-indigo-700 hover:bg-indigo-50"
            }`}
          >
            {isLoading ? (
              <span className={`h-5 w-5 border-2 border-t-transparent rounded-full animate-spin ${
                loginMode === "admin" ? "border-black" : "border-indigo-700"
              }`}></span>
            ) : (
              <span>{loginMode === "admin" ? "Authorize & Enter" : "Masuk Sekarang"}</span>
            )}
          </button>
        </form>

      </div>
    </div>
  );
}