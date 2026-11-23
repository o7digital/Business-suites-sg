type EventName = 'booking_handoff' | 'contact_click' | 'generate_lead' | 'CLS' | 'INP' | 'LCP' | 'FCP' | 'TTFB';
type Parameters = Record<string, string | number | boolean>;

export function trackEvent(name: EventName, parameters: Parameters = {}) {
  // Local and preview traffic must not enter the production reports.
  if (document.querySelector<HTMLMetaElement>('meta[name="robots"]')?.content !== 'index, follow') return;
  if (navigator.doNotTrack === '1' || (navigator as Navigator & { globalPrivacyControl?: boolean }).globalPrivacyControl) return;
  const analytics = window as Window & { gtag?: (command: string, event: string, parameters: Parameters) => void };
  try { analytics.gtag?.('event', name, {
    ...parameters,
    page_language: document.documentElement.lang,
    page_path: location.pathname,
    transport_type: 'beacon',
  }); } catch { /* Analytics failures must not affect enquiries or navigation. */ }
}
