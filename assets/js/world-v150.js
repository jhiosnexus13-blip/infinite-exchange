/* v150 — recovery banner build label + lite link keeps query params (preview only). IE_V150=false is the kill switch (geometry fixes for v150 are gated inside world-v149.js by the same flag). */
export function initV150() {
  const info = { banner: false, lite: false }; window.__fx150 = info;
  if (window.IE_V150 === false) return { info };
  const BUILD = 'v150';
  const fixBanner = () => { const b = document.getElementById('werr'); if (!b) return; const t = b.textContent; if (/· v\d+\)/.test(t) && !t.includes('· ' + BUILD + ')')) { b.textContent = t.replace(/· v\d+\)/, '· ' + BUILD + ')'); info.banner = true; } };
  fixBanner(); new MutationObserver(fixBanner).observe(document.body, { childList: true, subtree: true, characterData: true });
  const fixLite = () => { document.querySelectorAll('a[href="/world?lite=1"], a[href*="lite=1"]').forEach(a => { try { const u = new URL(location.href); u.searchParams.set('lite', '1'); const h = u.pathname + u.search; if (a.getAttribute('href') !== h) a.setAttribute('href', h); info.lite = true; } catch (e) {} }); };
  fixLite(); new MutationObserver(fixLite).observe(document.body, { childList: true, subtree: true });
  return { info };
}
