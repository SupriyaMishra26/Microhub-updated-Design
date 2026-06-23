/* ============================================================
   MICROHUB COMPONENT LOADER
   Loads navbar, footer, and other components dynamically
   ============================================================ */

(function () {
  'use strict';

  if (window.__microhubComponentLoaderBootstrapped) return;
  window.__microhubComponentLoaderBootstrapped = true;

  function loadComponent(el) {
    var src = el.getAttribute('data-include');
    var root = document.body.getAttribute('data-site-root') || '';
    var url = root + src;
    var loaded = false;
    
    // Set a timeout to prevent hanging
    var timeout = setTimeout(function () {
      if (!loaded) {
        el.innerHTML = '<div style="display:none;"></div>';
        document.dispatchEvent(new CustomEvent('microhub:fragments-loaded'));
      }
    }, 5000);
    
    fetch(url, { signal: AbortSignal.timeout(4500) })
      .then(function (r) { 
        if (!r.ok) throw new Error('Failed to load: ' + url);
        return r.text();
      })
      .then(function (html) { 
        loaded = true;
        clearTimeout(timeout);
        el.innerHTML = html;
        // Dispatch event so navigation.js can reinitialize
        document.dispatchEvent(new CustomEvent('microhub:fragments-loaded'));
      })
      .catch(function (err) { 
        loaded = true;
        clearTimeout(timeout);
        console.warn('Component loader warning:', err);
        el.innerHTML = ''; 
        document.dispatchEvent(new CustomEvent('microhub:fragments-loaded'));
      });
  }

  function initComponents() {
    document.querySelectorAll('[data-include]').forEach(loadComponent);
    // If no components found, still dispatch event
    if (document.querySelectorAll('[data-include]').length === 0) {
      document.dispatchEvent(new CustomEvent('microhub:fragments-loaded'));
    }
  }

  /* Initialize on DOM ready */
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initComponents);
  } else {
    initComponents();
  }
})();
