import crypto from 'node:crypto';

const GOOGLE_SECURE_TOKEN_CERTS_URL =
  'https://www.googleapis.com/robot/v1/metadata/x509/securetoken@system.gserviceaccount.com';

interface CertCache {
  certs: Record<string, string>;
  expiresAtMs: number;
}

let certCache: CertCache | null = null;

export interface VerifiedFirebaseToken {
  uid: string;
  email: string | null;
  emailVerified: boolean;
}

interface JwtHeader {
  alg?: string;
  kid?: string;
}

interface JwtPayload {
  iss?: string;
  aud?: string;
  sub?: string;
  exp?: number;
  iat?: number;
  auth_time?: number;
  email?: string;
  email_verified?: boolean;
  firebase?: {
    sign_in_provider?: string;
  };
}

function decodeBase64UrlJson<T>(segment: string): T | null {
  try {
    const normalized = segment.replace(/-/g, '+').replace(/_/g, '/');
    const padLength = (4 - (normalized.length % 4)) % 4;
    const padded = normalized + '='.repeat(padLength);
    const json = Buffer.from(padded, 'base64').toString('utf8');
    return JSON.parse(json) as T;
  } catch {
    return null;
  }
}

export function extractBearerToken(authorizationHeader: string | undefined): string | null {
  if (!authorizationHeader || typeof authorizationHeader !== 'string') {
    return null;
  }
  const match = authorizationHeader.trim().match(/^Bearer\s+([^\s]+)$/i);
  return match ? match[1].trim() : null;
}

export function getConfiguredFirebaseProjectId(env: NodeJS.ProcessEnv = process.env): string | undefined {
  if (env.VITE_FIREBASE_CONFIG) {
    try {
      const parsed = JSON.parse(env.VITE_FIREBASE_CONFIG) as { projectId?: unknown };
      if (typeof parsed.projectId === 'string' && parsed.projectId.trim()) {
        return parsed.projectId.trim();
      }
    } catch {
      // Ignore malformed JSON
    }
  }
  const direct = env.VITE_FIREBASE_PROJECT_ID?.trim();
  return direct && !direct.includes('YOUR_') ? direct : undefined;
}

async function getGooglePublicCerts(): Promise<Record<string, string>> {
  const now = Date.now();
  if (certCache && now < certCache.expiresAtMs) {
    return certCache.certs;
  }

  const res = await fetch(GOOGLE_SECURE_TOKEN_CERTS_URL);
  if (!res.ok) {
    throw new Error(`Gagal mengambil sertifikat autentikasi Firebase (${res.status}).`);
  }

  const certs = (await res.json()) as Record<string, string>;
  const cacheControl = res.headers.get('cache-control') || '';
  const maxAgeMatch = cacheControl.match(/max-age=(\d+)/i);
  const maxAgeSec = maxAgeMatch ? Math.max(60, parseInt(maxAgeMatch[1], 10)) : 3600;

  certCache = {
    certs,
    expiresAtMs: now + maxAgeSec * 1000,
  };
  return certs;
}

export function validateFirebaseJwtStructureAndClaims(
  token: string,
  expectedProjectId?: string,
  nowSec: number = Math.floor(Date.now() / 1000)
): { header: JwtHeader; payload: JwtPayload; signingInput: string; signature: Buffer } {
  const parts = token.split('.');
  if (parts.length !== 3) {
    throw new Error('Format token autentikasi tidak valid.');
  }

  const [headerB64, payloadB64, signatureB64] = parts;
  const header = decodeBase64UrlJson<JwtHeader>(headerB64);
  const payload = decodeBase64UrlJson<JwtPayload>(payloadB64);

  if (!header || !payload) {
    throw new Error('Token autentikasi tidak dapat didekode.');
  }

  if (header.alg !== 'RS256' || typeof header.kid !== 'string' || !header.kid) {
    throw new Error('Header algoritma token autentikasi tidak valid.');
  }

  if (typeof payload.sub !== 'string' || !payload.sub.trim()) {
    throw new Error('Identitas pengguna pada token tidak ditemukan.');
  }

  if (typeof payload.exp !== 'number' || payload.exp <= nowSec) {
    throw new Error('Sesi login admin sudah kedaluwarsa. Silakan login ulang.');
  }

  if (typeof payload.iat !== 'number' || payload.iat > nowSec + 300) {
    throw new Error('Waktu penerbitan token tidak valid.');
  }

  if (typeof payload.auth_time === 'number' && payload.auth_time > nowSec + 300) {
    throw new Error('Waktu autentikasi token tidak valid.');
  }

  if (payload.firebase?.sign_in_provider === 'anonymous') {
    throw new Error('Akun anonim tidak diizinkan mengakses operasi admin.');
  }

  if (typeof payload.iss !== 'string' || !payload.iss.startsWith('https://securetoken.google.com/')) {
    throw new Error('Penerbit token autentikasi tidak valid.');
  }

  if (expectedProjectId) {
    if (payload.aud !== expectedProjectId || payload.iss !== `https://securetoken.google.com/${expectedProjectId}`) {
      throw new Error('Token autentikasi bukan untuk project Firebase aplikasi ini.');
    }
  }

  const signatureNormalized = signatureB64.replace(/-/g, '+').replace(/_/g, '/');
  const signaturePad = (4 - (signatureNormalized.length % 4)) % 4;
  const signature = Buffer.from(signatureNormalized + '='.repeat(signaturePad), 'base64');

  return {
    header,
    payload,
    signingInput: `${headerB64}.${payloadB64}`,
    signature,
  };
}

export async function verifyFirebaseIdToken(
  token: string,
  expectedProjectId?: string
): Promise<VerifiedFirebaseToken> {
  const { header, payload, signingInput, signature } = validateFirebaseJwtStructureAndClaims(
    token,
    expectedProjectId
  );

  const certs = await getGooglePublicCerts();
  const certPem = certs[header.kid!];
  if (!certPem) {
    throw new Error('Sertifikat kunci publik token tidak ditemukan.');
  }

  const verifier = crypto.createVerify('RSA-SHA256');
  verifier.update(signingInput);
  verifier.end();

  const isSignatureValid = verifier.verify(certPem, signature);
  if (!isSignatureValid) {
    throw new Error('Tanda tangan token autentikasi tidak valid.');
  }

  return {
    uid: payload.sub!,
    email: typeof payload.email === 'string' ? payload.email : null,
    emailVerified: Boolean(payload.email_verified),
  };
}
