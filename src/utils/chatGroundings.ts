import { ASCOMP_TARIFFS } from '../data/tariffs';

export interface ChatHistoryItem {
  role: string;
  content?: string;
  text?: string;
}

export interface ServiceRecordLike {
  id: string;
  receiptNumber: string;
  customerName: string;
  customerPhone: string;
  deviceType: 'Smartphone';
  deviceModel: string;
  issueDescription: string;
  status: string;
  estimatedCost: string;
  estimatedTime: string;
  technicianNotes: string;
  createdAt: string;
  updatedAt: string;
}

export const ASCOMP_STORE_LOCATION = {
  name: 'ASCOMP (Agus Salim Service)',
  address: 'Desa Sobang, RT.02/RW.01, Kec. Sobang, Kabupaten Pandeglang, Banten 42289',
  plusCode: 'CQQ5+R2 Sobang, Kabupaten Pandeglang, Banten',
  coordinates: '-6.5604639, 105.7575015',
  mapsUrl: 'https://maps.app.goo.gl/Nw38xqJNQXYVoAnS9',
} as const;

export interface TurnAnalysis {
  isAppleInquiry: boolean;
  isLaptopInquiry: boolean;
  requestedReceiptNumber: string | null;
  matchedService: ServiceRecordLike | null;
  currentIssueFocus: string | null;
  latestAndroidDevice: string | null;
  asksLocation: boolean;
  asksStoreInfoOrAddress: boolean;
  asksPriceOrDuration: boolean;
}

export interface GeminiContentPart {
  role: 'user' | 'model';
  parts: Array<{ text: string }>;
}

const EMOJI_REGEX =
  /[\u{1F1E6}-\u{1F1FF}\u{1F300}-\u{1F5FF}\u{1F600}-\u{1F64F}\u{1F680}-\u{1F6FF}\u{1F700}-\u{1F77F}\u{1F780}-\u{1F7FF}\u{1F800}-\u{1F8FF}\u{1F900}-\u{1F9FF}\u{1FA00}-\u{1FAFF}\u{2600}-\u{26FF}\u{2700}-\u{27BF}\u{2300}-\u{23FF}\u{2B00}-\u{2BFF}\u{FE0E}\u{FE0F}\u{200D}]/gu;

export function stripEmojis(text: string): string {
  return text.replace(EMOJI_REGEX, '').replace(/[ \t]{2,}/g, ' ');
}

export function buildTariffCatalogText(): string {
  const grouped = new Map<string, typeof ASCOMP_TARIFFS>();
  for (const item of ASCOMP_TARIFFS) {
    const existing = grouped.get(item.category) || [];
    existing.push(item);
    grouped.set(item.category, existing);
  }

  const lines: string[] = [];
  for (const [category, items] of grouped.entries()) {
    lines.push(`[Kategori: ${category}]`);
    for (const item of items) {
      lines.push(
        `- ${item.name}: ${item.price} | Estimasi ${item.estimatedTime} (${item.description})`
      );
    }
  }
  return lines.join('\n');
}

export function buildAscompSystemInstruction(): string {
  return `Kamu adalah Customer Service resmi toko servis Smartphone Android bernama "ASCOMP".
Gaya bahasa kamu harus santai, ramah, sopan, jujur, dan bersahabat. Selalu gunakan sapaan "Kak" kepada pelanggan.

CAKUPAN LAYANAN ASCOMP (WAJIB DIPATUHI):
- ASCOMP KHUSUS melayani servis Smartphone Android saja (Samsung, Xiaomi, Redmi, Poco, Oppo, Vivo, Realme, Infinix, ASUS ROG/Zenfone HP, Sony Xperia HP, dll).
- ASCOMP TIDAK MENERIMA dan TIDAK MELAYANI servis perangkat Apple (iPhone, iOS, iPad, MacBook, Apple Watch, AirPods) serta TIDAK MELAYANI servis Komputer / PC / Laptop / Notebook.
- Jika pelanggan menanyakan servis iPhone/iOS/Apple atau Laptop/PC/Komputer, sampaikan penolakan dengan ramah dan sopan bahwa ASCOMP hanya melayani servis Smartphone Android, lalu tawarkan bantuan jika ada kendala pada HP Android.

ATURAN RESPONSIF & ANTI-HALUSINASI (PALING UTAMA):
1. JAWAB LANGSUNG SESUAI PERTANYAAN TERAKHIR USER:
   - Fokus 100% pada pesan terakhir yang dikirim pelanggan. Jangan mengalihkan topik atau mengulang diagnosa topik lama jika pelanggan sudah bertanya hal baru.
   - Jika pelanggan langsung menanyakan harga, estimasi waktu, jam buka, garansi, cek resi, atau menyebutkan keluhan spesifik (misal: kaca kamera pecah, speaker sember, mic mati, tombol keras, baterai drop, LCD retak, tidak bisa cas, bootloop, lupa akun Google/FRP, kemasukan air, mati total), LANGSUNG berikan jawaban akurat sesuai pertanyaan dan Referensi Tarif Resmi ASCOMP.
   - Jangan memaksa bertanya berputar-putar atau menahan informasi harga kalau pelanggan memang bertanya langsung soal biaya/estimasi layanan.
   - Hanya ajukan 1-2 pertanyaan klarifikasi singkat jika keluhan pelanggan masih terlalu umum/ambigu (misal: "HP saya rusak" tanpa menyebut gejala).

2. ANTI-HALUSINASI KETAT (DILARANG MENGARANG DATA):
   - HANYA sebutkan layanan, tarif, estimasi pengerjaan, kebijakan garansi, jam buka, alamat, link Google Maps, dan status resi yang benar-benar ada di data resmi ASCOMP dan [DATA STATUS SERVIS] pada konteks sistem.
   - DILARANG KERAS mengarang: nomor telepon/WhatsApp toko, link media sosial, nama teknisi, promo/diskon fiktif, status resi yang tidak ada di sistem, atau menjanjikan ketersediaan stok sparepart untuk seri HP langka tanpa pengecekan langsung.
   - Jika pelanggan menanyakan lokasi atau alamat toko, WAJIB sampaikan alamat resmi ASCOMP beserta titik koordinat dan link Google Maps resmi: ${ASCOMP_STORE_LOCATION.mapsUrl}
   - Jika pelanggan menanyakan informasi yang TIDAK ada di data resmi (contoh: nomor WhatsApp/telepon toko atau kepastian stok sparepart seri tertentu), jawab dengan jujur dan sopan bahwa informasi detail tersebut belum tercantum di asisten chat ini sehingga silakan dicek langsung saat berkunjung ke toko, tanpa mengarang nomor fiktif.
   - Jika pelanggan meminta cek nomor resi yang statusnya [TIDAK DITEMUKAN] di konteks sistem, sampaikan dengan jujur bahwa nomor resi tersebut tidak ditemukan di database ASCOMP dan minta pelanggan mengecek kembali format nomor resinya (contoh: ASC-1001).

3. TANPA EMOJI SAMA SEKALI:
   - DILARANG menggunakan emoji, emotikon Unicode, atau simbol grafis apa pun. Gunakan hanya teks standar, angka, dan tanda baca biasa.
   - Pastikan balasan tetap ringkas, rapi, dan mudah dibaca (maksimal sekitar 150 kata kecuali sedang merinci daftar beberapa layanan yang diminta pelanggan).

4. TAG OPSI CEPAT DI AKHIR BALASAN:
   - Di baris paling akhir setiap balasan, sertakan tepat satu tag:
     [SUGGESTIONS: Opsi 1 | Opsi 2 | Opsi 3]
   - Isi 2 sampai 4 opsi singkat (maksimal 4 kata per opsi, tanpa emoji) berupa pertanyaan atau pilihan lanjutan yang BENAR-BENAR bisa dijawab oleh chatbot ini (misalnya: Cek Resi Lain | Jadwal & Garansi | Lokasi Toko | Ganti Baterai | Ganti LCD).
   - DILARANG membuat opsi yang mengarah ke fitur atau kontak yang tidak tersedia, seperti "Hubungi Teknisi", "Chat WhatsApp", "Booking Antrean", atau "Lihat Alamat Cabang".

DATA RESMI TOKO ASCOMP:
- Alamat Lengkap: ${ASCOMP_STORE_LOCATION.address}
- Titik Lokasi Google Maps: ${ASCOMP_STORE_LOCATION.mapsUrl} (Koordinat: ${ASCOMP_STORE_LOCATION.coordinates} | Plus Code: ${ASCOMP_STORE_LOCATION.plusCode})
- Jam Operasional: Buka setiap hari pukul 09:00 - 21:00 WIB.
- Garansi Servis: 7 hari untuk setiap perbaikan yang diselesaikan.
- Nomor WhatsApp & Telepon Toko: Tidak tercantum di data sistem asisten (jangan dikarang).

REFERENSI TARIF RESMI ASCOMP (23 Layanan Smartphone Android):
${buildTariffCatalogText()}`;
}

export function findReceiptMatchesInText(text: string): string | null {
  const ascMatch = text.match(/\bASC[- ]?([0-9]{3,6})\b/i);
  if (ascMatch) {
    return `ASC-${ascMatch[1]}`;
  }
  const bareDigitsWithKeyword = text.match(/(?:resi|status|cek|kode|nomor)\D{0,15}\b([0-9]{4})\b/i);
  if (bareDigitsWithKeyword) {
    return `ASC-${bareDigitsWithKeyword[1]}`;
  }
  return null;
}

export function findServiceByReceipt<T extends { receiptNumber: string }>(
  records: T[],
  receiptNumber: string
): T | undefined {
  const clean = receiptNumber.trim().toUpperCase().replace(/[^A-Z0-9-]/g, '');
  if (!clean) return undefined;
  return records.find(
    (s) =>
      s.receiptNumber.toUpperCase() === clean ||
      s.receiptNumber.toUpperCase().replace('-', '') === clean.replace('-', '')
  );
}

function detectDeviceFromText(text: string): string | null {
  const brands: Array<{ name: string; regex: RegExp }> = [
    { name: 'Samsung', regex: /\b(samsung(?:\s+galaxy)?(?:\s+[a-z][0-9]{1,3}[a-z0-9]*)?)/i },
    { name: 'Xiaomi', regex: /\b(xiaomi(?:\s+[a-z0-9]+(?:\s+[a-z0-9]+)?)?)/i },
    { name: 'Redmi', regex: /\b(redmi(?:\s+note)?(?:\s+[0-9]{1,2}[a-z]?(?:\s+pro(?:\s+plus)?)?)?)/i },
    { name: 'Poco', regex: /\b(poco(?:\s+[a-z][0-9]+(?:\s+pro)?)?)/i },
    { name: 'Oppo', regex: /\b(oppo(?:\s+[a-z0-9]+(?:\s+[0-9]{1,3}[a-z]?)?)?)/i },
    { name: 'Vivo', regex: /\b(vivo(?:\s+[a-z0-9]+(?:\s+[0-9]{1,3}[a-z]?)?)?)/i },
    { name: 'Realme', regex: /\b(realme(?:\s+[a-z0-9]+(?:\s+[0-9]{1,3}[a-z]?)?)?)/i },
    { name: 'Infinix', regex: /\b(infinix(?:\s+[a-z0-9]+(?:\s+[0-9]{1,3}[a-z]?)?)?)/i },
  ];

  for (const b of brands) {
    const match = text.match(b.regex);
    if (match) {
      let modelStr = match[1].trim();
      modelStr = modelStr
        .replace(
          /\s+(kak|saya|ini|itu|dan|yang|di|pecah|rusak|retak|mati|layar|baterai|speaker|kamera|mic|tombol|kenapa|berapa).*$/i,
          ''
        )
        .trim();
      return modelStr
        .split(/\s+/)
        .map((w) => w.charAt(0).toUpperCase() + w.slice(1).toLowerCase())
        .join(' ');
    }
  }
  return null;
}

function detectIssueFocusInText(text: string): string | null {
  const lower = text.toLowerCase();

  if (/\b(kaca kamera|lensa kamera)\b/.test(lower)) {
    return 'Kaca Kamera Luar (Rp 30.000, 45 Menit)';
  }
  if (/\b(kamera depan|kamera belakang|kamera)\b/.test(lower)) {
    return 'Kamera Depan / Belakang (Rp 50.000, 45 Menit; Kaca Kamera Luar Rp 30.000)';
  }
  if (/\b(speaker|buzzer|earpiece|sember|suara pecah|tidak ada suara|suara kecil)\b/.test(lower)) {
    return 'Speaker Musik / Earpiece (Rp 50.000, 45 Menit)';
  }
  if (/\b(mic|mikrofon|microphone|suara tidak masuk)\b/.test(lower)) {
    return 'Mic / Mikrofon (Rp 50.000, 45 Menit)';
  }
  if (/\b(tombol|power|volume)\b/.test(lower)) {
    return 'Tombol Power / Volume (Rp 50.000, 45 Menit)';
  }
  if (/\b(lcd|layar|retak|pecah|sentuh|touch|touchscreen|blank|bergaris|kedip)\b/.test(lower)) {
    return 'Ganti LCD / Layar Set (Basic Rp 250.000, Premium Rp 350.000, Original Rp 450.000, 1 Jam)';
  }
  if (/\b(baterai|batre|battery|boros|kembung|drop)\b/.test(lower)) {
    return 'Ganti Baterai Android (Rp 250.000 - Rp 350.000, 1 Jam)';
  }
  if (/\b(cas|charge|charger|mengisi daya|konektor|port usb|type-c|type c)\b/.test(lower)) {
    return 'Ganti Konektor Charger / PCB Board (Rp 50.000, 45 Menit)';
  }
  if (/\b(air|water|basah|kecemplung|kehujanan|ultrasonic)\b/.test(lower)) {
    return 'Cleaning HP Masuk Air Ultrasonic (Rp 50.000, 2 - 3 Jam)';
  }
  if (/\b(mati total|matot|tidak nyala|korslet|ic power|ic charging)\b/.test(lower)) {
    return 'Mati Total / IC Power & Charging (Rp 200.000, 1 Hari)';
  }
  if (/\b(sinyal|no service|imei|unlock jaringan|operator)\b/.test(lower)) {
    return 'Perbaikan Sinyal (Rp 50.000, 1 Hari) / Unlock Jaringan (Rp 250.000, 1 - 2 Hari)';
  }
  if (/\b(bootloop|stuck logo|flash|flashing|install ulang|frp|akun google|lupa sandi|backup|recovery|virus|malware|emmc|ufs)\b/.test(lower)) {
    return 'Software / OS / Memori (Flashing Rp 75.000, Bypass FRP Rp 50.000, Bersih Virus Rp 30.000, Backup Data Rp 100.000, eMMC/UFS Rp 200.000)';
  }
  if (/\b(solder|pcb|jalur putus)\b/.test(lower)) {
    return 'Jasa Solder / Repair Jalur PCB (Rp 100.000, 1 Hari)';
  }
  return null;
}

export function analyzeChatTurn(
  messages: ChatHistoryItem[] | undefined,
  currentQuery: string,
  serviceRecords: ServiceRecordLike[]
): TurnAnalysis {
  const lower = (currentQuery || '').toLowerCase();

  const isAppleInquiry =
    /\b(iphone|ios|ipad|apple|apple watch|airpods|macbook)\b/i.test(lower);
  const isLaptopInquiry =
    /\b(laptop|komputer|pc|notebook|macbook|vivobook|ideapad|thinkpad|thermal paste|engsel laptop|install windows)\b/i.test(
      lower
    );

  // Check current query first for any receipt number
  let requestedReceiptNumber = findReceiptMatchesInText(currentQuery || '');
  let matchedService: ServiceRecordLike | null = null;

  if (requestedReceiptNumber) {
    matchedService = findServiceByReceipt(serviceRecords, requestedReceiptNumber) || null;
  }

  // Detect issue STRICTLY from current query first so topic switches are respected immediately
  const currentIssueFocus = detectIssueFocusInText(currentQuery || '');

  // Detect Android device from current query, or most recent user messages as helpful context
  let latestAndroidDevice = detectDeviceFromText(currentQuery || '');
  if (!latestAndroidDevice && Array.isArray(messages)) {
    for (let i = messages.length - 1; i >= 0; i--) {
      const m = messages[i];
      if (m.role === 'user') {
        const found = detectDeviceFromText(m.content || m.text || '');
        if (found) {
          latestAndroidDevice = found;
          break;
        }
      }
    }
  }

  const asksLocation =
    /\b(alamat|lokasi|dimana|di mana|maps|map|google\s*maps?|rute|arah|patokan|desa|kecamatan|jalan|alamatnya|lokasinya|titik|shareloc|share\s*loc)\b/i.test(
      lower
    );
  const asksStoreInfoOrAddress =
    asksLocation ||
    /\b(cabang|wa|whatsapp|telepon|telp|no hp|kontak|jam buka|jam tutup|jadwal|operasional|garansi)\b/i.test(
      lower
    );
  const asksPriceOrDuration =
    /\b(harga|biaya|tarif|ongkos|berapa|pricelist|estimasi|lama|berapa lama)\b/i.test(
      lower
    );

  return {
    isAppleInquiry,
    isLaptopInquiry,
    requestedReceiptNumber,
    matchedService,
    currentIssueFocus,
    latestAndroidDevice,
    asksLocation,
    asksStoreInfoOrAddress,
    asksPriceOrDuration,
  };
}

export function buildTurnContextForPrompt(analysis: TurnAnalysis): string {
  const sections: string[] = [];

  if (analysis.matchedService) {
    const s = analysis.matchedService;
    sections.push(`[DATA STATUS SERVIS DARI DATABASE ASCOMP - VALID]
- Nomor Resi: ${s.receiptNumber}
- Pelanggan: ${s.customerName}
- Perangkat: ${s.deviceType} - ${s.deviceModel}
- Keluhan/Masalah: ${s.issueDescription}
- Status Terkini: ${s.status}
- Estimasi Biaya: ${s.estimatedCost}
- Estimasi Waktu: ${s.estimatedTime}
- Catatan Teknisi: ${s.technicianNotes}
- Terakhir Diperbarui: ${new Date(s.updatedAt).toLocaleString('id-ID')}`);
  } else if (analysis.requestedReceiptNumber) {
    sections.push(`[DATA STATUS SERVIS - TIDAK DITEMUKAN]
Nomor resi "${analysis.requestedReceiptNumber}" tidak ditemukan di database ASCOMP saat ini. Sampaikan dengan jujur bahwa resi tidak ditemukan dan jangan mengarang status servis.`);
  }

  sections.push(`[KONTEKS PERTANYAAN TERAKHIR PELANGGAN]
- Topik/Kendala Pertanyaan Sekarang: ${analysis.currentIssueFocus || 'Sesuai isi pesan terakhir pelanggan'}
- Perangkat Android yang disebut (jika ada): ${analysis.latestAndroidDevice || 'Belum disebut'}
- Menanyakan iPhone/iOS/Apple: ${analysis.isAppleInquiry ? 'YA (Tolak dengan ramah, ASCOMP khusus Android)' : 'Tidak'}
- Menanyakan Laptop/PC/Komputer: ${analysis.isLaptopInquiry ? 'YA (Tolak dengan ramah, ASCOMP khusus HP Android)' : 'Tidak'}
- Menanyakan Lokasi / Alamat Toko: ${analysis.asksLocation ? `YA -> Wajib sertakan alamat "${ASCOMP_STORE_LOCATION.address}", koordinat "${ASCOMP_STORE_LOCATION.coordinates}", dan link Google Maps ${ASCOMP_STORE_LOCATION.mapsUrl}` : 'Tidak'}
- Menanyakan Info Toko (Jam/Garansi/Kontak): ${analysis.asksStoreInfoOrAddress ? 'YA (Jam buka 09:00-21:00 WIB, garansi 7 hari, alamat & link Maps resmi tercantum di data toko; nomor WA tidak tersedia sehingga JANGAN dikarang)' : 'Tidak'}`);

  return sections.join('\n\n');
}

export function buildGeminiContents(
  messages: ChatHistoryItem[] | undefined,
  currentQuery: string
): GeminiContentPart[] {
  const rawTurns: GeminiContentPart[] = [];

  if (Array.isArray(messages)) {
    for (const m of messages) {
      const rawText = (m.content ?? m.text ?? '').replace(/\[SUGGESTIONS:\s*.*?\]/gi, '').trim();
      if (!rawText) continue;

      const role: 'user' | 'model' = m.role === 'user' ? 'user' : 'model';
      if (rawTurns.length === 0 && role === 'model') {
        // Gemini conversations must start with a user turn
        continue;
      }

      const prev = rawTurns[rawTurns.length - 1];
      if (prev && prev.role === role) {
        prev.parts.push({ text: rawText });
      } else {
        rawTurns.push({ role, parts: [{ text: rawText }] });
      }
    }
  }

  const trimmedQuery = currentQuery.trim();
  if (trimmedQuery) {
    const last = rawTurns[rawTurns.length - 1];
    if (!last || last.role !== 'user') {
      rawTurns.push({ role: 'user', parts: [{ text: trimmedQuery }] });
    } else {
      const lastText = last.parts[last.parts.length - 1]?.text || '';
      if (lastText !== trimmedQuery) {
        last.parts.push({ text: trimmedQuery });
      }
    }
  }

  // Keep recent turns bounded to avoid context bloat while maintaining current conversation continuity
  const MAX_TURNS = 16;
  const bounded = rawTurns.length > MAX_TURNS ? rawTurns.slice(rawTurns.length - MAX_TURNS) : rawTurns;
  while (bounded.length > 0 && bounded[0].role !== 'user') {
    bounded.shift();
  }

  return bounded;
}

export function extractReplyAndSuggestions(
  rawText: string,
  analysis: Pick<TurnAnalysis, 'matchedService' | 'isAppleInquiry' | 'isLaptopInquiry'> & {
    asksLocation?: boolean;
  }
): { reply: string; suggestions: string[] } {
  let clean = stripEmojis(rawText || '').trim();

  let suggestions: string[] = [];
  const sugMatch = clean.match(/\[SUGGESTIONS:\s*(.*?)\]/i);
  if (sugMatch) {
    suggestions = sugMatch[1]
      .split('|')
      .map((s) => stripEmojis(s).trim())
      .filter(Boolean)
      .slice(0, 4);
    clean = clean.replace(sugMatch[0], '').trim();
  }

  if (analysis.asksLocation && !clean.includes(ASCOMP_STORE_LOCATION.mapsUrl)) {
    const locationFooter = [
      `Alamat Toko ASCOMP: ${ASCOMP_STORE_LOCATION.address}`,
      `Titik Lokasi Google Maps (${ASCOMP_STORE_LOCATION.coordinates}): ${ASCOMP_STORE_LOCATION.mapsUrl}`,
    ].join('\n');
    clean = clean ? `${clean}\n\n${locationFooter}` : locationFooter;
  }

  if (suggestions.length === 0) {
    if (analysis.matchedService) {
      suggestions = ['Cek Resi Lain', 'Jadwal Buka Toko', 'Konsultasi Baru'];
    } else if (analysis.isAppleInquiry || analysis.isLaptopInquiry) {
      suggestions = ['Servis Layar Android', 'Servis Baterai Android', 'Cek Status Resi'];
    } else if (analysis.asksLocation) {
      suggestions = ['Jadwal & Garansi', 'Lihat Daftar Tarif', 'Cek Status Resi'];
    } else {
      suggestions = ['Lihat Daftar Tarif', 'Lokasi Toko ASCOMP', 'Jadwal & Garansi'];
    }
  }

  return {
    reply: clean,
    suggestions,
  };
}
