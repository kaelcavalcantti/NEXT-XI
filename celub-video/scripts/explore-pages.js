// Visita cada página interna, salva texto, formulários e screenshot (mobile 430x932)
const { chromium } = require('playwright');
const fs = require('fs');
const BASE = 'https://celublubrificantes.com.br';
const pages = process.argv.slice(2);
(async () => {
  const b = await chromium.launch();
  const ctx = await b.newContext({ viewport: { width: 430, height: 932 }, deviceScaleFactor: 1, isMobile: true, hasTouch: true, locale: 'pt-BR' });
  const out = {};
  for (const path of pages) {
    const p = await ctx.newPage();
    try {
      await p.goto(BASE + path, { waitUntil: 'networkidle', timeout: 45000 });
      await p.waitForTimeout(1500);
      out[path] = await p.evaluate(() => ({
        url: location.href, title: document.title,
        forms: [...document.querySelectorAll('input,select,textarea')].map(e => `${e.tagName}:${e.type}:${e.name||e.id}:${e.placeholder||''}`),
        selects: [...document.querySelectorAll('select')].map(s => ({ n: s.name||s.id, opts: [...s.options].slice(0,15).map(o=>o.text) })),
        text: document.querySelector('main')?.innerText.slice(0, 3500) || document.body.innerText.slice(0, 3500)
      }));
      const slug = path.replace(/[^a-z0-9]+/gi, '_').replace(/^_|_$/g,'') || 'home';
      await p.screenshot({ path: `captures/raw/page_${slug}.png`, fullPage: true });
    } catch (e) { out[path] = { error: e.message }; }
    await p.close();
  }
  fs.writeFileSync('captures/raw/pages.json', JSON.stringify(out, null, 2));
  for (const [k, v] of Object.entries(out)) console.log('\n=====', k, v.title, '\nFORMS:', (v.forms||[]).join(' | '), '\nSELECTS:', JSON.stringify(v.selects), '\n', (v.text||v.error||'').slice(0, 1400));
  await b.close();
})();
