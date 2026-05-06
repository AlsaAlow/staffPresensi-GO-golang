import { useState, useEffect } from "react";
import { MapContainer, TileLayer, Marker, Circle, useMapEvents } from "react-leaflet";
import "leaflet/dist/leaflet.css";
import L from "leaflet";
import API_BASE_URL from "../../config";

// Fix for default Leaflet icon in React
delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon-2x.png",
  iconUrl: "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon.png",
  shadowUrl: "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-shadow.png",
});

function LocationPicker({ position, setPosition }) {
  useMapEvents({
    click(e) {
      setPosition(e.latlng);
    },
  });
  return position === null ? null : <Marker position={position} />;
}

export default function AdminSettings() {
  const [settings, setSettings] = useState({ lat: "-0.789275", lng: "113.921327", radius: "100", token_interval: "1", office_start: "07:00", office_late: "07:30" });
  const [mapCenter, setMapCenter] = useState([-0.789275, 113.921327]);
  const [mapZoom, setMapZoom] = useState(5);
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [message, setMessage] = useState({ text: "", type: "" });

  useEffect(() => {
    fetchSettings();
  }, []);

  const fetchSettings = async () => {
    try {
      const res = await fetch(`${API_BASE_URL}/settings/location`, {
        headers: { "ngrok-skip-browser-warning": "true" },
      });
      const data = await res.json();
      const loadedLat = data.lat || "-0.789275";
      const loadedLng = data.lng || "113.921327";
      setSettings({ 
        lat: loadedLat, 
        lng: loadedLng, 
        radius: data.radius || "100",
        token_interval: data.token_interval || "1",
        office_start: data.office_start || "07:00",
        office_late: data.office_late || "07:30"
      });
      setMapCenter([parseFloat(loadedLat), parseFloat(loadedLng)]);
      setMapZoom(16);
    } catch (err) {
      console.error(err);
    } finally {
      setIsLoading(false);
    }
  };

  const handleSaveLocation = async (e) => {
    e.preventDefault();
    setIsSaving(true);
    try {
      const res = await fetch(`${API_BASE_URL}/settings/location`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(settings),
      });
      if (res.ok) {
        showMsg("Lokasi kantor berhasil diperbarui!");
      } else {
        showMsg("Gagal menyimpan lokasi", "error");
      }
    } catch (err) {
      showMsg("Gagal terhubung ke server", "error");
    } finally {
      setIsSaving(false);
    }
  };

  const showMsg = (text, type = "success") => {
    setMessage({ text, type });
    setTimeout(() => setMessage({ text: "", type: "" }), 3000);
  };

  const handleMapClick = (latlng) => {
    setSettings({ ...settings, lat: latlng.lat.toString(), lng: latlng.lng.toString() });
  };

  if (isLoading) {
    return (
      <div className="flex justify-center py-20">
        <div className="h-12 w-12 border-4 border-red-500 border-t-transparent rounded-full animate-spin"></div>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto space-y-8">
      {/* Toast Message */}
      {message.text && (
        <div className={`fixed top-6 right-6 z-50 px-6 py-4 rounded-2xl shadow-2xl font-bold text-sm animate-in slide-in-from-right duration-300 ${message.type === "error" ? "bg-red-500 text-white" : "bg-emerald-500 text-white"}`}>
          {message.text}
        </div>
      )}

      <div>
        <h1 className="text-3xl font-black text-[var(--text-primary)] tracking-tighter uppercase">Pengaturan Sistem</h1>
        <p className="text-[var(--text-secondary)] font-semibold">Konfigurasi parameter global aplikasi</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        {/* Geofencing Settings */}
        <div className="bg-[var(--bg-secondary)] p-8 rounded-[2rem] border border-[var(--border-color)] shadow-xl relative overflow-hidden group">
          <div className="absolute top-0 right-0 w-32 h-32 bg-red-500 opacity-[0.03] group-hover:opacity-[0.06] transition-opacity rounded-bl-[100%]"></div>
          
          <div className="flex items-center space-x-4 mb-8">
            <div className="h-12 w-12 bg-red-500/10 rounded-2xl flex items-center justify-center border border-red-500/20">
              <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 text-red-500" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" /><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" /></svg>
            </div>
            <div>
              <h3 className="text-lg font-black text-[var(--text-primary)] tracking-tight">Lokasi Kantor</h3>
              <p className="text-xs text-[var(--text-secondary)] font-bold uppercase tracking-widest">Geofencing & Radius</p>
            </div>
          </div>

          <form onSubmit={handleSaveLocation} className="space-y-4">
            <div className="space-y-2">
              <label className="text-[10px] font-black text-[var(--text-secondary)] uppercase tracking-widest ml-1">Latitude</label>
              <input 
                type="text" 
                className="w-full bg-[var(--bg-primary)] border border-[var(--border-color)] p-4 rounded-2xl text-[var(--text-primary)] focus:outline-none focus:ring-2 focus:ring-red-400 font-semibold transition-all" 
                value={settings.lat} 
                onChange={(e) => setSettings({...settings, lat: e.target.value})} 
                placeholder="Contoh: 1.417430"
                required 
              />
            </div>
            <div className="space-y-2">
              <label className="text-[10px] font-black text-[var(--text-secondary)] uppercase tracking-widest ml-1">Longitude</label>
              <input 
                type="text" 
                className="w-full bg-[var(--bg-primary)] border border-[var(--border-color)] p-4 rounded-2xl text-[var(--text-primary)] focus:outline-none focus:ring-2 focus:ring-red-400 font-semibold transition-all" 
                value={settings.lng} 
                onChange={(e) => setSettings({...settings, lng: e.target.value})} 
                placeholder="Contoh: 124.982991"
                required 
              />
            </div>
            <div className="space-y-2">
              <label className="text-[10px] font-black text-[var(--text-secondary)] uppercase tracking-widest ml-1">Radius Presensi (Meter)</label>
              <input 
                type="number" 
                className="w-full bg-[var(--bg-primary)] border border-[var(--border-color)] p-4 rounded-2xl text-[var(--text-primary)] focus:outline-none focus:ring-2 focus:ring-red-400 font-semibold transition-all" 
                value={settings.radius} 
                onChange={(e) => setSettings({...settings, radius: e.target.value})} 
                placeholder="Contoh: 100"
                required 
              />
            </div>

            <div className="space-y-2">
              <label className="text-[10px] font-black text-[var(--text-secondary)] uppercase tracking-widest ml-1">Interval Ganti Token (Menit)</label>
              <input 
                type="number" 
                className="w-full bg-[var(--bg-primary)] border border-[var(--border-color)] p-4 rounded-2xl text-[var(--text-primary)] focus:outline-none focus:ring-2 focus:ring-red-400 font-semibold transition-all" 
                value={settings.token_interval} 
                onChange={(e) => setSettings({...settings, token_interval: e.target.value})} 
                placeholder="Contoh: 1"
                min="1"
                max="60"
                required 
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <label className="text-[10px] font-black text-[var(--text-secondary)] uppercase tracking-widest ml-1">Jam Mulai Masuk</label>
                <input 
                  type="time" 
                  className="w-full bg-[var(--bg-primary)] border border-[var(--border-color)] p-4 rounded-2xl text-[var(--text-primary)] focus:outline-none focus:ring-2 focus:ring-red-400 font-semibold transition-all" 
                  value={settings.office_start} 
                  onChange={(e) => setSettings({...settings, office_start: e.target.value})} 
                  required 
                />
              </div>
              <div className="space-y-2">
                <label className="text-[10px] font-black text-[var(--text-secondary)] uppercase tracking-widest ml-1">Batas Terlambat</label>
                <input 
                  type="time" 
                  className="w-full bg-[var(--bg-primary)] border border-[var(--border-color)] p-4 rounded-2xl text-[var(--text-primary)] focus:outline-none focus:ring-2 focus:ring-red-400 font-semibold transition-all" 
                  value={settings.office_late} 
                  onChange={(e) => setSettings({...settings, office_late: e.target.value})} 
                  required 
                />
              </div>
            </div>
            <p className="text-[9px] text-[var(--text-secondary)] font-bold italic ml-1">Contoh: Mulai 07:00, Batas 07:30. Lewat 07:30 otomatis "Terlambat".</p>
            
            <div className="pt-4">
              <button 
                type="submit" 
                disabled={isSaving}
                className="w-full py-4 bg-red-500 text-white rounded-2xl font-black text-sm uppercase tracking-widest shadow-lg shadow-red-500/25 hover:scale-[1.02] active:scale-95 transition-all flex items-center justify-center space-x-2"
              >
                {isSaving ? (
                  <span className="h-5 w-5 border-2 border-white border-t-transparent rounded-full animate-spin"></span>
                ) : (
                  <>
                    <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" /></svg>
                    <span>Simpan Perubahan</span>
                  </>
                )}
              </button>
            </div>
          </form>
        </div>

        {/* Interactive Map */}
        <div className="bg-[var(--bg-secondary)] rounded-[2rem] border border-[var(--border-color)] flex flex-col overflow-hidden shadow-xl min-h-[400px] z-10 relative">
           <div className="p-4 bg-[var(--bg-primary)] border-b border-[var(--border-color)] flex justify-between items-center z-20">
             <h3 className="text-sm font-black text-[var(--text-primary)] uppercase tracking-widest">Pilih Lokasi di Peta</h3>
             <span className="text-[10px] bg-red-500/10 text-red-500 px-2 py-1 rounded-md font-bold">Admin Only</span>
           </div>
           <div className="flex-1 relative z-10">
             <MapContainer center={mapCenter} zoom={mapZoom} style={{ height: "100%", width: "100%", minHeight: "350px" }}>
               <TileLayer
                 url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                 attribution='&copy; OpenStreetMap'
               />
               <LocationPicker 
                 position={{ lat: parseFloat(settings.lat || 0), lng: parseFloat(settings.lng || 0) }} 
                 setPosition={handleMapClick} 
               />
               <Circle 
                 center={{ lat: parseFloat(settings.lat || 0), lng: parseFloat(settings.lng || 0) }} 
                 radius={parseFloat(settings.radius || 100)} 
                 pathOptions={{ color: 'red', fillColor: '#ef4444', fillOpacity: 0.2 }}
               />
             </MapContainer>
           </div>
        </div>
      </div>


      {/* Database Maintenance Card */}
      <div className="bg-gradient-to-r from-slate-800 to-slate-900 p-8 rounded-[2rem] border border-white/5 shadow-2xl text-white relative overflow-hidden">
        <div className="absolute top-0 left-0 w-full h-full bg-[url('https://www.transparenttextures.com/patterns/carbon-fibre.png')] opacity-10"></div>
        <div className="relative z-10 flex flex-col md:flex-row items-center justify-between gap-6">
           <div className="flex items-center space-x-6">
              <div className="h-16 w-16 bg-white/10 backdrop-blur-md rounded-2xl flex items-center justify-center border border-white/10 shadow-inner">
                 <svg xmlns="http://www.w3.org/2000/svg" className="h-8 w-8 text-amber-400" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 7v10c0 2.21 3.582 4 8 4s8-1.79 8-4V7M4 7c0 2.21 3.582 4 8 4s8-1.79 8-4M4 7c0-2.21 3.582-4 8-4s8 1.79 8 4m0 5c0 2.21-3.582 4-8 4s-8-1.79-8-4" /></svg>
              </div>
              <div>
                 <h3 className="text-xl font-black tracking-tight">Database & Maintenance</h3>
                 <p className="text-slate-400 text-sm font-medium">Backup data, bersihkan logs, atau reset sistem secara menyeluruh.</p>
              </div>
           </div>
           <div className="flex gap-3">
              <button className="px-6 py-3 bg-white/5 border border-white/10 rounded-xl font-bold text-xs hover:bg-white/10 transition-all">Download Backup</button>
              <button className="px-6 py-3 bg-red-500/20 border border-red-500/30 text-red-400 rounded-xl font-bold text-xs hover:bg-red-500/30 transition-all">Reset Logs</button>
           </div>
        </div>
      </div>
    </div>
  );
}
