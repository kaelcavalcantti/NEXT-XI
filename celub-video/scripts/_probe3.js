const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch();
  const ctx = await b.newContext({ viewport: { width: 430, height: 932 }, isMobile: true, hasTouch: true, locale: 'pt-BR' });
  await ctx.route(/google\./, r => r.abort());
  const p = await ctx.newPage();
  await p.goto('https://celublubrificantes.com.br', { waitUntil: 'networkidle' });
  await p.click('#cbMt input'); await p.waitForTimeout(400);
  await p.keyboard.type('Volks', { delay: 50 }); await p.waitForTimeout(600);
  console.log(await p.$eval('#cbMt .combo-list', e => e.outerHTML.slice(0, 1500)));
  await p.screenshot({ path: 'captures/raw/flow_combo_typing.png' });
  await b.close();
})();
