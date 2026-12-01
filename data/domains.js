/* Shared by the browser and publishing tools. After changing a public origin,
 * run npm run configure:domains and rebuild. Retain legacy hosts as aliases. */
(function (root) {
  'use strict';
  const domains = {
    group: {
      origin: 'https://www.otium.group',
      hosts: ['otium.group', 'www.otium.group', 'otiumgroup.vercel.app'],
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
