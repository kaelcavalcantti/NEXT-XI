// Testa interações reais na home: seletor de veículo, aba especificação, busca, menu, carrinho, favoritos
const { chromium } = require('playwright');
const S = 'captures/raw/flow_';
(async () => {
  const b = await chromium.launch();
  const ctx = await b.newContext({ viewport: { width: 430, height: 932 }, isMobile: true, hasTouch: true, locale: 'pt-BR' });
  const p = await ctx.newPage();
  const popups = []; ctx.on('page', np => popups.push(np.url()));
  p.on('request', r => { if (/wa\.me|whatsapp/.test(r.url())) console.log('WA-REQ', r.url().slice(0, 200)); });
  await p.goto('https://celublubrificantes.com.br', { waitUntil: 'networkidle' });
  // selects do seletor por veículo
  const sels = await p.$$eval('select', ss => ss.map(s => ({ id: s.id, name: s.name, n: s.options.length, o: [...s.options].slice(0, 8).map(o => o.text), vis: !!s.offsetParent })));
  console.log('SELECTS', JSON.stringify(sels));
  await p.screenshot({ path: S + 'home_top.png' });
  // menu
  await p.click('[aria-label="Abrir menu"]').catch(e => console.log('menu', e.message));
  await p.waitForTimeout(800); await p.screenshot({ path: S + 'menu.png' });
  const menuText = await p.evaluate(() => [...document.querySelectorAll('nav, aside, [class*=menu i], [class*=drawer i]')].filter(e => e.offsetParent || getComputedStyle(e).position === 'fixed').map(e => e.innerText.trim()).filter(t => t.length > 20).slice(0, 2).join('\n---\n').slice(0, 1500));
  console.log('MENU', menuText);
  await p.click('[aria-label="Fechar menu"]').catch(() => {});
  await p.waitForTimeout(500);
  // cart icon
  const cartBtn = await p.$('[aria-label*="arrinho" i]');
  console.log('cartBtn', !!cartBtn);
  await b.close();
})();
