import React, { useState } from 'react';
import { 
  X, 
  Search, 
  Clock, 
  MessageSquare, 
  FileText, 
  ShieldCheck,
  Smartphone,
  Check
} from 'lucide-react';
import { ASCOMP_TARIFFS } from '../data/tariffs';
import { TariffItem } from '../types';

interface TariffModalProps {
  isOpen: boolean;
  onClose: () => void;
  onAskServiceInChat: (serviceName: string) => void;
}

const CATEGORIES = [
  'Semua',
  'Software',
  'Hardware',
  'Konektor & Audio',
  'Tombol & Kamera',
  'Mesin & Berat'
];

export const TariffModal: React.FC<TariffModalProps> = ({
  isOpen,
  onClose,
  onAskServiceInChat
}) => {
  const [selectedCategory, setSelectedCategory] = useState('Semua');
  const [search, setSearch] = useState('');

  if (!isOpen) return null;

  const filteredTariffs = ASCOMP_TARIFFS.filter(item => {
    const matchesCategory = selectedCategory === 'Semua' || item.category === selectedCategory;
    const matchesSearch = 
      item.name.toLowerCase().includes(search.toLowerCase()) ||
      item.description.toLowerCase().includes(search.toLowerCase());
    return matchesCategory && matchesSearch;
  });

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-slate-900/60 backdrop-blur-xs">
      <div className="bg-white rounded-3xl w-full max-w-4xl max-h-[92dvh] flex flex-col shadow-2xl border border-slate-200 overflow-hidden animate-scale-up">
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
              <h2 className="font-bold text-slate-900 text-base sm:text-lg leading-tight">Daftar Tarif Servis Resmi</h2>
              <p className="text-xs text-slate-500 mt-0.5 leading-snug">
                Transparan, bergaransi 7 hari, spesialis Smartphone Android
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup modal daftar tarif"
            className="min-w-[40px] min-h-[40px] flex items-center justify-center rounded-xl text-slate-400 hover:text-slate-700 hover:bg-slate-200/60 transition-colors cursor-pointer shrink-0"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Filter & Search Bar */}
        <div className="p-3.5 sm:p-4 border-b border-slate-200 bg-white space-y-3 shrink-0">
          <div className="relative">
            <Search className="w-4 h-4 absolute left-3 top-3 text-slate-400" />
            <input
              type="text"
              placeholder="Cari perbaikan (LCD, Baterai, Flashing...)"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full pl-9 pr-3 py-2.5 sm:py-2 text-base sm:text-xs rounded-xl border border-slate-300 focus:outline-none focus:border-blue-600 focus:ring-1 focus:ring-blue-600"
            />
          </div>

          <div className="flex items-center gap-1.5 overflow-x-auto pb-1 text-xs">
            {CATEGORIES.map((cat) => (
              <button
                type="button"
                key={cat}
                onClick={() => setSelectedCategory(cat)}
                className={`px-3.5 py-2 sm:py-1.5 rounded-full font-medium whitespace-nowrap transition-colors cursor-pointer shrink-0 ${
                  selectedCategory === cat
                    ? 'bg-blue-600 text-white shadow-xs'
                    : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>

        {/* Tariffs List */}
        <div className="flex-1 overflow-y-auto p-3.5 sm:p-5 bg-[#F9FAFB]">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3 sm:gap-3.5">
            {filteredTariffs.map((item) => (
              <div
                key={item.id}
                className="bg-white rounded-2xl p-3.5 sm:p-4 border border-slate-200/90 shadow-xs hover:border-blue-300 hover:shadow-sm transition-all flex flex-col justify-between space-y-3"
              >
                <div>
                  <div className="flex items-start justify-between gap-2">
                    <span className="text-[10px] uppercase font-bold px-2 py-0.5 rounded-full bg-slate-100 text-slate-600 border border-slate-200">
                      {item.category}
                    </span>
                    <span className="text-xs font-bold text-blue-700 bg-blue-50 border border-blue-200 px-2.5 py-0.5 rounded-lg shrink-0">
                      {item.price}
                    </span>
                  </div>

                  <h3 className="font-bold text-slate-900 text-sm mt-2">
                    {item.name}
                  </h3>
                  <p className="text-xs text-slate-500 mt-1 leading-relaxed">
                    {item.description}
                  </p>
                </div>

                <div className="flex items-center justify-between pt-2 border-t border-slate-100 text-xs">
                  <span className="flex items-center gap-1 text-slate-500 text-[11px]">
                    <Clock className="w-3.5 h-3.5 text-blue-600" />
                    Est: {item.estimatedTime}
                  </span>

                  <button
                    type="button"
                    onClick={() => {
                      onAskServiceInChat(`Berapa biaya dan bagaimana proses untuk ${item.name} di ASCOMP?`);
                      onClose();
                    }}
                    className="flex items-center gap-1 px-3 py-2 sm:py-1.5 rounded-xl bg-blue-50 hover:bg-blue-600 text-blue-700 hover:text-white font-medium text-xs transition-colors cursor-pointer"
                  >
                    <MessageSquare className="w-3.5 h-3.5" />
                    <span>Tanya di Chat</span>
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Footer */}
        <div className="p-3.5 sm:p-4 border-t border-slate-200 bg-white flex flex-col-reverse sm:flex-row items-stretch sm:items-center justify-between gap-2.5 text-xs text-slate-500 shrink-0">
          <div className="flex items-center justify-center sm:justify-start gap-1.5 text-emerald-700">
            <ShieldCheck className="w-4 h-4 text-emerald-600 shrink-0" />
            <span>Semua harga resmi bergaransi 7 hari ASCOMP</span>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="min-h-[40px] sm:min-h-0 px-4 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 font-medium transition-colors cursor-pointer"
          >
            Tutup
          </button>
        </div>
      </div>
    </div>
  );
};
