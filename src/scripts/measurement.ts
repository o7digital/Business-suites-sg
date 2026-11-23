import { trackEvent } from '../lib/measurement';

// Only classify fixed destinations; never copy form values, query strings or messages.
document.addEventListener('click', event => {
  if (event.defaultPrevented || !(event.target instanceof Element)) return;
  const link = event.target.closest<HTMLAnchorElement>('a[href]');
  if (!link) return;
  const destination = new URL(link.href);
  if (destination.hostname === 'hotels.cloudbeds.com' && /\/reservation\/Z2jMb3\//.test(destination.pathname)) {
    trackEvent('booking_handoff', { method: 'link', suite_id: destination.searchParams.get('accommodation_types') || 'all' });
  } else if (destination.protocol === 'tel:' || destination.protocol === 'mailto:') {
    trackEvent('contact_click', { method: destination.protocol === 'tel:' ? 'phone' : 'email' });
  }
});

document.addEventListener('submit', event => {
  if (event.defaultPrevented || !(event.target instanceof HTMLFormElement) || !event.target.matches('.booking-form')) return;
  if (event.target.checkValidity()) trackEvent('booking_handoff', { method: 'date_form', suite_id: 'all' });
});

if (document.querySelector<HTMLMetaElement>('meta[name="robots"]')?.content === 'index, follow') {
  // Buffered observers capture the initial load even though this module is deferred.
  import('web-vitals').then(({ onCLS, onINP, onLCP, onFCP, onTTFB }) => {
    const report = ({ name, delta, value, id, rating }: import('web-vitals').Metric) => trackEvent(name, {
      value: Math.round(delta * (name === 'CLS' ? 1000 : 1)),
      metric_value: value, metric_id: id, metric_rating: rating, non_interaction: true,
    });
    onCLS(report); onINP(report); onLCP(report); onFCP(report); onTTFB(report);
  }).catch(() => { /* Measurement must never interrupt the booking flow. */ });
}
