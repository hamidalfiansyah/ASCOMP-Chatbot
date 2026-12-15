import express from 'express';
import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';
import { GoogleGenAI, ThinkingLevel } from '@google/genai';
import {
  analyzeChatTurn,
  buildAscompSystemInstruction,
  buildGeminiContents,
  buildTurnContextForPrompt,
  extractReplyAndSuggestions,
  findServiceByReceipt as findReceiptInRecords,
} from './src/utils/chatGroundings';
import {
  extractBearerToken,
  getConfiguredFirebaseProjectId,
  verifyFirebaseIdToken,
} from './src/utils/firebaseAuthServer';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const port = process.env.PORT ? parseInt(process.env.PORT, 10) : 3000;

app.use(express.json());

// In-memory store for service records with realistic ASCOMP seed data
export interface ServiceRecord {
  id: string;
  receiptNumber: string;
  customerName: string;
  customerPhone: string;
  deviceType: 'Smartphone';
  deviceModel: string;
  issueDescription: string;
  status: 'Menunggu Antrean' | 'Sedang Dicek' | 'Dalam Perbaikan' | 'Selesai & Siap Diambil';
  estimatedCost: string;
  estimatedTime: string;
  technicianNotes: string;
  createdAt: string;
  updatedAt: string;
}

// In-memory store for service records
let serviceRecords: ServiceRecord[] = [];

// Helper to find service by receipt number
function findServiceByReceipt(receiptNumber: string): ServiceRecord | undefined {
  return findReceiptInRecords(serviceRecords, receiptNumber);
}

const ASCOMP_SYSTEM_INSTRUCTION = buildAscompSystemInstruction();

// API Routes
app.get('/api/health', (req, res) => {
  res.json({
    status: 'ok',
    store: 'ASCOMP',
    hours: '09:00 - 21:00 WIB',
    warranty: '7 Hari',
    hasApiKey: Boolean(process.env.GEMINI_API_KEY)
  });
});

// Get all service records
app.get('/api/services', (req, res) => {
  res.json(serviceRecords);
});

// Search service by receipt
app.get('/api/services/:receiptNumber', (req, res) => {
  const { receiptNumber } = req.params;
  const found = findServiceByReceipt(receiptNumber);
  if (found) {
    res.json({ success: true, service: found });
  } else {
    res.status(404).json({ success: false, message: 'Nomor resi tidak ditemukan dalam sistem ASCOMP.' });
  }
});

// Auth middleware for Admin CRUD endpoints
async function requireAdminAuth(
  req: express.Request,
  res: express.Response,
  next: express.NextFunction
) {
  const token = extractBearerToken(req.headers.authorization);
  if (!token) {
    return res.status(401).json({
      error: 'Akses ditolak: Login admin via Firebase Authentication diperlukan.',
    });
  }

  try {
    const projectId = getConfiguredFirebaseProjectId();
    const verified = await verifyFirebaseIdToken(token, projectId);
    (req as express.Request & { adminUser?: typeof verified }).adminUser = verified;
    next();
  } catch (err) {
    return res.status(401).json({
      error: err instanceof Error ? err.message : 'Token autentikasi admin tidak valid.',
    });
  }
}

const ALLOWED_SERVICE_STATUSES = new Set<ServiceRecord['status']>([
  'Menunggu Antrean',
  'Sedang Dicek',
  'Dalam Perbaikan',
  'Selesai & Siap Diambil',
]);

// Create service record (Admin)
app.post('/api/services', requireAdminAuth, (req, res) => {
  const {
    receiptNumber,
    customerName,
    customerPhone,
    deviceModel,
    issueDescription,
    status,
    estimatedCost,
    estimatedTime,
    technicianNotes
  } = req.body || {};

  if (typeof customerName !== 'string' || !customerName.trim() || typeof deviceModel !== 'string' || !deviceModel.trim()) {
    return res.status(400).json({ error: 'Nama pelanggan dan model perangkat wajib diisi.' });
  }

  // Generate receipt if not provided
  const generatedReceipt =
    typeof receiptNumber === 'string' && receiptNumber.trim()
      ? receiptNumber.trim().toUpperCase().slice(0, 30)
      : `ASC-${Math.floor(1000 + Math.random() * 9000)}`;

  const validatedStatus: ServiceRecord['status'] = ALLOWED_SERVICE_STATUSES.has(status)
    ? status
    : 'Menunggu Antrean';

  const newRecord: ServiceRecord = {
    id: generatedReceipt,
    receiptNumber: generatedReceipt,
    customerName: customerName.trim().slice(0, 100),
    customerPhone: typeof customerPhone === 'string' && customerPhone.trim() ? customerPhone.trim().slice(0, 25) : '-',
    deviceType: 'Smartphone',
    deviceModel: deviceModel.trim().slice(0, 100),
    issueDescription: typeof issueDescription === 'string' && issueDescription.trim() ? issueDescription.trim().slice(0, 500) : 'Pengecekan umum',
    status: validatedStatus,
    estimatedCost: typeof estimatedCost === 'string' && estimatedCost.trim() ? estimatedCost.trim().slice(0, 80) : 'Rp 50.000',
    estimatedTime: typeof estimatedTime === 'string' && estimatedTime.trim() ? estimatedTime.trim().slice(0, 50) : '1 Hari',
    technicianNotes: typeof technicianNotes === 'string' && technicianNotes.trim() ? technicianNotes.trim().slice(0, 500) : 'Menunggu tindakan awal teknisi.',
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString()
  };

  serviceRecords.unshift(newRecord);
  res.status(201).json({ success: true, service: newRecord });
});

// Update service status (Admin)
app.put('/api/services/:id', requireAdminAuth, (req, res) => {
  const { id } = req.params;
  const index = serviceRecords.findIndex(s => s.id === id || s.receiptNumber === id);
  if (index === -1) {
    return res.status(404).json({ error: 'Data servis tidak ditemukan.' });
  }

  const existing = serviceRecords[index];
  const body = req.body || {};
  const nextStatus: ServiceRecord['status'] = ALLOWED_SERVICE_STATUSES.has(body.status)
    ? body.status
    : existing.status;

  const updated: ServiceRecord = {
    ...existing,
    receiptNumber: typeof body.receiptNumber === 'string' && body.receiptNumber.trim()
      ? body.receiptNumber.trim().toUpperCase().slice(0, 30)
      : existing.receiptNumber,
    customerName: typeof body.customerName === 'string' && body.customerName.trim()
      ? body.customerName.trim().slice(0, 100)
      : existing.customerName,
    customerPhone: typeof body.customerPhone === 'string'
      ? body.customerPhone.trim().slice(0, 25)
      : existing.customerPhone,
    deviceType: 'Smartphone',
    deviceModel: typeof body.deviceModel === 'string' && body.deviceModel.trim()
      ? body.deviceModel.trim().slice(0, 100)
      : existing.deviceModel,
    issueDescription: typeof body.issueDescription === 'string'
      ? body.issueDescription.trim().slice(0, 500)
      : existing.issueDescription,
    status: nextStatus,
    estimatedCost: typeof body.estimatedCost === 'string'
      ? body.estimatedCost.trim().slice(0, 80)
      : existing.estimatedCost,
    estimatedTime: typeof body.estimatedTime === 'string'
      ? body.estimatedTime.trim().slice(0, 50)
      : existing.estimatedTime,
    technicianNotes: typeof body.technicianNotes === 'string'
      ? body.technicianNotes.trim().slice(0, 500)
      : existing.technicianNotes,
    updatedAt: new Date().toISOString()
  };

  serviceRecords[index] = updated;
  res.json({ success: true, service: updated });
});

// Delete service record (Admin)
app.delete('/api/services/:id', requireAdminAuth, (req, res) => {
  const { id } = req.params;
  serviceRecords = serviceRecords.filter(s => s.id !== id && s.receiptNumber !== id);
  res.json({ success: true });
});

// Call primary free-tier Gemini model, falling back to secondary free-tier model with brief 503 retry
async function callGeminiWithModelFallback(
  ai: GoogleGenAI,
  contents: ReturnType<typeof buildGeminiContents>,
  systemInstruction: string
): Promise<string> {
  const attempts: Array<{ model: string; useLowThinking: boolean; delayMs: number }> = [
    { model: 'gemini-4-hydrogen', useLowThinking: true, delayMs: 0 },
    { model: 'gemini-3.1-flash-lite', useLowThinking: false, delayMs: 0 },
    { model: 'gemini-3.1-flash-lite', useLowThinking: false, delayMs: 800 },
  ];

  let lastError: unknown;

  for (let i = 0; i < attempts.length; i++) {
    const { model, useLowThinking, delayMs } = attempts[i];
    if (delayMs > 0) {
      await new Promise((r) => setTimeout(r, delayMs));
    }
    try {
      const response = await ai.models.generateContent({
        model,
        contents,
        config: {
          systemInstruction,
          ...(useLowThinking ? { thinkingConfig: { thinkingLevel: ThinkingLevel.LOW } } : {}),
        },
      });
      const text = response.text?.trim() || '';
      if (text) return text;
      throw new Error('Model mengembalikan respons kosong.');
    } catch (err: any) {
      lastError = err;
      const msg = String(err?.message || '');
      const status = err?.status;
      const shouldTryNextModel =
        status === 429 ||
        status === 503 ||
        status === 500 ||
        msg.includes('503') ||
        msg.includes('429') ||
        msg.includes('UNAVAILABLE') ||
        msg.includes('RESOURCE_EXHAUSTED');

      if (!shouldTryNextModel || i === attempts.length - 1) {
        throw err;
      }
      console.warn(`Model ${model} temporarily busy (${status || msg}), trying next fallback attempt.`);
    }
  }

  throw lastError;
}

// /api/chat endpoint
app.post('/api/chat', async (req, res) => {
  try {
    const { messages, userMessage } = req.body;

    const query = (
      userMessage ||
      (Array.isArray(messages) && messages.length > 0 ? messages[messages.length - 1].content : '') ||
      ''
    ).trim();

    if (!query) {
      return res.status(400).json({ error: 'Pesan obrolan tidak boleh kosong.' });
    }

    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey || apiKey === 'MY_GEMINI_API_KEY' || apiKey === 'YOUR_GEMINI_API_KEY') {
      return res.status(503).json({
        error:
          'Layanan AI asisten belum terhubung dengan kunci API yang aktif. Silakan periksa pengaturan GEMINI_API_KEY di panel Settings > Secrets.',
      });
    }

    const analysis = analyzeChatTurn(messages, query, serviceRecords);
    const dynamicContext = buildTurnContextForPrompt(analysis);
    const finalSystemInstruction = `${ASCOMP_SYSTEM_INSTRUCTION}\n\n${dynamicContext}`;
    const contents = buildGeminiContents(messages, query);

    const ai = new GoogleGenAI({
      apiKey,
      httpOptions: {
        headers: {
          'User-Agent': 'aistudio-build',
        },
      },
    });

    const rawReply = await callGeminiWithModelFallback(ai, contents, finalSystemInstruction);
    const { reply, suggestions } = extractReplyAndSuggestions(rawReply, analysis);

    res.json({
      reply,
      suggestions,
      service: analysis.matchedService || null,
    });
  } catch (err: any) {
    console.error('Error handling /api/chat:', err);
    const status = typeof err?.status === 'number' && err.status >= 400 ? err.status : 502;
    const errorMsg =
      status === 429
        ? 'Halo Kak, permintaan chat sedang padat sehingga mencapai batas kuota sementara. Silakan tunggu sekitar 30 detik lalu kirim ulang pertanyaan Kakak ya.'
        : 'Halo Kak, asisten AI ASCOMP sedang mengalami gangguan sementara saat memproses jawaban. Silakan coba kirim ulang pertanyaan Kakak sebentar lagi.';
    res.status(status).json({
      error: errorMsg,
      details: err?.message,
    });
  }
});

// Mount Vite or serve static files
async function startServer() {
  if (process.env.NODE_ENV !== 'production') {
    const { createServer } = await import('vite');
    const vite = await createServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    app.use(express.static(path.resolve(__dirname, 'dist')));
    app.get('*', (req, res) => {
      res.sendFile(path.resolve(__dirname, 'dist', 'index.html'));
    });
  }

  app.listen(port, '0.0.0.0', () => {
    console.log(`ASCOMP Chatbot server running at http://localhost:${port}`);
  });
}

startServer();
