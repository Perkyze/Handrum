/* handrumApp — English / French.
   The app is written in English. In French, every piece of text is translated as it lands on the page: a
   MutationObserver walks new text nodes (and title / aria-label attributes) and swaps each one for its French
   version, from an exact list or a pattern for text with numbers in it (js/i18n-fr.js). Text drawn on a canvas,
   or built as HTML before it is shown, goes through I18n.t() directly. Anything without a translation stays English.
   The language: ?lang=fr|en in the address, else the last choice, else the browser's language. */
(function () {
  'use strict';
  const KEY = 'handrumApp.lang', OLD_KEY = 'backbeat.lang';   // the app's old name
  const LANGS = ['en', 'fr'];
  const fromUrl = (new URLSearchParams(location.search).get('lang') || '').toLowerCase();
  let saved = null;
  try { saved = localStorage.getItem(KEY) || localStorage.getItem(OLD_KEY); } catch (e) { /* private mode */ }
  let lang = LANGS.includes(fromUrl) ? fromUrl : LANGS.includes(saved) ? saved : ((navigator.language || '').toLowerCase().startsWith('fr') ? 'fr' : 'en');
  const dicts = {};                     // lang -> { exact: Map, rules: [[RegExp, fn(match, t)]] }
  const missing = new Set();            // French text not found yet (I18n.missing, for checking)
  const title = { en: document.title };

  function t(s) {
    if (lang === 'en' || s == null) return s;
    const d = dicts[lang];
    const str = String(s), key = str.trim();
    if (!d || !/[A-Za-z].*[A-Za-z]/.test(key) || d.outs.has(key)) return str;
    let out = d.exact.get(key);
    if (out === undefined) {
      for (const [re, fn] of d.rules) {
        const m = key.match(re);
        if (m) { out = fn(m, t); break; }
      }
    }
    if (out === undefined) { missing.add(key); return str; }
    d.outs.add(out);
    return str.slice(0, str.length - str.trimStart().length) + out + str.slice(str.trimEnd().length);
  }

  // ---------- translate the page as it is drawn ----------
  const ATTRS = ['title', 'aria-label', 'placeholder'];
  const SKIP = new Set(['SCRIPT', 'STYLE', 'TEXTAREA', 'CANVAS']);
  function translateTree(root) {
    if (lang === 'en' || !root) return;
    if (root.nodeType === 3) { swap(root); return; }
    if (root.nodeType !== 1 || SKIP.has(root.nodeName) || root.closest('[data-i18n="off"]')) return;
    translateAttrs(root);
    root.querySelectorAll('[title], [aria-label], [placeholder]').forEach(translateAttrs);
    const walk = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, {
      acceptNode: (n) => (n.parentNode && (SKIP.has(n.parentNode.nodeName) || n.parentNode.closest('[data-i18n="off"]')) ? NodeFilter.FILTER_REJECT : NodeFilter.FILTER_ACCEPT),
    });
    let n;
    while ((n = walk.nextNode())) swap(n);
  }
  function swap(node) {
    const v = node.nodeValue;
    if (!v || !/[A-Za-z]/.test(v)) return;
    const out = t(v);
    if (out !== v) node.nodeValue = out;
  }
  function translateAttrs(el) {
    ATTRS.forEach((a) => {
      const v = el.getAttribute && el.getAttribute(a);
      if (v) { const out = t(v); if (out !== v) el.setAttribute(a, out); }
    });
  }
  const observer = new MutationObserver((list) => {
    if (lang === 'en') return;
    list.forEach((m) => {
      if (m.type === 'childList') m.addedNodes.forEach(translateTree);
      else if (m.type === 'attributes') translateAttrs(m.target);
    });
  });
  function start() {
    observer.observe(document.body, { childList: true, subtree: true, attributes: true, attributeFilter: ATTRS });
    translateTree(document.body);
  }
  if (document.body) start(); else document.addEventListener('DOMContentLoaded', start);

  function apply() {
    document.documentElement.lang = lang;
    document.title = lang === 'en' ? title.en : (t(title.en) || title.en);
  }

  window.I18n = {
    get lang() { return lang; },
    LANGS,
    t,
    // lang: 'en' or 'fr'. The caller redraws its screen afterwards.
    set(l) {
      if (!LANGS.includes(l)) return;
      lang = l;
      try { localStorage.setItem(KEY, l); } catch (e) { /* private mode */ }
      // drop ?lang= from the address so a reload keeps this choice
      if (/[?&]lang=/.test(location.search)) {
        const u = new URL(location.href); u.searchParams.delete('lang'); history.replaceState(history.state, '', u);
      }
      apply();
    },
    add(l, exact, rules) {
      const d = dicts[l] || (dicts[l] = { exact: new Map(), rules: [], outs: new Set() });
      Object.keys(exact || {}).forEach((k) => { d.exact.set(k, exact[k]); d.outs.add(exact[k]); });
      (rules || []).forEach((r) => d.rules.push(r));
      if (l === lang) apply();
    },
    translateTree,
    get missing() { return [...missing]; },
  };
  apply();
})();
