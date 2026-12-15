import React, { useState, useRef, useEffect } from 'react';
import { 
  Send, 
  Calculator, 
  Search, 
  ShieldCheck, 
  Clock, 
  Copy, 
  Check,
  MapPin,
  ExternalLink,
  Menu
} from 'lucide-react';
import { ChatMessage, ServiceRecord } from '../types';
import { ServiceCard } from './ServiceCard';
import { ASCOMP_STORE_LOCATION } from '../utils/chatGroundings';

interface ChatAreaProps {
  messages: ChatMessage[];
  isLoading: boolean;
  onSendMessage: (text: string) => void;
  onOpenStatusCheck: () => void;
  onOpenTariffs: () => void;
  onOpenDetails?: (service: ServiceRecord) => void;
  isSidebarCollapsed?: boolean;
  onToggleSidebar?: () => void;
  onOpenMobileSidebar?: () => void;
}

export const ChatArea: React.FC<ChatAreaProps> = ({
  messages,
  isLoading,
  onSendMessage,
  onOpenStatusCheck,
  onOpenTariffs: _onOpenTariffs,
  onOpenDetails,
  isSidebarCollapsed: _isSidebarCollapsed = false,
  onToggleSidebar: _onToggleSidebar,
  onOpenMobileSidebar
}) => {
  const [inputText, setInputText] = useState('');
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isLoading]);

  const handleSubmit = (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!inputText.trim() || isLoading) return;
    onSendMessage(inputText);
    setInputText('');
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSubmit();
    }
  };

  const handleCopyText = (id: string, text: string) => {
    navigator.clipboard.writeText(text);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  const renderMessageText = (text: string, isUser: boolean) => {
    const urlRegex = /(https?:\/\/[^\s)]+)/g;
    const parts = text.split(urlRegex);
    return parts.map((part, idx) => {
      if (/^https?:\/\//.test(part)) {
        return (
          <a
            key={idx}
            href={part}
            target="_blank"
            rel="noopener noreferrer"
            className={`underline break-all font-medium ${
              isUser ? 'text-blue-100 hover:text-white' : 'text-blue-600 hover:text-blue-800'
            }`}
          >
            {part}
          </a>
        );
      }
      return <React.Fragment key={idx}>{part}</React.Fragment>;
    });
  };

  return (
    <div className="flex-1 min-w-0 flex flex-col h-full bg-[#F9FAFB] relative overflow-hidden">
      {/* Top Navbar */}
      <header className="h-14 border-b border-slate-200/80 bg-white/95 backdrop-blur-md px-3.5 sm:px-6 flex items-center justify-between gap-2 z-10 shrink-0">
        <div className="flex items-center gap-2 min-w-0">
          {onOpenMobileSidebar && (
            <button
              type="button"
              onClick={onOpenMobileSidebar}
              aria-label="Buka menu navigasi"
              className="md:hidden -ml-1 min-w-[40px] min-h-[40px] flex items-center justify-center rounded-xl text-slate-600 hover:text-slate-900 hover:bg-slate-100 transition-colors cursor-pointer shrink-0"
            >
              <Menu className="w-5 h-5" />
            </button>
          )}
          <span className="text-[11px] sm:text-[10px] font-medium px-2.5 py-1 rounded-full bg-slate-100 text-slate-600 border border-slate-200 whitespace-nowrap truncate">
            ASCOMP Customer Service
          </span>
        </div>

        <div className="flex items-center gap-2 text-xs shrink-0">
          <button
            type="button"
            onClick={onOpenStatusCheck}
            className="sm:hidden flex items-center gap-1.5 px-3 py-1.5 min-h-[36px] rounded-xl bg-blue-50 hover:bg-blue-100 text-blue-700 border border-blue-200 text-xs font-semibold whitespace-nowrap cursor-pointer transition-colors"
          >
            <Search className="w-3.5 h-3.5" />
            <span>Cek Resi</span>
          </button>

          <div className="hidden sm:flex items-center gap-1.5 px-3 py-1 rounded-full bg-slate-50 border border-slate-200 text-slate-600 whitespace-nowrap">
            <Clock className="w-3.5 h-3.5 text-blue-600" />
            <span>09:00 - 21:00 WIB</span>
          </div>
          <div className="hidden sm:flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-50 border border-emerald-200 text-emerald-700 font-medium whitespace-nowrap">
            <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" />
            <span>Garansi 7 Hari</span>
          </div>
        </div>
      </header>

      {/* Main Content Area */}
      <div className="flex-1 overflow-y-auto overflow-x-hidden px-3.5 sm:px-6 md:px-8 py-4 sm:py-6">
        <div className="max-w-3xl mx-auto space-y-5 sm:space-y-6">
          {/* Empty State */}
          {messages.length === 0 ? (
            <div className="py-4 sm:py-8 md:py-12 text-center space-y-5 sm:space-y-8 animate-fade-in">
              <div className="flex justify-center items-center py-1 sm:py-2">
                <img 
                  src="/assets/aistudio/logo-ascomp.png" 
                  alt="Logo ASCOMP" 
                  className="h-12 sm:h-14 md:h-18 w-auto object-contain"
                />
              </div>

              <div className="space-y-2 max-w-lg mx-auto px-1">
                <p className="text-slate-600 text-sm md:text-base leading-relaxed">
                  Halo Kak! Ada yang bisa kami bantu seputar servis Smartphone Android Kakak hari ini?
                </p>
              </div>

              {/* 3 Quick Action Buttons */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 sm:gap-3.5 max-w-2xl mx-auto text-left">
                <button
                  type="button"
                  onClick={() => onSendMessage('Halo Kak, saya mau konsultasi servis smartphone Android saya')}
                  className="p-3.5 sm:p-4 rounded-2xl bg-white hover:bg-slate-50 border border-slate-200/90 shadow-xs hover:border-blue-400 transition-all cursor-pointer group flex sm:flex-col items-start gap-3 sm:gap-2 relative overflow-hidden text-left"
                >
                  <div className="flex items-center justify-between sm:w-full shrink-0">
                    <div className="w-10 h-10 sm:w-9 sm:h-9 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center group-hover:scale-105 transition-transform">
                      <Calculator className="w-5 h-5" />
                    </div>
                    <span className="hidden sm:inline-block text-[10px] font-bold px-2 py-0.5 rounded-full bg-blue-100/70 text-blue-700">
                      Interaktif
                    </span>
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center justify-between gap-2">
                      <h3 className="font-semibold text-slate-900 text-sm">Konsultasi Servis</h3>
                      <span className="sm:hidden text-[10px] font-bold px-2 py-0.5 rounded-full bg-blue-100/70 text-blue-700 shrink-0">
                        Interaktif
                      </span>
                    </div>
                    <p className="text-xs text-slate-500 mt-0.5 leading-normal">
                      Diagnosa kendala smartphone Android bertahap sebelum estimasi biaya.
                    </p>
                  </div>
                </button>

                <button
                  type="button"
                  onClick={() => onSendMessage('Saya ingin cek status servis')}
                  className="p-3.5 sm:p-4 rounded-2xl bg-white hover:bg-slate-50 border border-slate-200/90 shadow-xs hover:border-blue-400 transition-all cursor-pointer group flex sm:flex-col items-start gap-3 sm:gap-2 text-left"
                >
                  <div className="w-10 h-10 sm:w-9 sm:h-9 rounded-xl bg-sky-50 text-sky-600 flex items-center justify-center group-hover:scale-105 transition-transform shrink-0">
                    <Search className="w-5 h-5" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <h3 className="font-semibold text-slate-900 text-sm">Cek Status Servis</h3>
                    <p className="text-xs text-slate-500 mt-0.5 leading-normal">
                      Lacak progres servis perangkat Kakak menggunakan nomor resi.
                    </p>
                  </div>
                </button>

                <button
                  type="button"
                  onClick={() => onSendMessage('Kapan jam buka toko ASCOMP dan bagaimana ketentuan garansinya?')}
                  className="p-3.5 sm:p-4 rounded-2xl bg-white hover:bg-slate-50 border border-slate-200/90 shadow-xs hover:border-blue-400 transition-all cursor-pointer group flex sm:flex-col items-start gap-3 sm:gap-2 text-left"
                >
                  <div className="w-10 h-10 sm:w-9 sm:h-9 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center group-hover:scale-105 transition-transform shrink-0">
                    <ShieldCheck className="w-5 h-5" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <h3 className="font-semibold text-slate-900 text-sm">Jadwal & Garansi</h3>
                    <p className="text-xs text-slate-500 mt-0.5 leading-normal">
                      Buka setiap hari 09:00 - 21:00 WIB dengan garansi 7 hari.
                    </p>
                  </div>
                </button>
              </div>

              {/* Sample Quick Query Chips */}
              <div className="pt-1 sm:pt-2">
                <span className="text-xs font-medium text-slate-400 block mb-2.5">
                  Atau coba pertanyaan cepat berikut:
                </span>
                <div className="flex flex-wrap items-center justify-center gap-2">
                  {[
                    'HP saya layarnya pecah',
                    'Baterai HP cepat habis',
                    'HP mati total tidak bisa dicas',
                    'Berapa biaya ganti LCD?',
                    'Lokasi toko ASCOMP dimana?'
                  ].map((chip) => (
                    <button
                      type="button"
                      key={chip}
                      onClick={() => onSendMessage(chip)}
                      className="px-3.5 py-2 sm:py-1.5 min-h-[38px] sm:min-h-0 rounded-full bg-white hover:bg-blue-50 text-slate-700 hover:text-blue-700 text-xs font-medium border border-slate-200 transition-colors cursor-pointer"
                    >
                      {chip}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          ) : (
            /* Message Thread */
            <div className="space-y-4 sm:space-y-6">
              {messages.map((message) => {
                const isUser = message.role === 'user';
                const cleanText = message.text.replace(/\[SUGGESTIONS:\s*(.*?)\]/gi, '').trim();
                const inlineSuggestions = message.suggestions || [];

                return (
                  <div
                    key={message.id}
                    className={`flex gap-2 sm:gap-3.5 ${isUser ? 'justify-end' : 'justify-start'}`}
                  >
                    {!isUser && (
                      <div className="w-7 h-7 sm:w-8 sm:h-8 shrink-0 flex items-center justify-center mt-0.5">
                        <img 
                          src="/assets/aistudio/logo-ascomp.png" 
                          alt="ASCOMP" 
                          className="w-full h-full object-contain"
                        />
                      </div>
                    )}

                    <div className={`min-w-0 ${isUser ? 'max-w-[85%] sm:max-w-[75%]' : 'max-w-[calc(100%-2.25rem)] sm:max-w-[80%] md:max-w-[75%]'} space-y-1.5 sm:space-y-2`}>
                      <div
                        className={`p-3.5 sm:p-4 rounded-2xl text-[14px] sm:text-sm leading-relaxed break-words ${
                          isUser
                            ? 'bg-blue-600 text-white rounded-tr-xs shadow-xs'
                            : 'bg-white text-slate-800 border border-slate-200/80 rounded-tl-xs shadow-xs'
                        }`}
                      >
                        <div className="whitespace-pre-wrap break-words">{renderMessageText(cleanText, isUser)}</div>

                        {/* Interactive Store Location Maps Card when assistant shares Maps location */}
                        {!isUser && cleanText.includes(ASCOMP_STORE_LOCATION.mapsUrl) && (
                          <div className="mt-3 p-3 sm:p-3.5 rounded-xl bg-slate-50 border border-slate-200 space-y-2.5">
                            <div className="flex items-start gap-2.5">
                              <div className="w-8 h-8 rounded-lg bg-blue-100 text-blue-700 flex items-center justify-center shrink-0 mt-0.5">
                                <MapPin className="w-4 h-4" />
                              </div>
                              <div className="min-w-0 flex-1">
                                <div className="font-semibold text-slate-900 text-xs">
                                  Lokasi Toko ASCOMP
                                </div>
                                <p className="text-xs text-slate-600 mt-0.5 leading-relaxed break-words">
                                  {ASCOMP_STORE_LOCATION.address}
                                </p>
                                <p className="text-[11px] text-slate-500 mt-0.5 font-mono break-all">
                                  Koordinat: {ASCOMP_STORE_LOCATION.coordinates}
                                </p>
                              </div>
                            </div>
                            <a
                              href={ASCOMP_STORE_LOCATION.mapsUrl}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="w-full sm:w-auto min-h-[40px] sm:min-h-0 justify-center inline-flex items-center gap-1.5 px-3.5 py-2 sm:py-1.5 rounded-xl sm:rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-xs font-medium transition-colors"
                            >
                              <span>Buka di Google Maps</span>
                              <ExternalLink className="w-3.5 h-3.5" />
                            </a>
                          </div>
                        )}

                        {/* Interactive Service Card if serviceData is present */}
                        {message.serviceData && (
                          <ServiceCard 
                            service={message.serviceData} 
                            onOpenDetails={onOpenDetails}
                          />
                        )}

                        {/* Interactive Quick Reply Suggestion Chips */}
                        {!isUser && inlineSuggestions.length > 0 && (
                          <div className="mt-3 pt-3 border-t border-slate-100 space-y-2">
                            <span className="text-[11px] font-semibold text-slate-400 block uppercase tracking-wider">
                              Pilih Opsi Cepat:
                            </span>
                            <div className="flex flex-wrap gap-2">
                              {inlineSuggestions.map((suggestion, sIdx) => (
                                <button
                                  type="button"
                                  key={sIdx}
                                  onClick={() => onSendMessage(suggestion)}
                                  disabled={isLoading}
                                  className="px-3 py-2 sm:py-1.5 min-h-[38px] sm:min-h-0 rounded-xl bg-blue-50/90 hover:bg-blue-600 text-blue-700 hover:text-white border border-blue-200/90 hover:border-blue-600 text-xs font-medium text-left transition-all shadow-2xs hover:shadow-xs active:scale-95 cursor-pointer flex items-center gap-1.5 group"
                                >
                                  <span className="w-1.5 h-1.5 rounded-full bg-blue-500 group-hover:bg-white transition-colors shrink-0"></span>
                                  <span>{suggestion}</span>
                                </button>
                              ))}
                            </div>
                          </div>
                        )}
                      </div>

                      {/* Message Actions */}
                      <div className={`flex items-center gap-2 px-1 text-[11px] text-slate-400 ${isUser ? 'justify-end' : 'justify-start'}`}>
                        <span>{message.timestamp}</span>
                        {!isUser && (
                          <button
                            type="button"
                            onClick={() => handleCopyText(message.id, cleanText)}
                            className="hover:text-slate-600 p-1.5 sm:p-0.5 rounded-lg cursor-pointer transition-colors"
                            title="Salin pesan"
                            aria-label="Salin pesan"
                          >
                            {copiedId === message.id ? (
                              <Check className="w-3.5 h-3.5 text-emerald-600" />
                            ) : (
                              <Copy className="w-3.5 h-3.5" />
                            )}
                          </button>
                        )}
                      </div>
                    </div>
                  </div>
                );
              })}

              {/* Typing indicator */}
              {isLoading && (
                <div className="flex gap-2 sm:gap-3.5 justify-start">
                  <div className="w-7 h-7 sm:w-8 sm:h-8 shrink-0 flex items-center justify-center mt-0.5">
                    <img 
                      src="/assets/aistudio/logo-ascomp.png" 
                      alt="ASCOMP" 
                      className="w-full h-full object-contain"
                    />
                  </div>
                  <div className="bg-white border border-slate-200 rounded-2xl rounded-tl-xs px-3.5 py-3 sm:p-4 shadow-xs text-sm text-slate-500 flex items-center gap-2">
                    <span className="text-xs font-medium text-slate-600">ASCOMP Assistant sedang mengetik</span>
                    <div className="flex items-center gap-1">
                      <span className="w-1.5 h-1.5 rounded-full bg-blue-600 animate-bounce [animation-delay:-0.3s]"></span>
                      <span className="w-1.5 h-1.5 rounded-full bg-blue-600 animate-bounce [animation-delay:-0.15s]"></span>
                      <span className="w-1.5 h-1.5 rounded-full bg-blue-600 animate-bounce"></span>
                    </div>
                  </div>
                </div>
              )}

              <div ref={messagesEndRef} />
            </div>
          )}
        </div>
      </div>

      {/* Bottom Input Area */}
      <div className="px-3 py-2.5 sm:p-4 shrink-0 bg-[#F9FAFB]/95 border-t border-slate-200/70 sm:border-t-0 sm:bg-transparent">
        <div className="max-w-3xl mx-auto">
          <form onSubmit={handleSubmit} className="relative flex items-center">
            <textarea
              ref={textareaRef}
              value={inputText}
              onChange={(e) => setInputText(e.target.value)}
              onKeyDown={handleKeyDown}
              placeholder="Tanya servis Android atau cek resi..."
              rows={1}
              className="w-full bg-white border border-slate-200 sm:border-0 outline-none focus:outline-none focus:border-blue-500 focus:ring-0 rounded-2xl py-3 sm:py-3.5 pl-4 sm:pl-5 pr-13 min-h-[48px] text-[15px] sm:text-sm text-slate-800 placeholder-slate-400 resize-none overflow-y-auto transition-all shadow-xs sm:shadow-sm"
            />
            <button
              type="submit"
              disabled={!inputText.trim() || isLoading}
              aria-label="Kirim pesan"
              className={`absolute right-2 min-w-[38px] min-h-[38px] p-2 rounded-xl flex items-center justify-center transition-all cursor-pointer ${
                inputText.trim() && !isLoading
                  ? 'bg-blue-600 hover:bg-blue-700 text-white shadow-xs'
                  : 'bg-slate-200 text-slate-400 cursor-not-allowed'
              }`}
              title="Kirim pesan (Enter)"
            >
              <Send className="w-4 h-4" />
            </button>
          </form>
        </div>
      </div>
    </div>
  );
};
