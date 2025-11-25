import React, { useState } from 'react';
import { Camera as CameraIcon, Upload, Image as ImageIcon, Loader2, ShieldCheck, History, Bell, Save, Check, AlertCircle } from 'lucide-react';
import Camera from './components/Camera';
import AnalysisCard from './components/AnalysisCard';
import { analyzeInsulatorImage } from './services/geminiService';
import { saveToGoogleSheet } from './services/sheetService';
import { AnalysisResult, HistoryItem } from './types';

const generateId = () => Math.random().toString(36).substring(2, 9);

const App: React.FC = () => {
  const [isCameraOpen, setIsCameraOpen] = useState(false);
  const [currentImage, setCurrentImage] = useState<string | null>(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [result, setResult] = useState<AnalysisResult | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [history, setHistory] = useState<HistoryItem[]>([]);
  
  // Saving State
  const [isSaving, setIsSaving] = useState(false);
  const [saveStatus, setSaveStatus] = useState<'idle' | 'success' | 'error'>('idle');

  const handleImageSelect = async (base64Image: string) => {
    setCurrentImage(base64Image);
    setIsCameraOpen(false);
    setResult(null);
    setError(null);
    setSaveStatus('idle');
    await performAnalysis(base64Image);
  };

  const handleFileUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        const base64String = reader.result as string;
        handleImageSelect(base64String);
      };
      reader.readAsDataURL(file);
    }
  };

  const performAnalysis = async (imageData: string) => {
    setIsAnalyzing(true);
    try {
      const base64Content = imageData.split(',')[1];
      const mimeType = imageData.substring(imageData.indexOf(':') + 1, imageData.indexOf(';'));
      const analysis = await analyzeInsulatorImage(base64Content, mimeType);
      
      setResult(analysis);
      
      const newItem: HistoryItem = {
        ...analysis,
        id: generateId(),
        timestamp: Date.now(),
        imageUrl: imageData
      };
      setHistory(prev => [newItem, ...prev]);

    } catch (err) {
      console.error(err);
      setError("ไม่สามารถวิเคราะห์ภาพได้ กรุณาลองใหม่อีกครั้ง หรือตรวจสอบการเชื่อมต่ออินเทอร์เน็ต");
    } finally {
      setIsAnalyzing(false);
    }
  };

  const handleSaveReport = async () => {
    if (!result || !currentImage) return;

    setIsSaving(true);
    try {
      // Create a unique ID for this report if not already in history (it is, but let's grab the latest logic)
      const reportId = history[0]?.id || generateId();
      
      const success = await saveToGoogleSheet({
        ...result,
        id: reportId,
        imageUrl: currentImage
      });

      if (success) {
        setSaveStatus('success');
      } else {
        setSaveStatus('error');
      }
    } catch (e) {
      setSaveStatus('error');
    } finally {
      setIsSaving(false);
    }
  };

  const resetState = () => {
    setCurrentImage(null);
    setResult(null);
    setError(null);
    setSaveStatus('idle');
  };

  return (
    <div className="min-h-screen bg-slate-100 text-slate-800 font-sans pb-24">
      {/* Professional Header */}
      <nav className="sticky top-0 z-30 bg-slate-900 text-white shadow-lg border-b border-patrol-600">
        <div className="max-w-xl mx-auto px-4 h-16 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="bg-patrol-600 p-1.5 rounded-md shadow-lg shadow-patrol-900/50">
                <ShieldCheck className="w-5 h-5 text-white" />
            </div>
            <div>
                <h1 className="text-lg font-bold tracking-tight leading-none">PATROL AI</h1>
                <p className="text-[10px] text-slate-400 font-medium tracking-wider uppercase">Insulator Inspection Unit</p>
            </div>
          </div>
          <div className="flex items-center gap-3">
             <div className="relative">
                <Bell size={20} className="text-slate-400" />
                <span className="absolute top-0 right-0 w-2 h-2 bg-red-500 rounded-full border border-slate-900"></span>
             </div>
             <div className="w-8 h-8 bg-slate-800 rounded-full flex items-center justify-center border border-slate-700 text-xs font-bold text-slate-300">
                OP
             </div>
          </div>
        </div>
      </nav>

      <main className="max-w-xl mx-auto px-4 pt-6">
        
        {/* Main Interface */}
        {!currentImage ? (
          <div className="animate-fade-in space-y-8">
            
            {/* Welcome Section */}
            <div className="bg-white rounded-xl p-6 shadow-sm border border-slate-200 flex items-center justify-between">
                <div>
                   <p className="text-slate-500 text-xs font-bold uppercase tracking-wider mb-1">ยินดีต้อนรับ (Welcome)</p>
                   <h2 className="text-xl font-bold text-slate-800">เริ่มภารกิจการตรวจสอบ</h2>
                   <p className="text-sm text-slate-400 mt-1">System Ready • V.1.0.2</p>
                </div>
                <div className="h-12 w-12 bg-patrol-50 rounded-full flex items-center justify-center text-patrol-600 border border-patrol-100">
                   <ShieldCheck size={24} />
                </div>
            </div>

            {/* Action Grid */}
            <div className="grid grid-cols-2 gap-4">
              <button
                onClick={() => setIsCameraOpen(true)}
                className="col-span-2 flex items-center justify-between p-6 bg-gradient-to-br from-patrol-600 to-patrol-700 rounded-2xl shadow-lg shadow-patrol-200 hover:shadow-xl transition-all active:scale-[0.99] group"
              >
                <div className="flex flex-col items-start text-white">
                    <span className="font-bold text-lg mb-1 flex items-center gap-2">
                        <CameraIcon size={20} /> ถ่ายภาพตรวจสอบ
                    </span>
                    <span className="text-patrol-100 text-sm opacity-90">Open Camera Scanner</span>
                </div>
                <div className="w-12 h-12 bg-white/20 rounded-full flex items-center justify-center text-white backdrop-blur-sm group-hover:bg-white/30 transition-colors">
                    <CameraIcon size={24} />
                </div>
              </button>

              <div className="col-span-2 relative group">
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleFileUpload}
                  className="absolute inset-0 w-full h-full opacity-0 cursor-pointer z-20"
                />
                <div className="w-full flex items-center justify-center p-4 bg-white border-2 border-dashed border-slate-300 rounded-xl text-slate-600 font-semibold group-hover:bg-slate-50 group-hover:border-patrol-400 transition-all">
                   <Upload className="w-5 h-5 mr-2 text-slate-400 group-hover:text-patrol-500" />
                   อัปโหลดไฟล์ภาพ (Upload)
                </div>
              </div>
            </div>

            {/* Recent History */}
            {history.length > 0 && (
              <div className="pt-2">
                <div className="flex items-center justify-between mb-4 px-1">
                  <div className="flex items-center gap-2 text-slate-700 font-bold text-sm uppercase tracking-wide">
                    <History size={16} className="text-patrol-600" />
                    ประวัติการตรวจสอบล่าสุด
                  </div>
                </div>
                
                <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden divide-y divide-slate-100">
                  {history.slice(0, 5).map(item => (
                    <div key={item.id} className="p-3 flex items-center gap-4 hover:bg-slate-50 transition-colors">
                      <div className="relative">
                          <img src={item.imageUrl} alt="thumbnail" className="w-14 h-14 object-cover rounded-lg bg-slate-100 shadow-sm border border-slate-200" />
                          <div className={`absolute -bottom-1 -right-1 w-4 h-4 rounded-full border-2 border-white ${
                                item.status === 'Normal' ? 'bg-green-500' : 
                                item.status === 'Broken' ? 'bg-red-500' : 
                                item.status === 'Flashover' ? 'bg-orange-500' : 'bg-slate-400'
                            }`}></div>
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-bold text-slate-800 truncate">{item.status}</p>
                        <p className="text-xs text-slate-500 mt-0.5 truncate font-mono">{new Date(item.timestamp).toLocaleString('th-TH')}</p>
                      </div>
                      <div className="text-right px-2">
                          <div className="text-xs text-slate-400 font-bold uppercase mb-0.5">Score</div>
                          <span className="text-sm font-black text-slate-700">{item.confidenceScore}%</span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        ) : (
          /* Analysis View */
          <div className="animate-fade-in space-y-6">
            <div className="relative w-full bg-slate-900 rounded-2xl overflow-hidden shadow-2xl border border-slate-800 group">
              <div className="aspect-[4/3] relative">
                  <img 
                    src={currentImage} 
                    alt="Insulator" 
                    className={`w-full h-full object-contain bg-black/50 ${isAnalyzing ? 'scale-105 blur-sm' : ''} transition-all duration-700`}
                  />
              </div>
              
              <button 
                onClick={resetState}
                className="absolute top-4 right-4 p-2 bg-black/40 text-white rounded-full backdrop-blur-md hover:bg-red-500 hover:text-white transition-all border border-white/10 z-20"
              >
                <div className="sr-only">Close</div>
                <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M18 6 6 18"/><path d="m6 6 12 12"/></svg>
              </button>
              
              {isAnalyzing && (
                <div className="absolute inset-0 bg-black/60 backdrop-blur-sm flex flex-col items-center justify-center z-10">
                  <div className="relative">
                      <div className="w-16 h-16 border-4 border-patrol-500/30 border-t-patrol-500 rounded-full animate-spin"></div>
                      <div className="absolute inset-0 flex items-center justify-center">
                        <ShieldCheck className="w-6 h-6 text-patrol-500 animate-pulse" />
                      </div>
                  </div>
                  <p className="mt-4 text-white font-medium tracking-wide animate-pulse uppercase text-sm">Processing Data...</p>
                </div>
              )}
            </div>

            {error && (
               <div className="bg-red-50 text-red-700 p-4 rounded-xl border border-red-200 text-center shadow-sm">
                 <p className="font-medium text-sm">{error}</p>
                 <button onClick={() => performAnalysis(currentImage)} className="mt-3 text-xs font-bold bg-white px-4 py-2 rounded-lg border border-red-100 shadow-sm uppercase tracking-wide hover:bg-red-50">Retry Analysis</button>
               </div>
            )}

            {!isAnalyzing && result && (
              <>
                <AnalysisCard result={result} />
                
                <div className="flex gap-3">
                  <button 
                      onClick={handleSaveReport}
                      disabled={isSaving || saveStatus === 'success'}
                      className={`flex-1 py-4 text-white rounded-xl font-bold shadow-lg active:scale-[0.98] transition-all flex items-center justify-center gap-2 border ${
                        saveStatus === 'success' 
                        ? 'bg-green-600 border-green-500 opacity-100 cursor-default' 
                        : saveStatus === 'error'
                        ? 'bg-red-600 border-red-500 hover:bg-red-700'
                        : 'bg-patrol-600 border-patrol-500 hover:bg-patrol-700'
                      }`}
                  >
                      {isSaving ? (
                        <>
                          <Loader2 className="animate-spin" size={20} />
                          Saving...
                        </>
                      ) : saveStatus === 'success' ? (
                        <>
                          <Check size={20} />
                          บันทึกสำเร็จ (Saved)
                        </>
                      ) : saveStatus === 'error' ? (
                         <>
                          <AlertCircle size={20} />
                          ลองใหม่ (Retry)
                        </>
                      ) : (
                        <>
                          <Save size={20} />
                          บันทึกรายงาน (Save)
                        </>
                      )}
                  </button>
                  
                  <button 
                      onClick={resetState}
                      className="px-6 py-4 bg-slate-800 hover:bg-slate-900 text-slate-300 hover:text-white rounded-xl font-bold shadow-lg active:scale-[0.98] transition-all flex items-center justify-center border border-slate-700"
                  >
                      <CameraIcon size={20} />
                  </button>
                </div>
                
                {saveStatus === 'success' && (
                   <p className="text-center text-xs text-green-600 font-medium animate-fade-in">
                     ข้อมูลถูกบันทึกลง Google Sheet เรียบร้อยแล้ว
                   </p>
                )}
                
                {saveStatus === 'error' && (
                   <p className="text-center text-xs text-red-500 font-medium animate-fade-in">
                     ไม่สามารถบันทึกได้ กรุณาตรวจสอบการตั้งค่า Sheet URL
                   </p>
                )}
              </>
            )}
          </div>
        )}
      </main>

      {/* Camera Modal */}
      {isCameraOpen && (
        <Camera 
          onCapture={handleImageSelect} 
          onClose={() => setIsCameraOpen(false)} 
        />
      )}
    </div>
  );
};

export default App;