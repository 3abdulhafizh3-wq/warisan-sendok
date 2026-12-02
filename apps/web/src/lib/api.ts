const rawBase = (import.meta.env.VITE_API_BASE_URL || '').trim().replace(/\/+$/, '');

/**
 * Resolves an API path against VITE_API_BASE_URL in production or falls back to relative paths for Vite proxy.
 */
export function apiUrl(path: string): string {
  const normalizedPath = path.startsWith('/') ? path : `/${path}`;
  return rawBase ? `${rawBase}${normalizedPath}` : normalizedPath;
}

/**
 * Safely parses a JSON response body without throwing on empty or non-JSON responses.
 */
export async function parseResponseJson<T = Record<string, any>>(response: Response): Promise<T> {
  const text = await response.text();
  if (!text) {
    return {} as T;
  }
  try {
    return JSON.parse(text) as T;
  } catch {
    return {
      message: `Server mengembalikan respons tidak terduga (HTTP ${response.status}).`,
    } as T;
  }
}

/**
 * Formats string or array error messages returned by NestJS APIs.
 */
export function extractErrorMessage(data: any, fallback: string): string {
  if (!data?.message) return fallback;
  return Array.isArray(data.message) ? data.message.join(', ') : String(data.message);
}
