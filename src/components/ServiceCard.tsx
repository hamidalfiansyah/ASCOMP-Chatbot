import React, { useState } from 'react';
import { 
  CheckCircle2, 
  Clock, 
  Wrench, 
  AlertCircle, 
  Smartphone, 
  Copy, 
  Check, 
  ShieldCheck, 
  FileText 
} from 'lucide-react';
import { ServiceRecord, ServiceStatus } from '../types';

interface ServiceCardProps {
  service: ServiceRecord;
  onOpenDetails?: (service: ServiceRecord) => void;
}

const STATUS_STEPS: ServiceStatus[] = [
  'Menunggu Antrean',
  'Sedang Dicek',
  'Dalam Perbaikan',
  'Selesai & Siap Diambil'
];

export const ServiceCard: React.FC<ServiceCardProps> = ({ service, onOpenDetails }) => {
  const [copied, setCopied] = useState(false);

  const currentStepIndex = STATUS_STEPS.indexOf(service.status);

  const getStatusBadgeColor = (status: ServiceStatus) => {
    switch (status) {
      case 'Menunggu Antrean':
        return 'bg-amber-50 text-amber-700 border-amber-200';
      case 'Sedang Dicek':
        return 'bg-sky-50 text-sky-700 border-sky-200';
      case 'Dalam Perbaikan':
        return 'bg-indigo-50 text-indigo-700 border-indigo-200';
      case 'Selesai & Siap Diambil':
        return 'bg-emerald-50 text-emerald-700 border-emerald-200';
      default:
        return 'bg-slate-50 text-slate-700 border-slate-200';
    }
  };

  const handleCopy = () => {
    const text = `No. Resi: ${service.receiptNumber}\nPelanggan: ${service.customerName}\nPerangkat: ${service.deviceModel}\nStatus: ${service.status}\nBiaya: ${service.estimatedCost}\nCatatan: ${service.technicianNotes}`;
    navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="mt-3 bg-white rounded-2xl border border-slate-200 p-3.5 sm:p-4 shadow-sm space-y-3.5 sm:space-y-4 w-full max-w-xl text-slate-800">
      {/* Header Info */}
      <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-2.5 border-b border-slate-100 pb-3">
        <div className="flex items-center gap-2.5 min-w-0">
          <div className="w-10 h-10 rounded-xl bg-blue-50 border border-blue-200/60 flex items-center justify-center text-blue-600 shrink-0">
            <Smartphone className="w-5 h-5" />
          </div>
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-1.5 sm:gap-2">
              <span className="font-bold text-slate-900 text-sm tracking-tight break-words">
                {service.deviceModel}
              </span>
              <span className="text-[10px] uppercase font-bold px-2 py-0.5 rounded-full bg-slate-100 text-slate-600 border border-slate-200 shrink-0">
                {service.deviceType}
              </span>
            </div>
            <p className="text-xs text-slate-500 font-medium truncate">
              Pelanggan: <span className="text-slate-700 font-semibold">{service.customerName}</span>
            </p>
          </div>
        </div>

        <div className="flex sm:block items-center justify-between gap-2 sm:text-right shrink-0 pt-1 sm:pt-0 border-t sm:border-t-0 border-slate-100">
          <p className="text-[10px] text-slate-400 sm:hidden">Nomor Resi Servis</p>
          <span className="inline-block font-mono font-bold text-blue-700 bg-blue-50 border border-blue-200 px-2.5 py-1 rounded-lg text-xs">
            {service.receiptNumber}
          </span>
          <p className="hidden sm:block text-[10px] text-slate-400 mt-0.5">Nomor Resi Servis</p>
        </div>
      </div>

      {/* Progress Stepper */}
      <div className="space-y-2">
        <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
          <span className="text-slate-500 font-medium">Progres Pengerjaan:</span>
          <span className={`px-2.5 py-0.5 rounded-full font-semibold border text-xs ${getStatusBadgeColor(service.status)}`}>
            {service.status}
          </span>
        </div>

        {/* Stepper bar */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 sm:gap-1.5 pt-1">
          {STATUS_STEPS.map((step, idx) => {
            const isCompleted = idx <= currentStepIndex;
            const isCurrent = idx === currentStepIndex;
            return (
              <div key={step} className="space-y-1 min-w-0">
                <div 
                  className={`h-2 rounded-full transition-all duration-300 ${
                    isCompleted 
                      ? isCurrent 
                        ? 'bg-blue-600' 
                        : 'bg-emerald-500' 
                      : 'bg-slate-200'
                  }`} 
                />
                <span className={`block text-[10px] leading-tight sm:truncate text-left sm:text-center ${
                  isCurrent ? 'font-bold text-blue-700' : isCompleted ? 'text-slate-700 font-medium' : 'text-slate-400'
                }`}>
                  {step}
                </span>
              </div>
            );
          })}
        </div>
      </div>

      {/* Issue & Tech Notes */}
      <div className="bg-slate-50 rounded-xl p-3 border border-slate-100 text-xs space-y-2">
        <div>
          <span className="font-semibold text-slate-600 block text-[11px] uppercase tracking-wide">
            Keluhan / Masalah:
          </span>
          <p className="text-slate-800 mt-0.5 font-normal break-words">
            {service.issueDescription}
          </p>
        </div>

        <div>
          <span className="font-semibold text-slate-600 block text-[11px] uppercase tracking-wide">
            Catatan Teknisi:
          </span>
          <p className="text-slate-800 mt-0.5 font-normal break-words">
            {service.technicianNotes || 'Pemeriksaan rutin berjalan normal.'}
          </p>
        </div>
      </div>

      {/* Cost, ETA, and Warranty */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs pt-1 border-t border-slate-100">
        <div className="bg-white p-2.5 sm:p-2 rounded-lg border border-slate-200/80">
          <span className="text-[11px] text-slate-500 block">Estimasi Biaya:</span>
          <span className="font-bold text-slate-900 text-sm">{service.estimatedCost}</span>
        </div>
        <div className="bg-white p-2.5 sm:p-2 rounded-lg border border-slate-200/80">
          <span className="text-[11px] text-slate-500 block">Estimasi Waktu:</span>
          <span className="font-bold text-slate-900 text-sm flex items-center gap-1">
            <Clock className="w-3.5 h-3.5 text-blue-600 shrink-0" />
            <span>{service.estimatedTime}</span>
          </span>
        </div>
      </div>

      {/* Footer Actions */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 pt-1">
        <div className="flex items-center gap-1.5 text-[11px] text-emerald-700 font-medium">
          <ShieldCheck className="w-4 h-4 text-emerald-600 shrink-0" />
          <span>Garansi Servis 7 Hari ASCOMP</span>
        </div>

        <div className="flex items-center gap-2 self-end sm:self-auto">
          <button
            type="button"
            onClick={handleCopy}
            className="flex items-center gap-1.5 px-3 py-1.5 min-h-[36px] rounded-lg border border-slate-200 text-slate-700 hover:bg-slate-50 text-xs font-medium cursor-pointer transition-colors"
          >
            {copied ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
            <span>{copied ? 'Tersalin' : 'Salin'}</span>
          </button>

          {onOpenDetails && (
            <button
              type="button"
              onClick={() => onOpenDetails(service)}
              className="flex items-center gap-1 px-3 py-1.5 min-h-[36px] rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-xs font-medium cursor-pointer transition-colors"
            >
              <span>Detail</span>
            </button>
          )}
        </div>
      </div>
    </div>
  );
};
