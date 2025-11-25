import React, { useRef, useState, useEffect, useCallback } from 'react';
import { X, RefreshCw, Zap } from 'lucide-react';

interface CameraProps {
  onCapture: (base64Image: string) => void;
  onClose: () => void;
}

const Camera: React.FC<CameraProps> = ({ onCapture, onClose }) => {
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [stream, setStream] = useState<MediaStream | null>(null);
  const [error, setError] = useState<string | null>(null);

  const startCamera = useCallback(async () => {
    try {
      const mediaStream = await navigator.mediaDevices.getUserMedia({
        video: { 
            facingMode: 'environment',
            width: { ideal: 1920 },
            height: { ideal: 1080 } 
        },
        audio: false,
      });
      setStream(mediaStream);
      if (videoRef.current) {
        videoRef.current.srcObject = mediaStream;
      }
      setError(null);
    } catch (err) {
      console.error("Error accessing camera:", err);
      setError("ไม่สามารถเข้าถึงกล้องได้ (Unable to access camera)");
    }
  }, []);

  useEffect(() => {
    startCamera();
    return () => {
      if (stream) {
        stream.getTracks().forEach(track => track.stop());
      }
    };
  }, []);

  const handleCapture = () => {
    if (videoRef.current && canvasRef.current) {
      const video = videoRef.current;
      const canvas = canvasRef.current;
      
      canvas.width = video.videoWidth;
      canvas.height = video.videoHeight;
      
      const context = canvas.getContext('2d');
      if (context) {
        context.drawImage(video, 0, 0, canvas.width, canvas.height);
        const dataUrl = canvas.toDataURL('image/jpeg', 0.9);
        onCapture(dataUrl);
      }
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-black flex flex-col">
      {error ? (
        <div className="flex-1 flex flex-col items-center justify-center p-6 text-center">
          <p className="mb-6 text-red-500 text-lg font-medium">{error}</p>
          <button 
            onClick={onClose}
            className="px-6 py-3 bg-slate-800 rounded-lg text-white font-medium"
          >
            ปิดหน้าต่าง (Close)
          </button>
        </div>
      ) : (
        <>
          {/* Top Bar */}
          <div className="h-16 bg-black flex items-center justify-between px-4 z-10 border-b border-white/10">
             <div className="flex items-center gap-2 text-patrol-500">
                <Zap size={20} fill="currentColor" />
                <span className="font-bold tracking-wider text-sm">SCAN MODE</span>
             </div>
             <button onClick={onClose} className="p-2 text-white/70 hover:text-white transition-colors">
               <X size={24} />
             </button>
          </div>

          {/* Viewfinder */}
          <div className="flex-1 relative bg-black overflow-hidden group">
             <video 
              ref={videoRef} 
              autoPlay 
              playsInline 
              className="absolute w-full h-full object-cover opacity-90"
            />
            
            {/* Professional Overlay */}
            <div className="absolute inset-0 pointer-events-none">
                {/* Corners */}
                <div className="absolute top-8 left-8 w-12 h-12 border-t-4 border-l-4 border-patrol-500/80 rounded-tl-lg shadow-sm"></div>
                <div className="absolute top-8 right-8 w-12 h-12 border-t-4 border-r-4 border-patrol-500/80 rounded-tr-lg shadow-sm"></div>
                <div className="absolute bottom-8 left-8 w-12 h-12 border-b-4 border-l-4 border-patrol-500/80 rounded-bl-lg shadow-sm"></div>
                <div className="absolute bottom-8 right-8 w-12 h-12 border-b-4 border-r-4 border-patrol-500/80 rounded-br-lg shadow-sm"></div>
                
                {/* Center Reticle */}
                <div className="absolute inset-0 flex items-center justify-center opacity-40">
                    <div className="w-16 h-0.5 bg-white"></div>
                    <div className="h-16 w-0.5 bg-white absolute"></div>
                </div>

                {/* Status Text */}
                <div className="absolute bottom-12 left-0 right-0 text-center">
                    <span className="bg-black/60 text-white/90 px-4 py-1.5 rounded-full text-xs font-mono backdrop-blur-md border border-white/10 tracking-widest uppercase">
                        Align Object
                    </span>
                </div>
            </div>
          </div>

          {/* Controls */}
          <div className="h-32 bg-black/90 backdrop-blur-lg flex items-center justify-around px-8 pb-4">
             <button 
              onClick={() => {
                if(stream) {
                   stream.getTracks().forEach(t => t.stop());
                   startCamera();
                }
              }}
              className="p-4 rounded-full bg-slate-800 text-slate-400 hover:text-white hover:bg-slate-700 transition-all"
             >
               <RefreshCw size={20} />
             </button>

             <button 
              onClick={handleCapture}
              className="w-20 h-20 rounded-full border-4 border-white/20 p-1 flex items-center justify-center group active:scale-95 transition-all"
             >
               <div className="w-full h-full bg-white rounded-full group-hover:bg-patrol-500 transition-colors shadow-[0_0_20px_rgba(255,255,255,0.3)]"></div>
             </button>
             
             <div className="w-12 h-12"></div> {/* Spacer to center the shutter button */}
          </div>
          <canvas ref={canvasRef} className="hidden" />
        </>
      )}
    </div>
  );
};

export default Camera;