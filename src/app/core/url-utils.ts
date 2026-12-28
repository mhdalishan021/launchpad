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

/**
 * Google's favicon service returns the same generic "G" for every Google
 * product subdomain (docs/sheets/mail/drive/...), so known Google hosts map
 * to the official product logos on gstatic instead. Everything else uses
 * the favicon service, with the letter tile as fallback in the UI.
 */
const GOOGLE_PRODUCT_ICONS: Record<string, string> = {
  'docs.google.com': 'docs',
  'sheets.google.com': 'sheets',
  'mail.google.com': 'gmail',
  'drive.google.com': 'drive',
  'calendar.google.com': 'calendar',
  'meet.google.com': 'meet',
};

/** docs.google.com also serves Sheets/Slides/Forms under paths. */
const GOOGLE_DOCS_PATH_ICONS: Array<[string, string]> = [
  ['/spreadsheets', 'sheets'],
  ['/presentation', 'slides'],
  ['/forms', 'forms'],
  ['/document', 'docs'],
];

function googleProductIcon(hostname: string, pathname: string): string | null {
  let product = GOOGLE_PRODUCT_ICONS[hostname];
  if (hostname === 'docs.google.com') {
    product =
      GOOGLE_DOCS_PATH_ICONS.find(([prefix]) => pathname.startsWith(prefix))?.[1] ??
      product;
  }
  return product
    ? `https://www.gstatic.com/images/branding/product/2x/${product}_2020q4_48dp.png`
    : null;
}

/** Automatic logo for a shortcut. */
export function faviconUrl(rawUrl: string): string {
  try {
    const { hostname, pathname } = new URL(normalizeUrl(rawUrl));
    return (
      googleProductIcon(hostname, pathname) ??
      `https://www.google.com/s2/favicons?domain=${encodeURIComponent(hostname)}&sz=128`
    );
  } catch {
    return '';
  }
}
