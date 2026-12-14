/** Eventos de analítica: dataLayer (GTM) y gtag si existen, más un CustomEvent 'ricocat:track' para depurar. */
export function track(event, data = {}) {
  const payload = { event, ...data };
  (window.dataLayer = window.dataLayer || []).push(payload);
  if (typeof window.gtag === 'function') window.gtag('event', event, data);
  document.dispatchEvent(new CustomEvent('ricocat:track', { detail: payload }));
}
