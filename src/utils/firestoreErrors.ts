export function isPermissionDeniedError(err: unknown): boolean {
  if (!err || typeof err !== 'object') return false;
  const code = (err as { code?: string }).code;
  const message = (err as { message?: string }).message || '';
  return (
    code === 'permission-denied' ||
    code === 'unauthenticated' ||
    message.includes('Missing or insufficient permissions')
  );
}

export function isUnavailableOrTimeoutError(err: unknown): boolean {
  if (!err || typeof err !== 'object') return false;
  const code = (err as { code?: string }).code;
  const message = (err as { message?: string }).message || '';
  return (
    code === 'unavailable' ||
    code === 'deadline-exceeded' ||
    code === 'failed-precondition' ||
    message.includes('FIRESTORE_TIMEOUT') ||
    message.includes('Could not reach Cloud Firestore backend') ||
    message.includes('client is offline')
  );
}

export async function runWithTimeout<T>(
  promise: Promise<T>,
  timeoutMs = 4500,
  label = 'FIRESTORE_TIMEOUT'
): Promise<T> {
  // Prevent unhandled rejection if the underlying Firestore promise settles after timeout
  promise.catch(() => {});

  let timer: ReturnType<typeof setTimeout> | undefined;
  try {
    return await Promise.race([
      promise,
      new Promise<never>((_, reject) => {
        timer = setTimeout(() => {
          const timeoutErr = new Error(`${label}: Firestore did not respond within ${timeoutMs}ms`);
          (timeoutErr as Error & { code?: string }).code = 'unavailable';
          reject(timeoutErr);
        }, timeoutMs);
      }),
    ]);
  } finally {
    if (timer !== undefined) {
      clearTimeout(timer);
    }
  }
}
