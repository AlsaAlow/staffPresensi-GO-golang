import { useEffect, useRef, useState } from 'react';
import { Html5Qrcode } from 'html5-qrcode';

export default function QRScanner({ onScanSuccess, onScanError }) {
  const [cameras, setCameras] = useState([]);
  const [activeCameraId, setActiveCameraId] = useState("");
  const [isScanning, setIsScanning] = useState(false);
  const scannerRef = useRef(null);

  useEffect(() => {
    // Get list of cameras
    Html5Qrcode.getCameras().then(devices => {
      if (devices && devices.length) {
        setCameras(devices);
        // Default to back camera if available
        const backCamera = devices.find(d => d.label.toLowerCase().includes('back'));
        setActiveCameraId(backCamera ? backCamera.id : devices[0].id);
      }
    }).catch(err => {
      console.error("Error getting cameras", err);
    });

    return () => {
      stopScanner();
    };
  }, []);

  useEffect(() => {
    if (isScanning && activeCameraId) {
      // Ensure the DOM has updated before starting the scanner
      const timer = setTimeout(() => {
        if (!scannerRef.current) {
          scannerRef.current = new Html5Qrcode("reader");
        }
        
        scannerRef.current.start(
          activeCameraId,
          {
            fps: 10,
            qrbox: { width: 250, height: 250 }
          },
          (decodedText) => {
            stopScanner();
            if (onScanSuccess) onScanSuccess(decodedText);
          },
          (errorMessage) => {
            if (onScanError) onScanError(errorMessage);
          }
        ).catch(err => {
          console.error("Failed to start scanner", err);
          setIsScanning(false);
        });
      }, 100);

      return () => clearTimeout(timer);
    }
  }, [isScanning, activeCameraId]);

  const startScanner = () => {
    if (!activeCameraId) {
      alert("Tidak ada kamera yang ditemukan. Pastikan Anda telah memberikan izin.");
      return;
    }
    setIsScanning(true);
  };

  const stopScanner = () => {
    if (scannerRef.current && scannerRef.current.isScanning) {
      scannerRef.current.stop().then(() => {
        scannerRef.current.clear();
        setIsScanning(false);
      }).catch(err => {
        console.error("Failed to stop scanner", err);
        setIsScanning(false);
      });
    } else {
      setIsScanning(false);
    }
  };


  const handleCameraChange = (e) => {
    const newCameraId = e.target.value;
    setActiveCameraId(newCameraId);
    if (isScanning) {
      stopScanner();
      setTimeout(() => startScanner(), 500); // Restart with new camera
    }
  };

  return (
    <div className="flex flex-col items-center w-full">
      {!isScanning ? (
        <button 
          type="button"
          onClick={startScanner}
          className="w-full bg-slate-800 text-white p-4 rounded-2xl font-bold uppercase tracking-widest text-xs shadow-lg hover:bg-slate-700 transition-all flex items-center justify-center space-x-2"
        >
          <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 4a1 1 0 011-1h4a1 1 0 010 2H5v3a1 1 0 01-2 0V4zm14-1a1 1 0 011 1v3a1 1 0 01-2 0V5h-3a1 1 0 010-2h4zM4 17a1 1 0 012 0v3h3a1 1 0 010 2H5a1 1 0 01-1-1v-4zm15-1a1 1 0 011 1v4a1 1 0 01-1 1h-4a1 1 0 010-2h3v-3a1 1 0 011-1z" />
          </svg>
          <span>Buka Kamera QR</span>
        </button>
      ) : (
        <div className="w-full flex flex-col items-center space-y-4">
          <div id="reader" className="w-full max-w-sm rounded-2xl overflow-hidden border-2 border-blue-500 shadow-xl"></div>
          
          {cameras.length > 1 && (
            <select 
              value={activeCameraId} 
              onChange={handleCameraChange}
              className="bg-[var(--bg-primary)] border border-[var(--border-color)] text-[var(--text-primary)] rounded-xl p-3 w-full font-semibold text-sm"
            >
              {cameras.map(camera => (
                <option key={camera.id} value={camera.id}>
                  {camera.label || `Camera ${camera.id}`}
                </option>
              ))}
            </select>
          )}

          <button 
            type="button"
            onClick={stopScanner}
            className="w-full bg-red-500/10 text-red-500 border border-red-500/20 p-4 rounded-2xl font-bold uppercase tracking-widest text-xs hover:bg-red-500/20 transition-all"
          >
            Tutup Kamera
          </button>
        </div>
      )}
    </div>
  );
}
