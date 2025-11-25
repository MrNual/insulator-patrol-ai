import React from 'react';
import { AnalysisResult, InsulatorStatus } from '../types';
import { AlertTriangle, CheckCircle2, Zap, HelpCircle, ClipboardCheck, Wrench, Activity } from 'lucide-react';

interface AnalysisCardProps {
  result: AnalysisResult;
}

const AnalysisCard: React.FC<AnalysisCardProps> = ({ result }) => {
  const getStatusConfig = (status: InsulatorStatus) => {
    switch (status) {
      case InsulatorStatus.NORMAL:
        return {
          bg: 'bg-green-50',
          border: 'border-green-500',
          text: 'text-green-700',
          icon: <CheckCircle2 className="w-6 h-6 text-green-600" />,
          label: 'ปกติ (Normal)',
        };
      case InsulatorStatus.FLASHOVER:
        return {
          bg: 'bg-orange-50',
          border: 'border-orange-500',
          text: 'text-orange-700',
          icon: <Zap className="w-6 h-6 text-orange-600" />,
          label: 'Flashover Detected',
        };
      case InsulatorStatus.BROKEN:
        return {
          bg: 'bg-red-50',
          border: 'border-red-500',
          text: 'text-red-700',
          icon: <AlertTriangle className="w-6 h-6 text-red-600" />,
          label: 'ชำรุด/แตกหัก (Broken)',
        };
      default:
        return {
          bg: 'bg-slate-50',
          border: 'border-slate-500',
          text: 'text-slate-700',
          icon: <HelpCircle className="w-6 h-6 text-slate-600" />,
          label: 'ไม่สามารถระบุได้ (Unknown)',
        };
    }
  };

  const config = getStatusConfig(result.status);
  const dateStr = new Date().toLocaleString('th-TH', { dateStyle: 'medium', timeStyle: 'short' });

  return (
    <div className="w-full bg-white rounded-xl shadow-lg border border-slate-200 overflow-hidden animate-fade-in-up">
      {/* Header Status Bar */}
      <div className={`px-6 py-4 border-l-8 ${config.border} bg-white flex items-center justify-between`}>
        <div className="flex items-center gap-3">
          <div className={`p-2 rounded-full ${config.bg}`}>
            {config.icon}
          </div>
          <div>
            <p className="text-[10px] text-slate-500 font-bold uppercase tracking-wider">Detection Status</p>
            <h2 className={`text-xl font-bold ${config.text}`}>{config.label}</h2>
          </div>
        </div>
        <div className="text-right">
             <div className="flex items-center gap-1 justify-end text-slate-400 mb-1">
                <Activity size={14} />
                <span className="text-[10px] font-bold uppercase tracking-wider">Confidence</span>
             </div>
             <div className="text-2xl font-black text-slate-700">{result.confidenceScore}%</div>
        </div>
      </div>

      <div className="h-px bg-slate-100 w-full" />

      {/* Content Body */}
      <div className="p-6 space-y-6">
        
        {/* Timestamp & ID (Mock) */}
        <div className="flex justify-between items-center text-xs text-slate-400 font-mono border-b border-slate-50 pb-2">
            <span>ID: {Math.random().toString(36).substr(2, 9).toUpperCase()}</span>
            <span>{dateStr}</span>
        </div>

        {/* Diagnostic Section */}
        <div className="space-y-5">
          <div className="flex gap-3 items-start">
            <div className="mt-1 p-1 bg-slate-100 rounded text-slate-500">
                <ClipboardCheck className="w-4 h-4" />
            </div>
            <div className="space-y-1 w-full">
               <h3 className="text-xs font-bold text-slate-900 uppercase tracking-wide">ผลการตรวจจับ (Visual Evidence)</h3>
               <p className="text-slate-700 text-sm leading-relaxed bg-slate-50 p-3 rounded-lg border border-slate-100">
                 {result.reasoning}
               </p>
            </div>
          </div>

          <div className="flex gap-3 items-start">
            <div className="mt-1 p-1 bg-slate-100 rounded text-slate-500">
                <Wrench className="w-4 h-4" />
            </div>
            <div className="space-y-1 w-full">
               <h3 className="text-xs font-bold text-slate-900 uppercase tracking-wide">การดำเนินการ (Action Required)</h3>
               <div className={`p-3 rounded-lg border-l-4 text-sm font-semibold shadow-sm ${
                   result.maintenanceAction.includes('ทันที') || result.status === InsulatorStatus.BROKEN || result.status === InsulatorStatus.FLASHOVER 
                   ? 'bg-red-50 border-red-500 text-red-800' 
                   : 'bg-blue-50 border-blue-500 text-blue-800'
               }`}>
                 {result.maintenanceAction}
               </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AnalysisCard;