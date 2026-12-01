const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch();
  const ctx = await b.newContext({ viewport: { width: 430, height: 932 }, isMobile: true, hasTouch: true, locale: 'pt-BR' });
  const p = await ctx.newPage();
  await p.goto('https://celublubrificantes.com.br', { waitUntil: 'networkidle' });
  const html = await p.evaluate(() => {
    const h = [...document.querySelectorAll('*')].find(e => e.children.length < 40 && /MONTADORA/i.test(e.innerText||'') && /Ver soluções/.test(e.innerText||'') && e.innerText.length < 400);
    return h ? h.outerHTML.slice(0, 5000) : 'nf';
  });
  console.log(html);
  await b.close();
})();
