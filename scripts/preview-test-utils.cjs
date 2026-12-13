/* Screenshots must not let Live Server reload the browser in the middle of QA.
 * Only the isolated test page's development reload socket is intercepted.
 * The user's preview and all HTML, CSS, scripts and media requests are untouched.
 */
module.exports = page => page.routeWebSocket(
  url => ['127.0.0.1','localhost'].includes(url.hostname) && url.pathname.endsWith('/ws'),
  () => {}
);
