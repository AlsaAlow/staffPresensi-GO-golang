import { useState } from "react";
import { useNavigate } from "react-router-dom";
import API_BASE_URL from "../config";
import QRScanner from "../components/QRScanner";

function getDistance(lat1, lon1, lat2, lon2) {
  const R = 6371e3;
  const p1 = lat1 * Math.PI / 180;
  const p2 = lat2 * Math.PI / 180;
  const dp = (lat2 - lat1) * Math.PI / 180;
  const dl = (lon2 - lon1) * Math.PI / 180;
  const a = Math.sin(dp / 2) * Math.sin(dp / 2) + Math.cos(p1) * Math.cos(p2) * Math.sin(dl / 2) * Math.sin(dl / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return R * c;
}

export default function CheckOut() {
  const [code, setCode] = useState("");
  const [error, setError] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [activeTab, setActiveTab] = useState("manual");
  const navigate = useNavigate();
  const user = JSON.parse(localStorage.getItem("user"));

  // [LOGIKA: PROSES KONFIRMASI KELUAR]
  // Mengirim token ke server untuk mengakhiri sesi absen
  const handleCheckOut = async (eOrCode) => {
    let codeToSubmit = code;
    if (typeof eOrCode === 'string') {
      codeToSubmit = eOrCode;
    } else if (eOrCode && eOrCode.preventDefault) {
      eOrCode.preventDefault();
    }

    setIsLoading(true);
    setError("");

    if (!navigator.geolocation) {
      setError("GPS tidak didukung di perangkat ini.");
      setIsLoading(false);
      return;
    }

    try {
      // 1. Ambil lokasi kantor terbaru dan radius
      const locRes = await fetch(`${API_BASE_URL}/settings/location`, { headers: { "ngrok-skip-browser-warning": "true" } });
      const locData = await locRes.json();
      const officeLat = parseFloat(locData.lat);
      const officeLng = parseFloat(locData.lng);
      const maxRadius = parseInt(locData.radius) || 100;

      // 2. Dapatkan lokasi user
      navigator.geolocation.getCurrentPosition(async (position) => {
        const { latitude, longitude } = position.coords;
        const dist = getDistance(officeLat, officeLng, latitude, longitude);

        if (dist > maxRadius) {
          setError(`Anda berada di luar area kantor! Jarak: ${Math.round(dist)}m (Maksimal: ${maxRadius}m)`);
          setIsLoading(false);
          return;
        }

        // 3. Lanjut Check-out Jika Jarak Aman
        try {
          const response = await fetch(`${API_BASE_URL}/checkout`, {
            method: "POST",
            headers: { 
              "Content-Type": "application/json",
              "ngrok-skip-browser-warning": "true"
            },
            body: JSON.stringify({ user_id: user.id, code: codeToSubmit })
          });
          const data = await response.json();
          if (response.ok) {
            alert("Check-Out Berhasil!");
            navigate("/dashboard");
          } else {
            setError(data.error || "Gagal melakukan check-out");
          }
        } catch (err) {
          setError("Gagal terhubung ke server");
        } finally {
          setIsLoading(false);
        }
      }, (geoErr) => {
        setError("Gagal mendapatkan lokasi GPS. Pastikan izin lokasi aktif.");
        setIsLoading(false);
      }, { enableHighAccuracy: true, timeout: 10000 });

    } catch (err) {
      setError("Gagal mengambil data lokasi kantor");
      setIsLoading(false);
    }
  };

  return (
    <div className="flex flex-col items-center justify-center min-h-[70vh]">
      <div className="w-full max-w-md bg-[var(--bg-secondary)] p-10 rounded-[2.5rem] shadow-2xl border border-[var(--border-color)] relative overflow-hidden">
        {/* Decorative background element */}
        <div className="absolute top-0 right-0 w-32 h-32 bg-rose-500/10 rounded-bl-[100%]"></div>
        
        <div className="text-center mb-10 relative z-10">
          <div className="h-20 w-20 bg-rose-500/10 rounded-3xl flex items-center justify-center mx-auto mb-6 border border-rose-500/20 shadow-inner">
            <svg xmlns="http://www.w3.org/2000/svg" className="h-10 w-10 text-rose-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
            </svg>
          </div>
          <h1 className="text-3xl font-black text-[var(--text-primary)] tracking-tighter mb-2 uppercase">Absensi Keluar</h1>
          <p className="text-[var(--text-secondary)] font-semibold text-sm">Selesaikan tugas anda hari ini</p>
        </div>

        {error && (
          <div className="mb-6 p-4 bg-red-500/10 border border-red-500/20 rounded-2xl text-red-500 text-sm font-bold text-center">
            {error}
          </div>
        )}

        <div className="flex bg-[var(--bg-primary)] p-1 rounded-xl mb-6 relative z-10 border border-[var(--border-color)]">
          <button 
            className={`flex-1 py-3 text-xs font-black uppercase tracking-widest rounded-lg transition-all ${activeTab === 'manual' ? 'bg-rose-500 text-white shadow-md' : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'}`}
            onClick={() => setActiveTab('manual')}
          >
            Input Manual
          </button>
          <button 
            className={`flex-1 py-3 text-xs font-black uppercase tracking-widest rounded-lg transition-all ${activeTab === 'qr' ? 'bg-rose-500 text-white shadow-md' : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'}`}
            onClick={() => setActiveTab('qr')}
          >
            Scan QR
          </button>
        </div>

        {activeTab === 'manual' ? (
          <form onSubmit={handleCheckOut} className="space-y-6 relative z-10 animate-in slide-in-from-left-2 duration-300">
            <div className="space-y-3 text-center">
              <label className="text-[10px] font-black text-[var(--text-secondary)] uppercase tracking-[0.3em]">Kode Token Keluar</label>
              <input
                type="text"
                className="w-full bg-[var(--bg-primary)] border-2 border-[var(--border-color)] p-5 rounded-2xl text-center text-4xl font-black font-mono text-[var(--text-primary)] placeholder-gray-300 dark:placeholder-gray-700 focus:outline-none focus:border-rose-500 focus:ring-4 focus:ring-rose-500/10 transition-all tracking-[0.5em]"
                placeholder="XXXXXX"
                maxLength={6}
                value={code}
                onChange={(e) => setCode(e.target.value.toUpperCase())}
                required
              />
            </div>

            <button
              type="submit"
              disabled={isLoading}
              className="w-full bg-gradient-to-r from-rose-600 to-pink-600 hover:from-rose-700 hover:to-pink-700 text-white font-black p-5 rounded-2xl shadow-xl shadow-rose-500/25 hover:scale-[1.02] active:scale-95 transition-all text-sm uppercase tracking-[0.2em] flex items-center justify-center space-x-2"
            >
              {isLoading ? (
                <span className="h-5 w-5 border-2 border-white border-t-transparent rounded-full animate-spin"></span>
              ) : (
                <span>Konfirmasi Keluar</span>
              )}
            </button>
          </form>
        ) : (
          <div className="space-y-6 relative z-10 animate-in slide-in-from-right-2 duration-300">
            <QRScanner onScanSuccess={(text) => {
              const scannedCode = text.toUpperCase();
              setCode(scannedCode);
              handleCheckOut(scannedCode);
            }} />
          </div>
        )}
      </div>

    </div>
  );
}