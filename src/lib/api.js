// Small fetch wrapper for our /api endpoints.
export class ApiError extends Error {
  constructor(message, status) {
    super(message);
    this.status = status;
  }
}

export async function api(path, { method = 'GET', body, signal } = {}) {
  const res = await fetch(`/api${path}`, {
    method,
    signal,
    credentials: 'same-origin',
    headers: body !== undefined ? { 'Content-Type': 'application/json' } : undefined,
    body: body !== undefined ? JSON.stringify(body) : undefined,
  });
  const data = res.headers.get('content-type')?.includes('application/json') ? await res.json() : null;
  if (!res.ok) throw new ApiError(data?.error || `Request failed (${res.status})`, res.status);
  return data;
}

function toBase64(buffer) {
  // Convert in slices: String.fromCharCode(...bigArray) overflows the call stack.
  const bytes = new Uint8Array(buffer);
  let binary = '';
  for (let i = 0; i < bytes.length; i += 0x8000) {
    binary += String.fromCharCode.apply(null, bytes.subarray(i, i + 0x8000));
  }
  return btoa(binary);
}

/**
 * Uploads a File in ~2 MB chunks (keeps each request under Vercel's 4.5 MB limit).
 * onProgress receives a number 0–1. Returns { fileId, token } to attach to the entry.
 */
export async function uploadFile(file, kind, onProgress = () => {}) {
  const init = await api('/uploads', {
    method: 'POST',
    body: { kind, filename: file.name, mimeType: file.type || '', size: file.size },
  });
  for (let i = 0; i < init.totalChunks; i++) {
    const slice = file.slice(i * init.chunkSize, (i + 1) * init.chunkSize);
    const data = toBase64(await slice.arrayBuffer());
    let attempt = 0;
    // Retry each chunk a couple of times on flaky connections.
    for (;;) {
      try {
        await api(`/uploads/${init.fileId}/chunks/${i}`, { method: 'PUT', body: { token: init.uploadToken, data } });
        break;
      } catch (err) {
        if (++attempt >= 3 || (err.status && err.status < 500)) throw err;
        await new Promise((r) => setTimeout(r, 800 * attempt));
      }
    }
    onProgress((i + 1) / init.totalChunks);
  }
  await api(`/uploads/${init.fileId}/complete`, { method: 'POST', body: { token: init.uploadToken } });
  return { fileId: init.fileId, token: init.uploadToken };
}

export const formatMoney = (cents, currency = 'USD') =>
  new Intl.NumberFormat(currency === 'NGN' ? 'en-NG' : 'en-US', {
    style: 'currency',
    currency,
    // ₦20,000 rather than NGN 20,000.00; dollars keep their cents ($53.40)
    minimumFractionDigits: currency === 'NGN' && cents % 100 === 0 ? 0 : 2,
    maximumFractionDigits: 2,
  }).format(cents / 100);
