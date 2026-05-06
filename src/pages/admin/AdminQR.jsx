import { useState, useEffect, useRef } from "react";
import { QRCodeCanvas } from "qrcode.react";
import API_BASE_URL from "../../config";

export default function AdminQR() {
  const [token, setToken] = useState("------");
  const [timeLeft, setTimeLeft] = useState(0);
  const [rotationInterval, setRotationInterval] = useState(60);
  const [isLoading, setIsLoading] = useState(true);
  const [showManualCode, setShowManualCode] = useState(false);
  const qrRef = useRef(null);

  const downloadQRCode = () => {
    const canvas = qrRef.current.querySelector("canvas");
    if (canvas) {
      const pngUrl = canvas.toDataURL("image/png").replace("image/png", "image/octet-stream");
      let downloadLink = document.createElement("a");
      downloadLink.href = pngUrl;
      downloadLink.download = `QR_Presensi_${token}.png`;
      document.body.appendChild(downloadLink);
      downloadLink.click();
      document.body.removeChild(downloadLink);
    }
  };

  const fetchToken = async () => {
    try {
      const res = await fetch(`${API_BASE_URL}/token`, { headers: { "ngrok-skip-browser-warning": "true" } });
      const data = await res.json();
      if (data.token) {
        setToken(data.token);
      }
      if (data.interval_secs) {
        setRotationInterval(data.interval_secs);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchToken();
    const timer = setInterval(() => {
      const interval = rotationInterval || 60;
      const remaining = interval - (Math.floor(Date.now() / 1000) % interval);
      setTimeLeft(remaining);
      if (remaining === interval) fetchToken();
    }, 1000);
    return () => clearInterval(timer);
  }, [rotationInterval]);

  if (isLoading) {
    return (
      <div className="flex justify-center py-20">
        <div className="h-12 w-12 border-4 border-indigo-500 border-t-transparent rounded-full animate-spin"></div>
      </div>
    );
  }

  return (
    <div className="flex flex-col items-center max-w-2xl mx-auto py-10">
      <div className="text-center mb-10">
        <h1 className="text-4xl font-black text-[var(--text-primary)] tracking-tighter uppercase mb-2">QR Code Presensi</h1>
        <p className="text-[var(--text-secondary)] font-semibold text-lg">Tampilkan QR Code ini agar dapat di-scan oleh mahasiswa</p>
      </div>

      <div className="bg-[var(--bg-secondary)] p-12 rounded-[3rem] border border-[var(--border-color)] shadow-2xl relative overflow-hidden flex flex-col items-center">
        {/* Radar Effect Background */}
        <div className="absolute inset-0 flex items-center justify-center opacity-[0.03] pointer-events-none">
          <div className="w-[150%] h-[150%] rounded-full border-4 border-indigo-500 animate-[spin_10s_linear_infinite] border-t-transparent"></div>
        </div>

        <div className="bg-white p-6 rounded-3xl shadow-xl relative z-10 mb-4 border-4 border-indigo-100" ref={qrRef}>
          <QRCodeCanvas 
            value={token} 
            size={300} 
            level="H"
            includeMargin={true}
            bgColor="#ffffff"
            fgColor="#1e1b4b" // indigo-950
          />
        </div>

        <button 
          onClick={downloadQRCode}
          className="relative z-10 mb-8 px-6 py-2 bg-indigo-100 text-indigo-700 font-bold rounded-xl text-sm flex items-center space-x-2 hover:bg-indigo-200 transition-colors"
        >
          <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" /></svg>
          <span>Unduh QR Code</span>
        </button>

        <div className="text-center relative z-10">
          <p className="text-indigo-500 text-xs font-black uppercase tracking-[0.3em] mb-4">Kode Manual (Opsional)</p>
          
          <div className="min-h-[80px] flex items-center justify-center mb-6">
            {!showManualCode ? (
              <button 
                onClick={() => setShowManualCode(true)}
                className="px-6 py-3 bg-[var(--bg-primary)] border border-indigo-500/30 text-indigo-500 font-bold rounded-xl hover:bg-indigo-500/10 transition-all text-sm uppercase tracking-widest flex items-center space-x-2"
              >
                <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" /><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" /></svg>
                <span>Tampilkan Kode Manual</span>
              </button>
            ) : (
              <div className="flex flex-col items-center">
                <div className="text-7xl font-black text-[var(--text-primary)] tracking-[0.2em] font-mono drop-shadow-md cursor-pointer hover:opacity-80 transition-opacity" onClick={() => setShowManualCode(false)} title="Klik untuk menyembunyikan">
                  {token}
                </div>
                <p className="text-[10px] text-[var(--text-secondary)] mt-2 italic">Klik kode untuk menyembunyikan kembali</p>
              </div>
            )}
          </div>
          
          <div className="inline-flex items-center space-x-3 bg-red-500/10 px-6 py-3 rounded-full border border-red-500/20">
            <span className="w-3 h-3 bg-red-500 rounded-full animate-pulse"></span>
            <span className="text-red-500 font-mono font-black tracking-widest text-lg">
              REFRESH DALAM: {Math.floor(timeLeft/60).toString().padStart(2,"0")}:{(timeLeft%60).toString().padStart(2,"0")}
            </span>
          </div>
        </div>
      </div>
      
      <p className="mt-8 text-center text-sm font-bold text-[var(--text-secondary)] max-w-md">
        Mahasiswa dapat melakukan check-in dan check-out dengan memindai QR Code di atas menggunakan aplikasi Presensi.
      </p>
    </div>
  );
}
