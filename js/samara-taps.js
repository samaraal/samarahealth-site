/*!
 * samarahealth.in — count Call and WhatsApp taps in Google Analytics (v2.14.11, 11-12-2026)
 * Same event names as samaraassistedliving.com, so the ERP (DIGITAL ADS › Website Visitors) can show
 * "Call taps" and "WhatsApp taps" for both websites. Taps by Samara staff / Guest families are not counted
 * (js/samara-internal.js). The AppGeo developer number in the footer is never counted.
 */
(function () {
  'use strict';
  var DEVELOPER_NUMBER = '9176735577';
  var last = {};
  function send(name, detail) {
    if (window.SAMARA_INTERNAL !== false) return; // Samara's own device, or not known yet
    var now = Date.now();
    if (last[name] && now - last[name] < 1500) return; // ignore double taps
    last[name] = now;
    try {
      if (typeof window.gtag === 'function') {
        window.gtag('event', name, { page_path: location.pathname, link_type: detail || '', transport_type: 'beacon' });
      }
    } catch (e) { /* never break the site */ }
  }
  function isWhatsApp(url) {
    return /(^|\/\/)(wa\.me|api\.whatsapp\.com|web\.whatsapp\.com)\b|^whatsapp:/i.test(String(url || ''));
  }
  document.addEventListener('click', function (e) {
    var a = e.target && e.target.closest ? e.target.closest('a[href]') : null;
    if (!a) return;
    var href = a.getAttribute('href') || '';
    if (/^tel:/i.test(href)) {
      if (href.replace(/\D/g, '').indexOf(DEVELOPER_NUMBER) !== -1) return;
      send('samara_call_click', a.className || 'tel-link');
    } else if (isWhatsApp(href)) {
      send('samara_whatsapp_click', a.className || 'whatsapp-link');
    }
  }, true);
  var nativeOpen = window.open;
  if (typeof nativeOpen === 'function') {
    window.open = function (url) {
      try { if (isWhatsApp(url)) send('samara_whatsapp_click', 'window-open'); } catch (e) {}
      return nativeOpen.apply(window, arguments);
    };
  }
})();
