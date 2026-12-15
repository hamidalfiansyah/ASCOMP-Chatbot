import test from 'node:test';
import assert from 'node:assert/strict';
import { ASCOMP_TARIFFS } from '../data/tariffs';
import {
  analyzeChatTurn,
  ASCOMP_STORE_LOCATION,
  buildAscompSystemInstruction,
  buildGeminiContents,
  buildTariffCatalogText,
  buildTurnContextForPrompt,
  extractReplyAndSuggestions,
  ServiceRecordLike,
  stripEmojis,
} from './chatGroundings';

const SAMPLE_SERVICES: ServiceRecordLike[] = [
  {
    id: 'ASC-1001',
    receiptNumber: 'ASC-1001',
    customerName: 'Budi Santoso',
    customerPhone: '081234567890',
    deviceType: 'Smartphone',
    deviceModel: 'Samsung Galaxy A52',
    issueDescription: 'Layar pecah & retak setelah terjatuh',
    status: 'Dalam Perbaikan',
    estimatedCost: 'Rp 350.000 (LCD Premium)',
    estimatedTime: '1 - 2 Jam',
    technicianNotes: 'Pemasangan modul layar baru.',
    createdAt: '2026-01-01T10:00:00.000Z',
    updatedAt: '2026-01-01T11:00:00.000Z',
  },
];

test('tariff catalog and system instruction include all 23 official tariffs and anti-hallucination rules', () => {
  const catalog = buildTariffCatalogText();
  const instruction = buildAscompSystemInstruction();

  for (const item of ASCOMP_TARIFFS) {
    assert.ok(catalog.includes(item.name), `Missing tariff name: ${item.name}`);
    assert.ok(catalog.includes(item.price), `Missing tariff price: ${item.price}`);
  }

  assert.ok(instruction.includes('ANTI-HALUSINASI KETAT'));
  assert.ok(instruction.includes('TANPA EMOJI'));
  assert.ok(instruction.includes('Smartphone Android'));
  assert.ok(instruction.includes('09:00 - 21:00 WIB'));
});

test('analyzeChatTurn prioritizes the latest user question over older conversation topics', () => {
  const history = [
    { role: 'user', content: 'Baterai HP Samsung A52 saya cepat drop' },
    { role: 'assistant', content: 'Baik Kak, untuk baterai Samsung A52...' },
  ];

  const analysis = analyzeChatTurn(
    history,
    'Oh iya, kalau speaker musik saya juga sember biayanya berapa?',
    SAMPLE_SERVICES
  );

  assert.equal(analysis.latestAndroidDevice, 'Samsung A52');
  assert.ok(
    analysis.currentIssueFocus?.includes('Speaker Musik'),
    `Expected speaker focus, got: ${analysis.currentIssueFocus}`
  );
  assert.ok(
    !analysis.currentIssueFocus?.includes('Baterai'),
    'Old battery topic must not hijack new speaker question'
  );
  assert.equal(analysis.asksPriceOrDuration, true);
});

test('analyzeChatTurn handles receipt matches and explicitly flags unknown receipts', () => {
  const found = analyzeChatTurn([], 'Cek resi ASC-1001 dong', SAMPLE_SERVICES);
  assert.equal(found.requestedReceiptNumber, 'ASC-1001');
  assert.equal(found.matchedService?.customerName, 'Budi Santoso');

  const missing = analyzeChatTurn([], 'Tolong cek status resi ASC-9999', SAMPLE_SERVICES);
  assert.equal(missing.requestedReceiptNumber, 'ASC-9999');
  assert.equal(missing.matchedService, null);

  const promptContext = buildTurnContextForPrompt(missing);
  assert.ok(promptContext.includes('TIDAK DITEMUKAN'));
  assert.ok(promptContext.includes('ASC-9999'));
});

test('analyzeChatTurn detects out-of-scope Apple and Laptop inquiries', () => {
  const iphone = analyzeChatTurn([], 'Bisa ganti baterai iPhone 13?', SAMPLE_SERVICES);
  assert.equal(iphone.isAppleInquiry, true);

  const laptop = analyzeChatTurn([], 'Bisa servis engsel laptop Asus?', SAMPLE_SERVICES);
  assert.equal(laptop.isLaptopInquiry, true);
});

test('buildGeminiContents strips suggestion tags, leading model turns, and keeps valid alternating roles', () => {
  const contents = buildGeminiContents(
    [
      { role: 'assistant', content: 'Halo Kak!' },
      { role: 'user', content: 'HP saya Samsung A52' },
      { role: 'assistant', content: 'Kendalanya apa Kak? [SUGGESTIONS: LCD | Baterai]' },
      { role: 'user', content: 'Ganti kaca kamera berapa?' },
    ],
    'Ganti kaca kamera berapa?'
  );

  assert.equal(contents[0].role, 'user');
  assert.equal(contents.length, 3);
  assert.equal(contents[1].parts[0].text, 'Kendalanya apa Kak?');
  assert.equal(contents[2].parts[0].text, 'Ganti kaca kamera berapa?');
});

test('extractReplyAndSuggestions removes all emojis and parses suggestions cleanly', () => {
  const raw =
    'Halo Kak! 😊 Biaya ganti kaca kamera luar Rp 30.000 🛠️ estimasi 45 menit ya ✅.\n[SUGGESTIONS: Jadwal Toko 😊 | Cek Resi | Konsultasi Lain 🔧]';
  const parsed = extractReplyAndSuggestions(raw, {
    matchedService: null,
    isAppleInquiry: false,
    isLaptopInquiry: false,
  });

  assert.equal(stripEmojis(parsed.reply), parsed.reply);
  assert.ok(!parsed.reply.includes('😊'));
  assert.ok(!parsed.reply.includes('🛠️'));
  assert.ok(!parsed.reply.includes('[SUGGESTIONS'));
  assert.deepEqual(parsed.suggestions, ['Jadwal Toko', 'Cek Resi', 'Konsultasi Lain']);
});

test('analyzeChatTurn reflects updated tariff prices in currentIssueFocus', () => {
  const lcd = analyzeChatTurn([], 'Ganti LCD Samsung A52 berapa?', SAMPLE_SERVICES);
  assert.ok(lcd.currentIssueFocus?.includes('Basic Rp 250.000'));
  assert.ok(lcd.currentIssueFocus?.includes('1 Jam'));

  const bat = analyzeChatTurn([], 'Ganti baterai HP berapa?', SAMPLE_SERVICES);
  assert.ok(bat.currentIssueFocus?.includes('Rp 250.000 - Rp 350.000'));
  assert.ok(bat.currentIssueFocus?.includes('1 Jam'));
});

test('analyzeChatTurn, prompt context, and extractReplyAndSuggestions include store address and Maps link for location inquiries', () => {
  const instruction = buildAscompSystemInstruction();
  assert.ok(instruction.includes(ASCOMP_STORE_LOCATION.address));
  assert.ok(instruction.includes(ASCOMP_STORE_LOCATION.mapsUrl));

  const loc = analyzeChatTurn([], 'Lokasi toko ASCOMP dimana ya?', SAMPLE_SERVICES);
  assert.equal(loc.asksLocation, true);
  assert.equal(loc.asksStoreInfoOrAddress, true);

  const ctx = buildTurnContextForPrompt(loc);
  assert.ok(ctx.includes(ASCOMP_STORE_LOCATION.address));
  assert.ok(ctx.includes(ASCOMP_STORE_LOCATION.mapsUrl));

  const fallbackReply = extractReplyAndSuggestions(
    'Halo Kak, toko kami buka setiap hari pukul 09:00 - 21:00 WIB.',
    {
      matchedService: null,
      isAppleInquiry: false,
      isLaptopInquiry: false,
      asksLocation: true,
    }
  );
  assert.ok(fallbackReply.reply.includes(ASCOMP_STORE_LOCATION.address));
  assert.ok(fallbackReply.reply.includes(ASCOMP_STORE_LOCATION.mapsUrl));
});
