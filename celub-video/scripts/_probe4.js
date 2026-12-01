// Sonda: finalização do carrinho, especificações com resultado, agendamento, cadastro, favoritos
const { chromium } = require('playwright');
const S = 'captures/raw/flow_';
const log = (...a) => console.log(...a);
(async () => {
  const b = await chromium.launch();
  const ctx = await b.newContext({ viewport: { width: 430, height: 932 }, isMobile: true, hasTouch: true, locale: 'pt-BR' });
  ctx.on('page', np => log('POPUP', np.url().slice(0, 400)));
  await ctx.route(/wa\.me|api\.whatsapp|instagram\.com|facebook\.com|google\./, r => { log('BLOCKED-EXT', decodeURIComponent(r.request().url()).slice(0, 700)); r.abort(); });
  const p = await ctx.newPage();
  p.on('dialog', d => { log('DIALOG', d.message()); d.dismiss(); });

  // especificações com resultado
  for (const [t, v, bs] of [['Motor', '5W-30', ''], ['Motor', '15W-40', ''], ['Motor', '5W-30', 'Sintético']]) {
    const u = `https://celublubrificantes.com.br/especificacao?tipo=${encodeURIComponent(t)}&visc=${v}` + (bs ? `&base=${encodeURIComponent(bs)}` : '');
    await p.goto(u, { waitUntil: 'networkidle' });
    log('SPEC', t, v, bs, await p.evaluate(() => (document.body.innerText.match(/\d+ - \d+ de \d+ produtos|0 produtos/) || ['?'])[0]));
  }

  // carrinho: botões
  await p.goto('https://celublubrificantes.com.br/produto/petronas-selenia-perform-5w-30-api-sp', { waitUntil: 'networkidle' });
  log('PRODUCT TABS', await p.$$eval('button', bs => bs.map(b => b.innerText.trim()).filter(t => /GERAL|DESCRI|APLICA/i.test(t)).join(' | ')));
  await p.click('text=Adicionar ao carrinho'); await p.waitForTimeout(2500);
  log('CART BTNS', await p.$$eval('a,button', bs => bs.filter(b => b.offsetParent && /finaliz|whats|pedido|continuar/i.test(b.innerText)).map(b => b.innerText.trim() + ' -> ' + (b.href || '')).join(' || ')));
  await p.screenshot({ path: S + 'cart_open2.png' });
  const fin = p.locator('button:has-text("FINALIZAR"), a:has-text("FINALIZAR"), button:has-text("Finalizar")').first();
  if (await fin.count()) { await fin.click(); await p.waitForTimeout(1500); log('AFTER FINALIZAR URL', p.url()); await p.screenshot({ path: S + 'cart_finalizar.png' }); }

  // Comprar agora
  await p.goto('https://celublubrificantes.com.br/produto/petronas-selenia-perform-5w-30-api-sp', { waitUntil: 'networkidle' });
  await p.click('text=Comprar agora'); await p.waitForTimeout(1500); log('COMPRAR AGORA URL', p.url());
  await p.screenshot({ path: S + 'comprar_agora.png' });
  log('CHECKOUT TEXT', (await p.evaluate(() => document.querySelector('main')?.innerText || '')).slice(0, 1200));

  // favoritos
  await p.goto('https://celublubrificantes.com.br/categoria/oleos-lubrificantes', { waitUntil: 'networkidle' });
  await p.locator('[aria-label^="Favoritar"]').first().click(); await p.waitForTimeout(800);
  await p.goto('https://celublubrificantes.com.br/favoritos', { waitUntil: 'networkidle' }); await p.waitForTimeout(800);
  log('FAVS', (await p.evaluate(() => document.querySelector('main')?.innerText || '')).slice(0, 300));
  await p.screenshot({ path: S + 'favoritos.png' });

  // agendamento
  await p.goto('https://celublubrificantes.com.br/agendamento', { waitUntil: 'networkidle' });
  await p.fill('input[name=data]', '2026-12-05'); await p.dispatchEvent('input[name=data]', 'change'); await p.waitForTimeout(600);
  log('HORAS sab', await p.$$eval('select[name=hora] option', o => o.map(x => x.text).join(' | ')));
  await p.fill('input[name=data]', '2026-12-07'); await p.dispatchEvent('input[name=data]', 'change'); await p.waitForTimeout(600);
  log('HORAS seg', await p.$$eval('select[name=hora] option', o => o.map(x => x.text).join(' | ')));
  await p.fill('input[name=data]', '2026-12-06'); await p.dispatchEvent('input[name=data]', 'change'); await p.waitForTimeout(600);
  log('HORAS dom', await p.$$eval('select[name=hora] option', o => o.map(x => x.text).join(' | ')));
  const oil = p.locator('input[placeholder="Digite para buscar o óleo"]');
  await oil.click(); await p.keyboard.type('Selenia', { delay: 40 }); await p.waitForTimeout(900);
  await p.screenshot({ path: S + 'agend_oil.png' });
  log('OIL SUGG', await p.evaluate(() => { const i = document.querySelector('input[placeholder="Digite para buscar o óleo"]'); const c = i.closest('div').parentElement; return c.innerText.slice(0, 500); }));
  await p.locator('button:has-text("AGENDAR PELO WHATSAPP")').click().catch(e => log('agbtn', e.message)); await p.waitForTimeout(1000);
  await p.screenshot({ path: S + 'agend_validation.png' });
  log('VALID', await p.evaluate(() => [...document.querySelectorAll(':invalid,.err,.error,[class*=erro]')].map(e => e.name || e.className || e.innerText).slice(0, 10).join(',')));

  // cadastro
  await p.goto('https://celublubrificantes.com.br/minha-conta', { waitUntil: 'networkidle' });
  await p.click('text=Criar uma conta'); await p.waitForTimeout(1200);
  log('CADASTRO URL', p.url());
  log('CAD FIELDS', await p.$$eval('input,select', es => es.filter(e => e.offsetParent).map(e => `${e.name || e.id}:${e.type}:${e.placeholder || ''}`).join(' | ')));
  log('CAD TEXT', (await p.evaluate(() => document.querySelector('main')?.innerText || '')).slice(0, 900));
  await p.screenshot({ path: S + 'cadastro.png', fullPage: true });
  await b.close();
})();
