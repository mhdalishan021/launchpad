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

/** Well-known sites whose display name isn't just their domain label. */
const KNOWN_SITE_NAMES: Record<string, string> = {
  'docs.google.com': 'Google Docs',
  'sheets.google.com': 'Google Sheets',
  'slides.google.com': 'Google Slides',
  'forms.google.com': 'Google Forms',
  'mail.google.com': 'Gmail',
  'drive.google.com': 'Google Drive',
  'calendar.google.com': 'Google Calendar',
  'meet.google.com': 'Google Meet',
  'pay.google.com': 'Google Pay',
  'google.com': 'Google',
  'youtube.com': 'YouTube',
  'youtu.be': 'YouTube',
  'x.com': 'X',
  'twitter.com': 'Twitter',
  'github.com': 'GitHub',
  'chatgpt.com': 'ChatGPT',
  'claude.ai': 'Claude',
  'instagram.com': 'Instagram',
  'facebook.com': 'Facebook',
  'linkedin.com': 'LinkedIn',
  'web.whatsapp.com': 'WhatsApp',
  'whatsapp.com': 'WhatsApp',
  'telegram.org': 'Telegram',
  'amazon.in': 'Amazon',
  'amazon.com': 'Amazon',
  'flipkart.com': 'Flipkart',
  'netflix.com': 'Netflix',
  'spotify.com': 'Spotify',
  'reddit.com': 'Reddit',
  'stackoverflow.com': 'Stack Overflow',
  'wikipedia.org': 'Wikipedia',
  'midjourney.com': 'Midjourney',
  'notion.so': 'Notion',
  'figma.com': 'Figma',
  'canva.com': 'Canva',
  'paytm.com': 'Paytm',
  'phonepe.com': 'PhonePe',
  'bbc.co.uk': 'BBC',
  'bbc.com': 'BBC',
};

/** docs.google.com path -> product name, mirroring the icon overrides. */
const GOOGLE_DOCS_PATH_NAMES: Array<[string, string]> = [
  ['/spreadsheets', 'Google Sheets'],
  ['/presentation', 'Google Slides'],
  ['/forms', 'Google Forms'],
  ['/document', 'Google Docs'],
];

/** Two-part public suffixes where the site label is the third part. */
const MULTI_PART_SUFFIXES = new Set([
  'co.in', 'org.in', 'net.in', 'ac.in', 'gov.in', 'co.uk', 'org.uk',
  'com.au', 'net.au', 'co.nz', 'co.jp', 'com.br', 'co.za', 'com.sg',
]);

function prettifyLabel(label: string): string {
  return label
    .split(/[-_]+/)
    .filter(Boolean)
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join(' ');
}

/**
 * Suggest a display name for a shortcut from its URL, so adding one is
 * paste-and-go. Returns '' when the URL isn't recognisable yet.
 * e.g. youtube.com -> "YouTube", my-blog-site.co.in -> "My Blog Site".
 */
export function suggestNameFromUrl(rawUrl: string): string {
  let hostname: string;
  let pathname: string;
  try {
    ({ hostname, pathname } = new URL(normalizeUrl(rawUrl)));
  } catch {
    return '';
  }
  hostname = hostname.toLowerCase().replace(/^www\./, '');
  if (!hostname.includes('.')) return '';

  if (hostname === 'docs.google.com') {
    const byPath = GOOGLE_DOCS_PATH_NAMES.find(([prefix]) =>
      pathname.startsWith(prefix),
    )?.[1];
    if (byPath) return byPath;
  }

  // Longest-suffix match so m.youtube.com -> YouTube but
  // docs.google.com wins over google.com.
  const parts = hostname.split('.');
  for (let i = 0; i < parts.length - 1; i++) {
    const known = KNOWN_SITE_NAMES[parts.slice(i).join('.')];
    if (known) return known;
  }

  const suffix = parts.slice(-2).join('.');
  const labelIndex = MULTI_PART_SUFFIXES.has(suffix) ? parts.length - 3 : parts.length - 2;
  const label = parts[labelIndex];
  return label ? prettifyLabel(label) : '';
}
