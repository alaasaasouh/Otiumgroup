/* Shared by the browser and publishing tools. Change group.origin when the new
 * group domain is ready, then run npm run configure:domains and rebuild. */
(function (root) {
  'use strict';
  const domains = {
    group: {
      origin: 'https://otiumgroup.vercel.app',
      hosts: ['otiumgroup.vercel.app'],
      page: ''
    },
    production: {
      origin: 'https://otium.productions',
      hosts: ['otium.productions', 'www.otium.productions'],
      page: 'production/'
    },
    events: {
      origin: 'https://otium.events',
      canonicalOrigin: 'https://www.otium.events',
      hosts: ['otium.events', 'www.otium.events'],
      page: 'events/'
    }
  };
  if (typeof module === 'object' && module.exports) module.exports = domains;
  else root.OTIUM_DOMAINS = domains;
})(typeof window === 'undefined' ? globalThis : window);
