import React, { useState } from 'react';
import { 
  Plus, 
  MessageSquare, 
  Search, 
  Trash2, 
  PanelLeftClose,
  PanelLeftOpen,
  X
} from 'lucide-react';
import { ChatSession } from '../types';

interface SidebarProps {
  sessions: ChatSession[];
  currentSessionId: string | null;
  onSelectSession: (id: string) => void;
  onNewChat: () => void;
  onDeleteSession: (id: string, e: React.MouseEvent) => void;
  onOpenStatusCheck: () => void;
  onOpenTariffs: () => void;
  activeView: 'chat' | 'statusCheck' | 'tariffs';
  setActiveView: (view: 'chat' | 'statusCheck' | 'tariffs') => void;
  isCollapsed?: boolean;
  onToggleCollapse?: () => void;
  isMobileOpen?: boolean;
  onCloseMobile?: () => void;
}

export const Sidebar: React.FC<SidebarProps> = ({
  sessions,
  currentSessionId,
  onSelectSession,
  onNewChat,
  onDeleteSession,
  onOpenStatusCheck,
  onOpenTariffs: _onOpenTariffs,
  activeView,
  setActiveView,
  isCollapsed = false,
  onToggleCollapse,
  isMobileOpen = false,
  onCloseMobile
}) => {
  const [searchQuery, setSearchQuery] = useState('');

  const filteredSessions = sessions.filter(s => 
    s.title.toLowerCase().includes(searchQuery.toLowerCase())
  );

  // On mobile drawer, always render full navigation labels regardless of desktop collapse state
  const showCollapsed = isCollapsed && !isMobileOpen;

  return (
    <>
      {isMobileOpen && (
        <div
          className="fixed inset-0 z-40 bg-slate-900/50 backdrop-blur-xs md:hidden"
          onClick={onCloseMobile}
          aria-hidden="true"
        />
      )}

      <aside 
        aria-label="Navigasi Obrolan"
        className={`bg-white border-r border-slate-200 flex flex-col h-full select-none shrink-0 shadow-lg md:shadow-xs transition-all duration-300 ease-in-out fixed inset-y-0 left-0 z-50 w-72 max-w-[85vw] md:static md:inset-auto md:z-auto ${
          isMobileOpen ? 'translate-x-0' : '-translate-x-full md:translate-x-0'
        } ${
          showCollapsed ? 'md:w-18' : 'md:w-72'
        }`}
      >
        {/* Brand Header */}
        <div className={`p-3.5 border-b border-slate-100 flex items-center ${showCollapsed ? 'md:justify-center' : 'justify-between'}`}>
          {!showCollapsed ? (
            <>
              <div className="flex items-center gap-2 min-w-0 flex-1 mr-2">
                <img 
                  src="/assets/aistudio/logo-ascomp.png" 
                  alt="ASCOMP" 
                  className="h-7 w-auto object-contain shrink-0"
                />
              </div>

              <div className="flex items-center gap-1 shrink-0">
                {onCloseMobile && (
                  <button
                    type="button"
                    onClick={onCloseMobile}
                    aria-label="Tutup menu navigasi"
                    className="md:hidden min-w-[40px] min-h-[40px] flex items-center justify-center rounded-xl text-slate-500 hover:text-slate-800 hover:bg-slate-100 transition-colors cursor-pointer"
                  >
                    <X className="w-5 h-5" />
                  </button>
                )}

                {onToggleCollapse && (
                  <button
                    type="button"
                    onClick={onToggleCollapse}
                    title="Kecilkan Sidebar"
                    aria-label="Kecilkan Sidebar"
                    className="hidden md:inline-flex p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition-colors cursor-pointer shrink-0"
                  >
                    <PanelLeftClose className="w-4 h-4" />
                  </button>
                )}
              </div>
            </>
          ) : (
            <div className="flex flex-col items-center gap-2">
              <img 
                src="/assets/aistudio/logo-ascomp.png" 
                alt="ASCOMP" 
                className="w-12 h-auto object-contain py-1"
              />
              {onToggleCollapse && (
                <button
                  type="button"
                  onClick={onToggleCollapse}
                  title="Perlebar Sidebar"
                  aria-label="Perlebar Sidebar"
                  className="hidden md:inline-flex p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition-colors cursor-pointer"
                >
                  <PanelLeftOpen className="w-4 h-4 text-blue-600" />
                </button>
              )}
            </div>
          )}
        </div>

        {/* Action Buttons */}
        <div className="p-3 sm:p-2.5 space-y-2">
          {!showCollapsed ? (
            <>
              <button
                type="button"
                onClick={() => {
                  setActiveView('chat');
                  onNewChat();
                  onCloseMobile?.();
                }}
                className="w-full min-h-[44px] flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl bg-blue-600 hover:bg-blue-700 active:bg-blue-800 text-white font-medium text-xs shadow-xs transition-colors cursor-pointer group"
              >
                <Plus className="w-4 h-4 transition-transform group-hover:rotate-90 duration-200" />
                <span>Obrolan Baru</span>
              </button>

              {/* Feature Navigation Link */}
              <button
                type="button"
                onClick={() => {
                  onOpenStatusCheck();
                  onCloseMobile?.();
                }}
                className={`w-full min-h-[44px] flex items-center gap-2 px-3 py-2.5 rounded-xl text-xs font-medium transition-colors cursor-pointer ${
                  activeView === 'statusCheck'
                    ? 'bg-blue-50 text-blue-700 border border-blue-200'
                    : 'bg-slate-50 hover:bg-slate-100 text-slate-700 border border-slate-200'
                }`}
                title="Cek Status Servis dengan Nomor Resi"
              >
                <Search className="w-3.5 h-3.5 text-blue-600" />
                <span>Cek Resi</span>
              </button>
            </>
          ) : (
            /* Minimized Compact View */
            <div className="flex flex-col items-center gap-2">
              <button
                type="button"
                onClick={() => {
                  setActiveView('chat');
                  onNewChat();
                }}
                title="Obrolan Baru"
                className="w-10 h-10 rounded-xl bg-blue-600 hover:bg-blue-700 text-white flex items-center justify-center shadow-xs transition-colors cursor-pointer"
              >
                <Plus className="w-4 h-4" />
              </button>

              <button
                type="button"
                onClick={() => setActiveView('chat')}
                title="Chat Assistant"
                className={`w-10 h-10 rounded-xl flex items-center justify-center transition-colors cursor-pointer ${
                  activeView === 'chat'
                    ? 'bg-blue-50 text-blue-700 border border-blue-200'
                    : 'text-slate-600 hover:bg-slate-100'
                }`}
              >
                <MessageSquare className="w-4 h-4" />
              </button>

              <button
                type="button"
                onClick={onOpenStatusCheck}
                title="Cek Resi Servis"
                className={`w-10 h-10 rounded-xl flex items-center justify-center transition-colors cursor-pointer ${
                  activeView === 'statusCheck'
                    ? 'bg-blue-50 text-blue-700 border border-blue-200'
                    : 'text-slate-600 hover:bg-slate-100'
                }`}
              >
                <Search className="w-4 h-4" />
              </button>
            </div>
          )}
        </div>

        {/* Chat History Header & List */}
        {!showCollapsed ? (
          <>
            <div className="px-3.5 pt-2 pb-1 flex items-center justify-between">
              <span className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider">
                Riwayat Obrolan
              </span>
              <span className="text-[11px] text-slate-400 tabular-nums">
                {sessions.length}
              </span>
            </div>

            <div className="flex-1 overflow-y-auto px-2.5 pb-4 space-y-1">
              {sessions.length === 0 ? (
                <div className="p-4 text-center text-xs text-slate-400">
                  <MessageSquare className="w-6 h-6 mx-auto mb-2 opacity-40" />
                  Belum ada riwayat obrolan. Mulai percakapan sekarang.
                </div>
              ) : (
                filteredSessions.map((session) => {
                  const isActive = currentSessionId === session.id && activeView === 'chat';
                  return (
                    <div
                      key={session.id}
                      className={`group flex items-center justify-between min-h-[44px] pl-3 pr-1.5 py-1.5 rounded-xl text-xs font-medium transition-all ${
                        isActive
                          ? 'bg-blue-50 text-blue-700 font-semibold border border-blue-200/80 shadow-2xs'
                          : 'text-slate-700 hover:bg-slate-100/80'
                      }`}
                    >
                      <button
                        type="button"
                        onClick={() => {
                          setActiveView('chat');
                          onSelectSession(session.id);
                          onCloseMobile?.();
                        }}
                        className="flex items-center gap-2.5 min-w-0 flex-1 py-1.5 text-left cursor-pointer"
                      >
                        <MessageSquare className={`w-3.5 h-3.5 shrink-0 ${isActive ? 'text-blue-600' : 'text-slate-400'}`} />
                        <span className="truncate">{session.title || 'Obrolan Servis'}</span>
                      </button>
                      <button
                        type="button"
                        onClick={(e) => onDeleteSession(session.id, e)}
                        title="Hapus obrolan"
                        aria-label={`Hapus obrolan ${session.title || 'Obrolan Servis'}`}
                        className="opacity-70 md:opacity-0 md:group-hover:opacity-100 hover:text-red-600 min-w-[36px] min-h-[36px] flex items-center justify-center rounded-lg transition-opacity cursor-pointer shrink-0"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  );
                })
              )}
            </div>
          </>
        ) : (
          /* Minimized Chat History Icons */
          <div className="flex-1 overflow-y-auto px-2 py-2 flex flex-col items-center gap-1.5 border-t border-slate-100">
            {sessions.slice(0, 8).map((session) => {
              const isActive = currentSessionId === session.id && activeView === 'chat';
              return (
                <button
                  type="button"
                  key={session.id}
                  onClick={() => {
                    setActiveView('chat');
                    onSelectSession(session.id);
                  }}
                  title={session.title || 'Obrolan'}
                  className={`w-9 h-9 rounded-xl flex items-center justify-center text-xs transition-colors cursor-pointer ${
                    isActive
                      ? 'bg-blue-100 text-blue-700 font-bold border border-blue-300'
                      : 'text-slate-500 hover:bg-slate-100'
                  }`}
                >
                  <MessageSquare className="w-3.5 h-3.5" />
                </button>
              );
            })}
          </div>
        )}
      </aside>
    </>
  );
};
