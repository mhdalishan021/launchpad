/** Add https:// when the user typed a bare domain like "youtube.com". */
export function normalizeUrl(raw: string): string {
  const trimmed = raw.trim();
  if (!trimmed) return trimmed;
  return /^[a-z][a-z0-9+.-]*:\/\//i.test(trimmed) ? trimmed : `https://${trimmed}`;
}

export function isValidUrl(raw: string): boolean {
  try {
    const url = new URL(normalizeUrl(raw));
    return url.hostname.includes('.');
  } catch {
    return false;
  }
}

/** Automatic logo for a shortcut, via Google's favicon service. */
export function faviconUrl(rawUrl: string): string {
  try {
    const { hostname } = new URL(normalizeUrl(rawUrl));
    return `https://www.google.com/s2/favicons?domain=${encodeURIComponent(hostname)}&sz=128`;
  } catch {
    return '';
  }
}
