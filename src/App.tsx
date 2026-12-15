import React, { useState, useEffect, useCallback } from 'react';
import { User } from 'firebase/auth';
import { Sidebar } from './components/Sidebar';
import { ChatArea } from './components/ChatArea';
import { AdminPage } from './components/AdminPage';
import { AdminLoginPage } from './components/AdminLoginPage';
import { StatusCheckModal } from './components/StatusCheckModal';
import { TariffModal } from './components/TariffModal';
import { 
  ChatSession, 
  ChatMessage, 
  ServiceRecord, 
  ServiceStatus 
} from './types';
import {
  getChatSessions,
  saveChatSession,
  deleteChatSession,
  getChatMessages,
  saveChatMessage,
  getServiceRecords,
  getServiceByReceipt,
  saveServiceRecord,
  updateServiceRecord,
  deleteServiceRecord,
  subscribeToAdminAuth,
  logoutAdmin
} from './firebase';
import {
  canAccessAdminCrud,
  getPublicReturnUrl,
  isAdminPortalUrl
} from './utils/adminRoute';

export default function App() {
  const [sessions, setSessions] = useState<ChatSession[]>([]);
  const [currentSessionId, setCurrentSessionId] = useState<string | null>(null);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [services, setServices] = useState<ServiceRecord[]>([]);
  const [isLoading, setIsLoading] = useState(false);

  // Modals & Views State
  const [activeView, setActiveView] = useState<'chat' | 'statusCheck' | 'tariffs'>('chat');
  const [isAdminRoute, setIsAdminRoute] = useState<boolean>(() =>
    typeof window !== 'undefined' ? isAdminPortalUrl(window.location) : false
  );
  const [adminUser, setAdminUser] = useState<User | null>(null);
  const [authReady, setAuthReady] = useState(false);
  const [isStatusCheckOpen, setIsStatusCheckOpen] = useState(false);
  const [isTariffOpen, setIsTariffOpen] = useState(false);
  const [isSidebarCollapsed, setIsSidebarCollapsed] = useState(false);
  const [isMobileSidebarOpen, setIsMobileSidebarOpen] = useState(false);

  // Listen for URL navigation (/ascmin) and Firebase Authentication state
  useEffect(() => {
    const syncAdminRoute = () => {
      setIsAdminRoute(isAdminPortalUrl(window.location));
    };
    window.addEventListener('popstate', syncAdminRoute);
    window.addEventListener('hashchange', syncAdminRoute);

    const unsubscribeAuth = subscribeToAdminAuth((user) => {
      setAdminUser(user);
      setAuthReady(true);
    });

    return () => {
      window.removeEventListener('popstate', syncAdminRoute);
      window.removeEventListener('hashchange', syncAdminRoute);
      unsubscribeAuth();
    };
  }, []);

  // Initial Data Load
  useEffect(() => {
    async function init() {
      // Load services
      const loadedServices = await getServiceRecords();
      setServices(loadedServices);

      // Load chat sessions
      const loadedSessions = await getChatSessions();
      setSessions(loadedSessions);

      if (loadedSessions.length > 0) {
        const firstId = loadedSessions[0].id;
        setCurrentSessionId(firstId);
        const msgs = await getChatMessages(firstId);
        setMessages(msgs);
      } else {
        // Create initial default new chat
        handleNewChat();
      }
    }
    init();
  }, []);

  // Switch Chat Session
  const handleSelectSession = async (sessionId: string) => {
    setCurrentSessionId(sessionId);
    setActiveView('chat');
    const msgs = await getChatMessages(sessionId);
    setMessages(msgs);
  };

  // Create New Chat Session
  const handleNewChat = useCallback(() => {
    const newSessionId = `chat-${Date.now()}`;
    const newSession: ChatSession = {
      id: newSessionId,
      title: 'Obrolan Baru',
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };
    setSessions(prev => [newSession, ...prev.filter(s => s.id !== newSessionId)]);
    setCurrentSessionId(newSessionId);
    setMessages([]);
    setActiveView('chat');
    saveChatSession(newSession);
  }, []);

  // Delete Chat Session
  const handleDeleteSession = async (sessionId: string, e: React.MouseEvent) => {
    e.stopPropagation();
    await deleteChatSession(sessionId);
    const updated = sessions.filter(s => s.id !== sessionId);
    setSessions(updated);

    if (currentSessionId === sessionId) {
      if (updated.length > 0) {
        handleSelectSession(updated[0].id);
      } else {
        handleNewChat();
      }
    }
  };

  // Send Message to Chatbot
  const handleSendMessage = async (text: string) => {
    if (!text.trim() || isLoading) return;

    let targetSessionId = currentSessionId;
    if (!targetSessionId) {
      targetSessionId = `chat-${Date.now()}`;
      const newSession: ChatSession = {
        id: targetSessionId,
        title: text.slice(0, 30) + (text.length > 30 ? '...' : ''),
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      };
      setSessions(prev => [newSession, ...prev]);
      setCurrentSessionId(targetSessionId);
      await saveChatSession(newSession);
    }

    const now = new Date();
    const timeString = now.toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' });

    // Append User Message
    const userMessage: ChatMessage = {
      id: `msg-${Date.now()}-u`,
      role: 'user',
      text: text.trim(),
      timestamp: timeString
    };

    const newMessagesList = [...messages, userMessage];
    setMessages(newMessagesList);
    setIsLoading(true);

    // Save user message to Firestore/storage
    await saveChatMessage(targetSessionId, userMessage);

    // If first message in session, update title
    if (messages.length === 0) {
      const generatedTitle = text.trim().slice(0, 35) + (text.length > 35 ? '...' : '');
      const updatedSession: ChatSession = {
        id: targetSessionId,
        title: generatedTitle,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
        lastMessage: text.trim()
      };
      setSessions(prev => prev.map(s => s.id === targetSessionId ? updatedSession : s));
      await saveChatSession(updatedSession);
    }

    try {
      // Call backend API /api/chat
      const response = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          messages: newMessagesList.map(m => ({ role: m.role, content: m.text })),
          userMessage: text.trim()
        })
      });

      if (!response.ok) {
        const errBody = await response.json().catch(() => null);
        throw new Error(errBody?.error || 'Gagal menghubungi asisten servis.');
      }

      const data = await response.json();

      // Formulate assistant message
      const assistantMessage: ChatMessage = {
        id: `msg-${Date.now()}-a`,
        role: 'assistant',
        text: data.reply || 'Halo Kak, ada yang bisa dibantu lagi?',
        timestamp: new Date().toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' }),
        serviceData: data.service || null,
        suggestions: data.suggestions || []
      };

      setMessages(prev => [...prev, assistantMessage]);
      await saveChatMessage(targetSessionId, assistantMessage);

      // Refresh services if service was matched or touched
      if (data.service) {
        const freshServices = await getServiceRecords();
        setServices(freshServices);
      }
    } catch (err: any) {
      console.error('Error sending message:', err);
      const errorMessage: ChatMessage = {
        id: `msg-${Date.now()}-err`,
        role: 'assistant',
        text: err?.message || 'Halo Kak, mohon maaf sedang terjadi gangguan koneksi sementara. Silakan coba kembali atau gunakan tombol Cek Resi di atas.',
        timestamp: new Date().toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' })
      };
      setMessages(prev => [...prev, errorMessage]);
      await saveChatMessage(targetSessionId, errorMessage);
    } finally {
      setIsLoading(false);
    }
  };

  // Staff Admin Actions (strictly gated by /ascmin route + Firebase Auth user)
  const ensureAdminAuthorized = () => {
    if (!canAccessAdminCrud(isAdminRoute, adminUser)) {
      throw new Error('Akses ditolak: Silakan login sebagai admin terlebih dahulu.');
    }
  };

  const handleAddService = async (newRecordData: Omit<ServiceRecord, 'id' | 'createdAt' | 'updatedAt'>) => {
    ensureAdminAuthorized();
    const record: ServiceRecord = {
      ...newRecordData,
      id: newRecordData.receiptNumber,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };
    await saveServiceRecord(record);
    const updated = await getServiceRecords();
    setServices(updated);
  };

  const handleUpdateStatus = async (id: string, newStatus: ServiceStatus, notes?: string) => {
    ensureAdminAuthorized();
    await updateServiceRecord(id, {
      status: newStatus,
      ...(notes ? { technicianNotes: notes } : {})
    });
    const updated = await getServiceRecords();
    setServices(updated);
  };

  const handleUpdateService = async (id: string, updates: Partial<ServiceRecord>) => {
    ensureAdminAuthorized();
    await updateServiceRecord(id, updates);
    const updated = await getServiceRecords();
    setServices(updated);
  };

  const handleDeleteService = async (id: string) => {
    ensureAdminAuthorized();
    await deleteServiceRecord(id);
    const updated = await getServiceRecords();
    setServices(updated);
  };

  const handleExitAdminPortal = () => {
    const publicUrl = getPublicReturnUrl(window.location);
    window.history.replaceState(null, '', publicUrl);
    setIsAdminRoute(false);
  };

  const handleLogoutAdmin = async () => {
    await logoutAdmin();
  };

  const handleTestReceiptInChat = (receiptNumber: string) => {
    handleExitAdminPortal();
    setActiveView('chat');
    handleSendMessage(`Cek status servis nomor resi ${receiptNumber}`);
  };

  const isAuthorizedAdmin = canAccessAdminCrud(isAdminRoute, adminUser);

  // Render dedicated full-page Admin portal when accessed via /ascmin
  if (isAdminRoute) {
    if (!authReady) {
      return (
        <div className="min-h-screen w-screen bg-[#F9FAFB] flex items-center justify-center p-6 font-sans antialiased">
          <div className="bg-white rounded-2xl px-6 py-4 shadow-xs border border-slate-200 text-xs font-medium text-slate-700">
            Memverifikasi sesi admin...
          </div>
        </div>
      );
    }

    if (!isAuthorizedAdmin) {
      return <AdminLoginPage onExitAdminPortal={handleExitAdminPortal} />;
    }

    return (
      <AdminPage
        adminUser={adminUser}
        onExitAdminPortal={handleExitAdminPortal}
        onLogout={handleLogoutAdmin}
        services={services}
        onAddService={handleAddService}
        onUpdateStatus={handleUpdateStatus}
        onUpdateService={handleUpdateService}
        onDeleteService={handleDeleteService}
        onTestReceiptInChat={handleTestReceiptInChat}
      />
    );
  }

  return (
    <div className="flex h-dvh w-full overflow-hidden bg-white text-slate-900 font-sans antialiased">
      {/* Sidebar Left (Desktop static, Mobile off-canvas drawer) */}
      <Sidebar
        sessions={sessions}
        currentSessionId={currentSessionId}
        onSelectSession={handleSelectSession}
        onNewChat={handleNewChat}
        onDeleteSession={handleDeleteSession}
        onOpenStatusCheck={() => setIsStatusCheckOpen(true)}
        onOpenTariffs={() => setIsTariffOpen(true)}
        activeView={activeView}
        setActiveView={setActiveView}
        isCollapsed={isSidebarCollapsed}
        onToggleCollapse={() => setIsSidebarCollapsed(prev => !prev)}
        isMobileOpen={isMobileSidebarOpen}
        onCloseMobile={() => setIsMobileSidebarOpen(false)}
      />

      {/* Main Chat Area */}
      <main className="flex-1 min-w-0 flex flex-col h-full overflow-hidden relative">
        <ChatArea
          messages={messages}
          isLoading={isLoading}
          onSendMessage={handleSendMessage}
          onOpenStatusCheck={() => setIsStatusCheckOpen(true)}
          onOpenTariffs={() => setIsTariffOpen(true)}
          onOpenDetails={() => {
            setIsStatusCheckOpen(true);
          }}
          isSidebarCollapsed={isSidebarCollapsed}
          onToggleSidebar={() => setIsSidebarCollapsed(prev => !prev)}
          onOpenMobileSidebar={() => setIsMobileSidebarOpen(true)}
        />
      </main>

      {/* Direct Status Check Modal */}
      <StatusCheckModal
        isOpen={isStatusCheckOpen}
        onClose={() => setIsStatusCheckOpen(false)}
        onSearchReceipt={getServiceByReceipt}
        onAskInChat={(receiptNumber) => {
          handleSendMessage(`Tolong cek status servis perangkat saya dengan nomor resi ${receiptNumber}`);
        }}
      />

      {/* Official Tariffs Modal */}
      <TariffModal
        isOpen={isTariffOpen}
        onClose={() => setIsTariffOpen(false)}
        onAskServiceInChat={handleSendMessage}
      />
    </div>
  );
}
