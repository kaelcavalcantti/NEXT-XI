// Sonda de exploração: testa os fluxos interativos reais e registra o comportamento
const { chromium } = require('playwright');
const S = 'captures/raw/flow_';
const log = (...a) => console.log(...a);
(async () => {
  const b = await chromium.launch();
  const ctx = await b.newContext({ viewport: { width: 430, height: 932 }, isMobile: true, hasTouch: true, locale: 'pt-BR' });
  const p = await ctx.newPage();
  ctx.on('page', np => log('POPUP', np.url().slice(0, 200)));
  await ctx.route(/wa\.me|api\.whatsapp|instagram\.com|facebook\.com|google\./, r => { log('BLOCKED-EXT', r.request().url().slice(0, 300)); r.abort(); });
  await p.goto('https://celublubrificantes.com.br', { waitUntil: 'networkidle' });
  const pick = async (id, txt) => {
    await p.click(`#${id} input`); await p.waitForTimeout(500);
    const opts = await p.$$eval(`#${id} .combo-list > *`, e => e.map(x => x.innerText.trim()));
    log(id, opts.length, opts.slice(0, 12).join(' | '));
    if (txt) { await p.keyboard.type(txt, { delay: 40 }); await p.waitForTimeout(400); }
    await p.locator(`#${id} .combo-list > div[data-v]:not([data-v=""])`).first().click();
    await p.waitForTimeout(600);
  };
  await p.locator('#tabVeic').scrollIntoViewIfNeeded();
  await pick('cbMt', 'Volks'); await pick('cbMd', 'Gol'); await pick('cbMo'); await pick('cbAn');
  await p.screenshot({ path: S + 'veic_filled.png' });
  await p.click('#btnVeic'); await p.waitForLoadState('networkidle'); await p.waitForTimeout(1500);
  log('VEIC URL', p.url()); await p.screenshot({ path: S + 'veic_result.png' });

  await p.goto('https://celublubrificantes.com.br', { waitUntil: 'networkidle' });
  await p.click('button[data-tab=spec]'); await p.waitForTimeout(400);
  await pick('cbTp'); await pick('cbVs', '5W'); await pick('cbBs');
  await p.screenshot({ path: S + 'spec_filled.png' });
  await p.click('#btnSpec'); await p.waitForLoadState('networkidle'); await p.waitForTimeout(1200);
  log('SPEC URL', p.url()); await p.screenshot({ path: S + 'spec_result.png' });

  await p.fill('#searchInput', 'PSL55'); await p.waitForTimeout(1200);
  await p.screenshot({ path: S + 'search_suggest.png' });
  await p.press('#searchInput', 'Enter'); await p.waitForLoadState('networkidle'); await p.waitForTimeout(1000);
  log('SEARCH URL', p.url()); await p.screenshot({ path: S + 'search_result.png' });

  await p.goto('https://celublubrificantes.com.br/categoria/filtros', { waitUntil: 'networkidle' });
  await p.locator('button:has-text("Filtros")').first().click().catch(e => log('filtbtn', e.message));
  await p.waitForTimeout(800);
  await p.screenshot({ path: S + 'filters_drawer.png' });
  log('DRAWER', await p.evaluate(() => { const d = [...document.querySelectorAll('aside,[class*=drawer],[class*=filt]')].find(e => e.offsetParent && e.innerText.length > 40); return d ? d.innerText.slice(0, 800) : 'nf'; }));

  await p.goto('https://celublubrificantes.com.br/produto/petronas-selenia-perform-5w-30-api-sp', { waitUntil: 'networkidle' });
  await p.screenshot({ path: S + 'product.png' });
  await p.click('text=Adicionar ao carrinho'); await p.waitForTimeout(1200);
  await p.screenshot({ path: S + 'cart_open.png' });
  log('CART', await p.evaluate(() => { const d = [...document.querySelectorAll('aside,[class*=cart i]')].find(e => e.offsetParent && /Carrinho/.test(e.innerText)); return d ? d.innerText.slice(0, 900) : 'nf'; }));
  log('LS', JSON.stringify(await p.evaluate(() => Object.fromEntries(Object.entries(localStorage).map(([k, v]) => [k, v.slice(0, 200)])))));
  await b.close();
})();
