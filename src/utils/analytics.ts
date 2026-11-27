/**
 * Consent-aware commercial analytics utility for KB Taller Creativo.
 * Respects user privacy: never loads GA4 or fires external tracking beacons without explicit consent.
 */

export type KbAnalyticsEvent =
  | 'view_product'
  | 'zoom_image'
  | 'select_variant'
  | 'wholesale_inquiry'
  | 'web_preview_hover'
  | 'request_project'
  | 'view_guide'
  | 'add_to_cart'
  | 'begin_checkout'
  | 'purchase_confirmed'
  | 'digital_download'
  | 'support_ticket_created'
  | 'whatsapp_click';

const CONSENT_STORAGE_KEY = 'kb_analytics_consent_v1';

export type ConsentChoice = 'accepted' | 'declined' | 'unset';

export function getAnalyticsConsent(): ConsentChoice {
  try {
    const val = window.localStorage.getItem(CONSENT_STORAGE_KEY);
    if (val === 'accepted' || val === 'declined') return val;
  } catch {
    // ignore storage errors
  }
  return 'unset';
}

export function setAnalyticsConsent(choice: 'accepted' | 'declined', ga4Id?: string) {
  try {
    window.localStorage.setItem(CONSENT_STORAGE_KEY, choice);
  } catch {
    // ignore storage errors
  }
  if (choice === 'accepted' && ga4Id && ga4Id.startsWith('G-')) {
    injectGa4Script(ga4Id);
  }
}

let ga4LoadedId = '';

export function injectGa4Script(ga4Id: string) {
  if (!ga4Id || !ga4Id.startsWith('G-') || ga4LoadedId === ga4Id) return;
  if (getAnalyticsConsent() !== 'accepted') return;

  ga4LoadedId = ga4Id;
  const script = document.createElement('script');
  script.async = true;
  script.src = `https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(ga4Id)}`;
  document.head.appendChild(script);

  const w = window as unknown as { dataLayer?: unknown[]; gtag?: (...args: unknown[]) => void };
  w.dataLayer = w.dataLayer || [];
  w.gtag = function gtag(...args: unknown[]) {
    w.dataLayer?.push(args);
  };
  w.gtag('js', new Date());
  w.gtag('config', ga4Id, { anonymize_ip: true });
}

export function trackKbEvent(eventName: KbAnalyticsEvent, params?: Record<string, string | number | boolean>) {
  if (getAnalyticsConsent() !== 'accepted') return;
  const w = window as unknown as { gtag?: (...args: unknown[]) => void };
  if (typeof w.gtag === 'function') {
    w.gtag('event', eventName, params || {});
  }
}
