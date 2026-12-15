import { initializeApp, getApps, FirebaseApp } from 'firebase/app';
import {
  getAuth,
  signInWithEmailAndPassword,
  signOut,
  onAuthStateChanged,
  Auth,
  User,
} from 'firebase/auth';
import {
  getFirestore,
  initializeFirestore,
  disableNetwork,
  Firestore,
  collection,
  doc,
  setDoc,
  getDocs,
  getDoc,
  deleteDoc,
  query,
  orderBy,
} from 'firebase/firestore';
import { ChatSession, ChatMessage, ServiceRecord, ServiceStatus } from './types';
import {
  isPermissionDeniedError,
  isUnavailableOrTimeoutError,
  runWithTimeout,
} from './utils/firestoreErrors';

// Load Firebase configuration from environment variables
const getFirebaseConfig = () => {
  const env = import.meta.env;

  if (env.VITE_FIREBASE_CONFIG) {
    try {
      return JSON.parse(env.VITE_FIREBASE_CONFIG);
    } catch (e) {
      console.warn('Gagal mem-parsing VITE_FIREBASE_CONFIG JSON:', e);
    }
  }

  const apiKey = env.VITE_FIREBASE_API_KEY;
  const projectId = env.VITE_FIREBASE_PROJECT_ID;

  if (apiKey && projectId && !apiKey.includes('AIzaSy...') && !apiKey.includes('YOUR_')) {
    return {
      apiKey: env.VITE_FIREBASE_API_KEY,
      authDomain: env.VITE_FIREBASE_AUTH_DOMAIN || `${projectId}.firebaseapp.com`,
      projectId: env.VITE_FIREBASE_PROJECT_ID,
      storageBucket: env.VITE_FIREBASE_STORAGE_BUCKET || `${projectId}.appspot.com`,
      messagingSenderId: env.VITE_FIREBASE_MESSAGING_SENDER_ID || '',
      appId: env.VITE_FIREBASE_APP_ID || '',
    };
  }

  return null;
};

const firebaseConfig = getFirebaseConfig();

let app: FirebaseApp | null = null;
export let db: Firestore | null = null;
export let auth: Auth | null = null;
let firestorePermissionDenied = false;
let firestoreUnavailable = false;

function canUseFirestore(): boolean {
  return db !== null && !firestorePermissionDenied && !firestoreUnavailable;
}

function handleFirestoreFallback(context: string, err: unknown): void {
  if (isPermissionDeniedError(err)) {
    if (!firestorePermissionDenied) {
      firestorePermissionDenied = true;
      console.warn(
        `Firestore (${context}) ditolak oleh Security Rules project Firebase Anda. Aplikasi otomatis menggunakan penyimpanan lokal browser. Untuk mengaktifkan sinkronisasi cloud, salin isi file firestore.rules ke Firebase Console -> Firestore Database -> Rules.`
      );
    }
    return;
  }
  if (isUnavailableOrTimeoutError(err)) {
    if (!firestoreUnavailable) {
      firestoreUnavailable = true;
      if (db) {
        disableNetwork(db).catch(() => {});
      }
      console.info(
        `Firestore (${context}) belum dapat dijangkau saat ini. Aplikasi otomatis menggunakan penyimpanan lokal browser.`
      );
    }
    return;
  }
  console.warn(`Firestore ${context} warning, using local fallback:`, err);
}

function stripUndefined<T extends object>(obj: T): T {
  const result: Record<string, unknown> = {};
  for (const [key, value] of Object.entries(obj)) {
    if (value !== undefined) {
      result[key] = value;
    }
  }
  return result as T;
}

function ensureAuth(): Auth | null {
  if (auth) return auth;
  if (!app) return null;
  try {
    auth = getAuth(app);
    return auth;
  } catch (error) {
    console.warn('Firebase Auth gagal diinisialisasi:', error);
    return null;
  }
}

if (firebaseConfig) {
  try {
    app = getApps().length === 0 ? initializeApp(firebaseConfig) : getApps()[0];
    const databaseId = import.meta.env.VITE_FIREBASE_DATABASE_ID || '(default)';
    const targetDbId = databaseId !== '(default)' ? databaseId : undefined;
    try {
      db = initializeFirestore(
        app,
        { experimentalForceLongPolling: true, ignoreUndefinedProperties: true },
        targetDbId
      );
    } catch {
      db = getFirestore(app, targetDbId);
    }
    ensureAuth();
    console.log('Firebase Firestore & Auth berhasil diinisialisasi untuk ASCOMP.');
  } catch (error) {
    console.warn('Koneksi Firebase gagal diinisialisasi, beralih ke penyimpanan lokal:', error);
    db = null;
    auth = null;
  }
} else {
  console.info('Firebase belum dikonfigurasi di .env. Menggunakan penyimpanan lokal sinkron otomatis.');
}

export function isFirebaseConfigured(): boolean {
  return canUseFirestore();
}

export function isFirebaseAuthConfigured(): boolean {
  return ensureAuth() !== null;
}

export async function loginAdminWithEmail(email: string, password: string): Promise<User> {
  const activeAuth = ensureAuth();
  if (!activeAuth) {
    throw new Error(
      'Firebase Authentication belum dikonfigurasi di .env (VITE_FIREBASE_API_KEY & VITE_FIREBASE_PROJECT_ID).'
    );
  }
  const credential = await signInWithEmailAndPassword(activeAuth, email.trim(), password);
  return credential.user;
}

export async function logoutAdmin(): Promise<void> {
  const activeAuth = ensureAuth();
  if (activeAuth) {
    await signOut(activeAuth);
  }
}

export function subscribeToAdminAuth(callback: (user: User | null) => void): () => void {
  const activeAuth = ensureAuth();
  if (!activeAuth) {
    callback(null);
    return () => {};
  }
  return onAuthStateChanged(activeAuth, callback);
}

async function requireAdminToken(): Promise<string> {
  const activeAuth = ensureAuth();
  if (!activeAuth?.currentUser) {
    throw new Error('Akses ditolak: Silakan login sebagai admin melalui /ascmin terlebih dahulu.');
  }
  return activeAuth.currentUser.getIdToken();
}

// --------------------------------------------------------------------------
// Local Storage Fallback Engine (Ensures 100% offline & demo reliability)
// --------------------------------------------------------------------------
const LOCAL_STORAGE_KEYS = {
  SESSIONS: 'ascomp_chat_sessions_v1',
  MESSAGES: 'ascomp_chat_messages_v1',
  SERVICES: 'ascomp_services_v2'
};

const LEGACY_SERVICES_KEY = 'ascomp_services_v1';
const LEGACY_SAMPLE_IDS = new Set(['ASC-1001', 'ASC-1002', 'ASC-1003', 'ASC-1004']);

function getStoredServices(): ServiceRecord[] {
  try {
    const raw = localStorage.getItem(LOCAL_STORAGE_KEYS.SERVICES);
    if (raw) return JSON.parse(raw);

    // Migrate any user-created non-sample records from legacy storage key once
    const legacyRaw = localStorage.getItem(LEGACY_SERVICES_KEY);
    if (legacyRaw) {
      const legacyParsed: ServiceRecord[] = JSON.parse(legacyRaw);
      const realRecords = Array.isArray(legacyParsed)
        ? legacyParsed.filter((s) => !LEGACY_SAMPLE_IDS.has(s.id) && !LEGACY_SAMPLE_IDS.has(s.receiptNumber))
        : [];
      localStorage.setItem(LOCAL_STORAGE_KEYS.SERVICES, JSON.stringify(realRecords));
      localStorage.removeItem(LEGACY_SERVICES_KEY);
      return realRecords;
    }
  } catch (e) {
    console.error('Error reading services from storage:', e);
  }
  return [];
}

function saveStoredServices(records: ServiceRecord[]) {
  try {
    localStorage.setItem(LOCAL_STORAGE_KEYS.SERVICES, JSON.stringify(records));
  } catch (e) {
    console.error('Error saving services to storage:', e);
  }
}

// --------------------------------------------------------------------------
// Chat Sessions CRUD
// --------------------------------------------------------------------------
export async function getChatSessions(): Promise<ChatSession[]> {
  if (canUseFirestore() && db) {
    try {
      const q = query(collection(db, 'chats'), orderBy('updatedAt', 'desc'));
      const snapshot = await runWithTimeout(getDocs(q));
      return snapshot.docs.map(d => ({ id: d.id, ...d.data() } as ChatSession));
    } catch (err) {
      handleFirestoreFallback('getChatSessions', err);
    }
  }

  try {
    const raw = localStorage.getItem(LOCAL_STORAGE_KEYS.SESSIONS);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

export async function saveChatSession(session: ChatSession): Promise<void> {
  const sanitizedSession = stripUndefined({
    ...session,
    title: session.title.slice(0, 120),
    ...(session.lastMessage !== undefined ? { lastMessage: session.lastMessage.slice(0, 4000) } : {})
  });

  // Always update local storage for immediate responsiveness
  try {
    const raw = localStorage.getItem(LOCAL_STORAGE_KEYS.SESSIONS);
    const list: ChatSession[] = raw ? JSON.parse(raw) : [];
    const idx = list.findIndex(s => s.id === sanitizedSession.id);
    if (idx >= 0) {
      list[idx] = sanitizedSession;
    } else {
      list.unshift(sanitizedSession);
    }
    localStorage.setItem(LOCAL_STORAGE_KEYS.SESSIONS, JSON.stringify(list));
  } catch (e) {
    console.warn('Error saving local chat session:', e);
  }

  if (canUseFirestore() && db) {
    try {
      await runWithTimeout(setDoc(doc(db, 'chats', sanitizedSession.id), sanitizedSession, { merge: true }));
    } catch (err) {
      handleFirestoreFallback('saveChatSession', err);
    }
  }
}

export async function deleteChatSession(sessionId: string): Promise<void> {
  try {
    const raw = localStorage.getItem(LOCAL_STORAGE_KEYS.SESSIONS);
    if (raw) {
      const list: ChatSession[] = JSON.parse(raw);
      localStorage.setItem(
        LOCAL_STORAGE_KEYS.SESSIONS, 
        JSON.stringify(list.filter(s => s.id !== sessionId))
      );
    }
    const msgsRaw = localStorage.getItem(LOCAL_STORAGE_KEYS.MESSAGES);
    if (msgsRaw) {
      const msgsMap: Record<string, ChatMessage[]> = JSON.parse(msgsRaw);
      delete msgsMap[sessionId];
      localStorage.setItem(LOCAL_STORAGE_KEYS.MESSAGES, JSON.stringify(msgsMap));
    }
  } catch (e) {
    console.warn('Error deleting local chat session:', e);
  }

  if (canUseFirestore() && db) {
    try {
      await runWithTimeout(deleteDoc(doc(db, 'chats', sessionId)));
    } catch (err) {
      handleFirestoreFallback('deleteChatSession', err);
    }
  }
}

// --------------------------------------------------------------------------
// Chat Messages CRUD
// --------------------------------------------------------------------------
export async function getChatMessages(sessionId: string): Promise<ChatMessage[]> {
  if (canUseFirestore() && db) {
    try {
      const q = query(collection(db, 'chats', sessionId, 'messages'), orderBy('timestamp', 'asc'));
      const snapshot = await runWithTimeout(getDocs(q));
      if (!snapshot.empty) {
        return snapshot.docs.map(d => ({ id: d.id, ...d.data() } as ChatMessage));
      }
    } catch (err) {
      handleFirestoreFallback('getChatMessages', err);
    }
  }

  try {
    const raw = localStorage.getItem(LOCAL_STORAGE_KEYS.MESSAGES);
    if (raw) {
      const map: Record<string, ChatMessage[]> = JSON.parse(raw);
      return map[sessionId] || [];
    }
  } catch (e) {
    console.warn('Error reading local messages:', e);
  }
  return [];
}

export async function saveChatMessage(sessionId: string, message: ChatMessage): Promise<void> {
  const sanitizedMessage = stripUndefined({
    ...message,
    text: message.text.slice(0, 8000),
    ...(message.suggestions ? { suggestions: message.suggestions.slice(0, 10) } : {})
  });

  try {
    const raw = localStorage.getItem(LOCAL_STORAGE_KEYS.MESSAGES);
    const map: Record<string, ChatMessage[]> = raw ? JSON.parse(raw) : {};
    if (!map[sessionId]) {
      map[sessionId] = [];
    }
    const existingIndex = map[sessionId].findIndex(m => m.id === sanitizedMessage.id);
    if (existingIndex >= 0) {
      map[sessionId][existingIndex] = sanitizedMessage;
    } else {
      map[sessionId].push(sanitizedMessage);
    }
    localStorage.setItem(LOCAL_STORAGE_KEYS.MESSAGES, JSON.stringify(map));
  } catch (e) {
    console.warn('Error saving local chat message:', e);
  }

  if (canUseFirestore() && db) {
    try {
      await runWithTimeout(
        setDoc(doc(db, 'chats', sessionId, 'messages', sanitizedMessage.id), sanitizedMessage, { merge: true })
      );
    } catch (err) {
      handleFirestoreFallback('saveChatMessage', err);
    }
  }
}

// --------------------------------------------------------------------------
// Service Records CRUD
// --------------------------------------------------------------------------
export async function getServiceRecords(): Promise<ServiceRecord[]> {
  // First attempt backend API which synchronizes all clients
  try {
    const res = await fetch('/api/services');
    if (res.ok) {
      const data = await res.json();
      if (Array.isArray(data) && data.length > 0) {
        saveStoredServices(data);
        return data;
      }
    }
  } catch {
    // Backend API may be loading
  }

  if (canUseFirestore() && db) {
    try {
      const snapshot = await runWithTimeout(getDocs(collection(db, 'services')));
      if (!snapshot.empty) {
        const list = snapshot.docs.map(d => ({ id: d.id, ...d.data() } as ServiceRecord));
        saveStoredServices(list);
        return list;
      }
    } catch (err) {
      handleFirestoreFallback('getServiceRecords', err);
    }
  }

  return getStoredServices();
}

export async function getServiceByReceipt(receiptNumber: string): Promise<ServiceRecord | null> {
  const clean = receiptNumber.trim().toUpperCase().replace(/[^A-Z0-9-]/g, '');

  // Check backend API first
  try {
    const res = await fetch(`/api/services/${encodeURIComponent(clean)}`);
    if (res.ok) {
      const data = await res.json();
      if (data.success && data.service) {
        return data.service;
      }
    }
  } catch {
    // Ignore and fallback
  }

  if (canUseFirestore() && db) {
    try {
      const docRef = doc(db, 'services', clean);
      const snap = await runWithTimeout(getDoc(docRef));
      if (snap.exists()) {
        return { id: snap.id, ...snap.data() } as ServiceRecord;
      }
    } catch (err) {
      handleFirestoreFallback('getServiceByReceipt', err);
    }
  }

  const list = getStoredServices();
  const found = list.find(s => 
    s.receiptNumber.toUpperCase() === clean || 
    s.receiptNumber.toUpperCase().replace('-', '') === clean.replace('-', '') ||
    clean.includes(s.receiptNumber.toUpperCase())
  );
  return found || null;
}

export async function saveServiceRecord(record: ServiceRecord): Promise<void> {
  const token = await requireAdminToken();
  const sanitizedRecord = stripUndefined(record);

  // Sync to authenticated backend API
  const res = await fetch('/api/services', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify(sanitizedRecord),
  });

  if (res.status === 401 || res.status === 403) {
    const errBody = await res.json().catch(() => null);
    throw new Error(errBody?.error || 'Sesi admin tidak valid. Silakan login ulang.');
  }

  // Sync to local storage
  const list = getStoredServices();
  const idx = list.findIndex(
    (s) => s.id === sanitizedRecord.id || s.receiptNumber === sanitizedRecord.receiptNumber
  );
  if (idx >= 0) {
    list[idx] = sanitizedRecord;
  } else {
    list.unshift(sanitizedRecord);
  }
  saveStoredServices(list);

  // Sync to Firestore if connected (requires authenticated admin per firestore.rules)
  if (canUseFirestore() && db) {
    try {
      await runWithTimeout(
        setDoc(doc(db, 'services', sanitizedRecord.receiptNumber), sanitizedRecord, { merge: true })
      );
    } catch (err) {
      if (isPermissionDeniedError(err)) {
        throw new Error(
          'Izin tulis Firestore ditolak. Pastikan akun admin Anda terdaftar di koleksi admins/{uid} atau sudah memperbarui firestore.rules.'
        );
      }
      handleFirestoreFallback('saveServiceRecord', err);
    }
  }
}

export async function updateServiceRecord(id: string, updates: Partial<ServiceRecord>): Promise<void> {
  const token = await requireAdminToken();
  const list = getStoredServices();
  const idx = list.findIndex((s) => s.id === id || s.receiptNumber === id);
  let updatedRecord: ServiceRecord | null = null;
  if (idx >= 0) {
    list[idx] = {
      ...list[idx],
      ...updates,
      updatedAt: new Date().toISOString(),
    };
    updatedRecord = list[idx];
    saveStoredServices(list);
  }

  // Update authenticated backend API
  const res = await fetch(`/api/services/${encodeURIComponent(id)}`, {
    method: 'PUT',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify(updates),
  });

  if (res.status === 401 || res.status === 403) {
    const errBody = await res.json().catch(() => null);
    throw new Error(errBody?.error || 'Sesi admin tidak valid. Silakan login ulang.');
  }

  // Update Firestore
  if (canUseFirestore() && db && updatedRecord) {
    try {
      await runWithTimeout(
        setDoc(doc(db, 'services', updatedRecord.receiptNumber), stripUndefined(updatedRecord), {
          merge: true,
        })
      );
    } catch (err) {
      if (isPermissionDeniedError(err)) {
        throw new Error(
          'Izin ubah Firestore ditolak. Pastikan akun admin Anda terdaftar di koleksi admins/{uid} atau sudah memperbarui firestore.rules.'
        );
      }
      handleFirestoreFallback('updateServiceRecord', err);
    }
  }
}

export async function deleteServiceRecord(id: string): Promise<void> {
  const token = await requireAdminToken();

  const res = await fetch(`/api/services/${encodeURIComponent(id)}`, {
    method: 'DELETE',
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });

  if (res.status === 401 || res.status === 403) {
    const errBody = await res.json().catch(() => null);
    throw new Error(errBody?.error || 'Sesi admin tidak valid. Silakan login ulang.');
  }

  const list = getStoredServices().filter((s) => s.id !== id && s.receiptNumber !== id);
  saveStoredServices(list);

  if (canUseFirestore() && db) {
    try {
      await runWithTimeout(deleteDoc(doc(db, 'services', id)));
    } catch (err) {
      if (isPermissionDeniedError(err)) {
        throw new Error(
          'Izin hapus Firestore ditolak. Pastikan akun admin Anda terdaftar di koleksi admins/{uid} atau sudah memperbarui firestore.rules.'
        );
      }
      handleFirestoreFallback('deleteServiceRecord', err);
    }
  }
}
