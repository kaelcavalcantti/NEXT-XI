// Lista as opções de motor/ano do VW Gol no seletor por veículo
const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch();
  const ctx = await b.newContext({ viewport: { width: 430, height: 820 }, isMobile: true, hasTouch: true });
  await ctx.route(/google\./, r => r.abort());
  const p = await ctx.newPage();
  await p.goto('https://celublubrificantes.com.br', { waitUntil: 'networkidle' });
  const pick = async (id, t) => { await p.click(`#${id} input`); await p.keyboard.type(t); await p.waitForTimeout(300); await p.locator(`#${id} .combo-list > div[data-v]:not([data-v=""])`).filter({ hasText: new RegExp('^' + t + '$') }).first().click(); await p.waitForTimeout(400); };
  await pick('cbMt', 'Volkswagen'); await pick('cbMd', 'Gol');
  await p.click('#cbMo input'); await p.waitForTimeout(300);
  console.log((await p.locator('#cbMo .combo-list > div[data-v]').allInnerTexts()).filter(t => /20[12]\d|em diante/.test(t)).join('\n'));
  await b.close();
})();
