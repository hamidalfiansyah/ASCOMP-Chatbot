import React, { useState } from 'react';
import { 
  X, 
  Search, 
  CheckCircle2, 
  Clock, 
  ShieldCheck, 
  Smartphone, 
  MessageSquare,
  AlertCircle
} from 'lucide-react';
import { ServiceRecord } from '../types';
import { ServiceCard } from './ServiceCard';

interface StatusCheckModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSearchReceipt: (receiptNumber: string) => Promise<ServiceRecord | null>;
  onAskInChat: (receiptNumber: string) => void;
}

export const StatusCheckModal: React.FC<StatusCheckModalProps> = ({
  isOpen,
  onClose,
  onSearchReceipt,
  onAskInChat
}) => {
  const [receiptInput, setReceiptInput] = useState('');
  const [searchResult, setSearchResult] = useState<ServiceRecord | null>(null);
  const [isSearched, setIsSearched] = useState(false);
  const [loading, setLoading] = useState(false);

  if (!isOpen) return null;

  const handleSearch = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!receiptInput.trim()) return;

    setLoading(true);
    setIsSearched(true);
    const result = await onSearchReceipt(receiptInput.trim());
    setSearchResult(result);
    setLoading(false);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-slate-900/60 backdrop-blur-xs">
      <div className="bg-white rounded-3xl w-full max-w-2xl max-h-[92dvh] flex flex-col shadow-2xl border border-slate-200 overflow-hidden animate-scale-up">
        {/* Header */}
        <div className="p-4 sm:p-5 border-b border-slate-200 flex items-center justify-between gap-3 bg-slate-50 shrink-0">
          <div className="flex items-center gap-3 min-w-0">
            <div className="h-9 sm:h-10 px-2 sm:px-2.5 py-1 rounded-xl bg-white border border-slate-200 flex items-center justify-center shadow-xs shrink-0">
              <img 
                src="/assets/aistudio/logo-ascomp.png" 
                alt="ASCOMP" 
                className="h-5 sm:h-6 w-auto object-contain"
              />
            </div>
            <div className="min-w-0">
              <h2 className="font-bold text-slate-900 text-base sm:text-lg leading-tight">Cek Status Servis</h2>
              <p className="text-xs text-slate-500 mt-0.5 leading-snug">
                Masukkan nomor resi servis perangkat Smartphone Android Anda
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup modal cek resi"
            className="min-w-[40px] min-h-[40px] flex items-center justify-center rounded-xl text-slate-400 hover:text-slate-700 hover:bg-slate-200/60 transition-colors cursor-pointer shrink-0"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Search Body */}
        <div className="p-4 sm:p-6 space-y-4 sm:space-y-5 overflow-y-auto flex-1">
          <form onSubmit={handleSearch} className="flex flex-col sm:flex-row gap-2.5 sm:gap-2">
            <div className="relative flex-1">
              <Search className="w-4 h-4 absolute left-3.5 top-3.5 text-slate-400" />
              <input
                type="text"
                autoFocus
                placeholder="Nomor resi (cth: ASC-1001)..."
                value={receiptInput}
                onChange={(e) => setReceiptInput(e.target.value.toUpperCase())}
                className="w-full pl-10 pr-4 py-3 rounded-2xl border border-slate-300 focus:outline-none focus:border-blue-600 focus:ring-2 focus:ring-blue-100 text-base sm:text-sm font-mono uppercase tracking-wider"
              />
            </div>
            <button
              type="submit"
              disabled={loading || !receiptInput.trim()}
              className="w-full sm:w-auto min-h-[46px] px-6 py-3 rounded-2xl bg-blue-600 hover:bg-blue-700 disabled:bg-slate-300 text-white text-sm font-semibold shadow-xs transition-colors cursor-pointer shrink-0"
            >
              {loading ? 'Mencari...' : 'Lacak'}
            </button>
          </form>

          {/* Result Area */}
          {isSearched && !loading && (
            <div className="pt-1 sm:pt-2">
              {searchResult ? (
                <div className="space-y-4">
                  <div className="p-3 bg-emerald-50 rounded-xl border border-emerald-200 text-emerald-800 text-xs flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
                    <div className="flex items-start sm:items-center gap-2">
                      <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5 sm:mt-0" />
                      <span>Data nomor resi <strong className="font-mono">{searchResult.receiptNumber}</strong> ditemukan di sistem ASCOMP.</span>
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        onAskInChat(searchResult.receiptNumber);
                        onClose();
                      }}
                      className="flex items-center justify-center sm:justify-start gap-1.5 font-semibold text-blue-700 hover:underline cursor-pointer shrink-0 py-1"
                    >
                      <MessageSquare className="w-3.5 h-3.5" />
                      <span>Tanya di Chat</span>
                    </button>
                  </div>

                  <ServiceCard service={searchResult} />
                </div>
              ) : (
                <div className="p-5 sm:p-6 bg-amber-50 rounded-2xl border border-amber-200 text-center space-y-2">
                  <AlertCircle className="w-8 h-8 mx-auto text-amber-600 opacity-80" />
                  <h3 className="font-bold text-amber-900 text-sm">Nomor Resi Tidak Ditemukan</h3>
                  <p className="text-xs text-amber-800 max-w-md mx-auto">
                    Nomor resi <span className="font-mono font-bold">{receiptInput}</span> belum terdaftar di database kami. Pastikan nomor resi sesuai dengan tanda terima servis dari toko ASCOMP.
                  </p>
                </div>
              )}
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="p-3.5 sm:p-4 border-t border-slate-100 bg-slate-50 flex flex-col-reverse sm:flex-row items-stretch sm:items-center justify-between gap-2.5 text-xs text-slate-500 shrink-0">
          <div className="flex items-center justify-center sm:justify-start gap-1.5 text-emerald-700">
            <ShieldCheck className="w-4 h-4 text-emerald-600 shrink-0" />
            <span>Garansi resmi servis ASCOMP 7 hari</span>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="min-h-[40px] sm:min-h-0 px-4 py-2 sm:py-1.5 rounded-xl bg-white border border-slate-300 hover:bg-slate-100 text-slate-700 font-medium cursor-pointer"
          >
            Tutup
          </button>
        </div>
      </div>
    </div>
  );
};
