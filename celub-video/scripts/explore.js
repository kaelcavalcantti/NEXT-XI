// Exploração do site: coleta links, menus, formulários, hosts bloqueados e screenshot inicial
const { chromium } = require('playwright');
const fs = require('fs');
const OUT = process.argv[2] || 'captures/raw';
(async () => {
  const b = await chromium.launch();
  const ctx = await b.newContext({ viewport: { width: 430, height: 932 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true, locale: 'pt-BR',
    userAgent: 'Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.0 Mobile/15E148 Safari/604.1' });
  const p = await ctx.newPage();
  const hosts = {}; const failed = {};
  p.on('request', r => { try { const h = new URL(r.url()).host; hosts[h] = (hosts[h]||0)+1; } catch {} });
  p.on('requestfailed', r => { try { const h = new URL(r.url()).host; failed[h] = r.failure()?.errorText; } catch {} });
  await p.goto(process.argv[3] || 'https://celublubrificantes.com.br', { waitUntil: 'networkidle', timeout: 60000 }).catch(e=>console.log('goto', e.message));
  await p.waitForTimeout(3000);
  const info = await p.evaluate(() => ({
    title: document.title, url: location.href,
    h: [...document.querySelectorAll('h1,h2,h3,h4')].map(e => e.tagName+': '+e.innerText.trim()).filter(Boolean),
    links: [...document.querySelectorAll('a')].map(a => ({ t: a.innerText.trim().slice(0,60), href: a.href })).filter(l=>l.href),
    buttons: [...document.querySelectorAll('button,[role=button],input[type=submit]')].map(e => (e.innerText||e.value||e.getAttribute('aria-label')||'').trim()).filter(Boolean),
    forms: [...document.querySelectorAll('form')].map(f => [...f.elements].map(e => `${e.tagName}:${e.type}:${e.name}:${e.placeholder||''}`)),
    height: document.documentElement.scrollHeight,
    text: document.body.innerText.slice(0, 6000),
    gen: document.querySelector('meta[name=generator]')?.content
  }));
  fs.writeFileSync(OUT + '/explore.json', JSON.stringify({ info, hosts, failed }, null, 2));
  await p.screenshot({ path: OUT + '/home-full.png', fullPage: true });
  console.log(JSON.stringify({ title: info.title, url: info.url, gen: info.gen, height: info.height, hosts, failed }, null, 1));
  await b.close();
})();
