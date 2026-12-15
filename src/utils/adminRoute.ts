export interface UrlParts {
  pathname: string;
  search?: string;
  hash?: string;
}

/**
 * Checks whether the current URL targets the hidden /ascmin admin portal.
 * Supports path `/ascmin` (e.g. https://domain/ascmin), query `?ascmin`, or hash `#/ascmin`.
 */
export function isAdminPortalUrl(url: UrlParts): boolean {
  const normalizedPath = (url.pathname || '/').trim().toLowerCase().replace(/\/+$/, '') || '/';
  if (normalizedPath === '/ascmin' || normalizedPath.endsWith('/ascmin')) {
    return true;
  }

  const rawSearch = (url.search || '').trim();
  if (rawSearch) {
    const queryString = rawSearch.startsWith('?') ? rawSearch.slice(1) : rawSearch;
    const params = new URLSearchParams(queryString);
    if (params.has('ascmin')) {
      return true;
    }
    for (const value of params.values()) {
      const normalizedVal = value.trim().toLowerCase().replace(/\/+$/, '');
      if (normalizedVal === '/ascmin' || normalizedVal === 'ascmin') {
        return true;
      }
    }
  }

  const normalizedHash = (url.hash || '').trim().toLowerCase().replace(/\/+$/, '');
  if (normalizedHash === '#/ascmin' || normalizedHash === '#ascmin') {
    return true;
  }

  return false;
}

/**
 * Computes the clean public URL when exiting the /ascmin admin portal.
 */
export function getPublicReturnUrl(url: UrlParts): string {
  let pathname = url.pathname || '/';
  const lowerPath = pathname.toLowerCase().replace(/\/+$/, '');
  if (lowerPath === '/ascmin') {
    pathname = '/';
  } else if (lowerPath.endsWith('/ascmin')) {
    pathname = pathname.slice(0, pathname.length - '/ascmin'.length).replace(/\/+$/, '') || '/';
  }

  const params = new URLSearchParams((url.search || '').replace(/^\?/, ''));
  params.delete('ascmin');
  for (const [k, v] of Array.from(params.entries())) {
    const nv = v.trim().toLowerCase().replace(/\/+$/, '');
    if (nv === '/ascmin' || nv === 'ascmin') {
      params.delete(k);
    }
  }
  const searchStr = params.toString();

  const normalizedHash = (url.hash || '').trim().toLowerCase().replace(/\/+$/, '');
  const hashStr = normalizedHash === '#/ascmin' || normalizedHash === '#ascmin' ? '' : (url.hash || '');

  return `${pathname}${searchStr ? `?${searchStr}` : ''}${hashStr}`;
}

export interface AdminUserLike {
  uid: string;
  email?: string | null;
}

/**
 * Enforces that Admin CRUD operations and UI are ONLY enabled when both:
 * 1. The app is accessed via /ascmin
 * 2. A valid Firebase authenticated admin user exists
 */
export function canAccessAdminCrud(isAdminRoute: boolean, user: AdminUserLike | null | undefined): boolean {
  return Boolean(isAdminRoute && user && typeof user.uid === 'string' && user.uid.trim().length > 0);
}

/**
 * Maps Firebase Auth error codes/messages into clear Indonesian messages (zero emojis).
 */
export function mapFirebaseAuthError(error: unknown): string {
  const code =
    typeof error === 'object' && error !== null && 'code' in error
      ? String((error as { code?: unknown }).code || '')
      : '';
  const message =
    error instanceof Error
      ? error.message
      : typeof error === 'object' && error !== null && 'message' in error
        ? String((error as { message?: unknown }).message || '')
        : String(error || '');

  switch (code) {
    case 'auth/invalid-email':
      return 'Format email admin tidak valid.';
    case 'auth/user-disabled':
      return 'Akun admin ini sedang dinonaktifkan.';
    case 'auth/user-not-found':
    case 'auth/wrong-password':
    case 'auth/invalid-credential':
      return 'Email atau password admin salah. Silakan periksa kembali.';
    case 'auth/too-many-requests':
      return 'Terlalu banyak percobaan login gagal. Silakan tunggu beberapa menit lalu coba lagi.';
    case 'auth/operation-not-allowed':
      return 'Metode login Email & Password belum diaktifkan di Firebase Console (Authentication -> Sign-in method).';
    case 'auth/network-request-failed':
      return 'Koneksi ke layanan autentikasi Firebase gagal. Periksa koneksi internet Anda.';
    default:
      if (message.includes('Firebase Authentication belum dikonfigurasi')) {
        return message;
      }
      return 'Gagal masuk ke panel admin. Periksa email, password, dan konfigurasi Firebase Authentication.';
  }
}
