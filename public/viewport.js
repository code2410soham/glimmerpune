/* Synchronized with src/config.ts -> FORCE_DESKTOP_ON_MOBILE */
(function () {
  var FORCE_DESKTOP_ON_MOBILE = true;
  var meta = document.querySelector('meta[name="viewport"]');
  if (!meta) return;

  function updateViewport() {
    if (
      FORCE_DESKTOP_ON_MOBILE &&
      Math.min(window.screen.width, window.screen.height) < 1024
    ) {
      meta.setAttribute('content', 'width=1280, viewport-fit=cover');
    } else {
      meta.setAttribute(
        'content',
        'width=device-width, initial-scale=1, viewport-fit=cover'
      );
    }
  }

  updateViewport();
  window.addEventListener('orientationchange', function () {
    setTimeout(updateViewport, 60);
  });
})();
