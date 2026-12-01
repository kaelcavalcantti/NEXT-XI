// Sonda de seletores para a automação das gravações
const { chromium } = require('playwright');
const log = (...a) => console.log(...a);
(async () => {
  const b = await chromium.launch();
  const ctx = await b.newContext({ viewport: { width: 430, height: 820 }, isMobile: true, hasTouch: true, locale: 'pt-BR' });
  await ctx.route(/wa\.me|google\.|instagram|facebook/, r => r.abort());
  const p = await ctx.newPage();
  const B = 'https://celublubrificantes.com.br';
  await p.goto(B, { waitUntil: 'networkidle' });
  log('HEADER', await p.$$eval('header a, header button', es => es.map(e => `${e.tagName}[${e.getAttribute('aria-label') || ''}]${(e.innerText || '').trim().slice(0, 30)}`).join(' | ')));
  log('FIXED', await p.evaluate(() => [...document.querySelectorAll('body *')].filter(e => ['fixed', 'sticky'].includes(getComputedStyle(e).position) && e.offsetParent !== undefined && e.getBoundingClientRect().height > 0).map(e => e.tagName + '.' + e.className + ' h=' + Math.round(e.getBoundingClientRect().height) + ' y=' + Math.round(e.getBoundingClientRect().y)).slice(0, 12).join('\n')));
  await p.click('#searchInput'); await p.keyboard.type('PSL55', { delay: 60 }); await p.waitForTimeout(1000);
  log('SUGG', await p.evaluate(() => { const el = [...document.querySelectorAll('*')].find(e => e.children.length > 3 && /Ver todos os \d+ resultados/.test(e.innerText) && e.innerText.length < 600); return el ? el.outerHTML.slice(0, 900) : 'nf'; }));
  // carrinho
  await p.goto(B + '/produto/petronas-selenia-perform-5w-30-api-sp', { waitUntil: 'networkidle' });
  await p.click('text=Adicionar ao carrinho'); await p.waitForTimeout(1000);
  log('CARTDRAWER', await p.evaluate(() => { const el = [...document.querySelectorAll('aside, div')].find(e => /^Carrinho/.test(e.innerText || '') && e.innerText.length < 700 && getComputedStyle(e).position === 'fixed'); return el ? el.outerHTML.replace(/<svg.*?<\/svg>/g, '').slice(0, 2500) : 'nf'; }));
  await p.goto(B + '/finalizar-compra', { waitUntil: 'networkidle' });
  log('CHECKOUT', await p.$$eval('input,textarea,button', es => es.filter(e => e.offsetParent).map(e => `${e.tagName}#${e.id}[name=${e.name}][ph=${e.placeholder || ''}]${(e.innerText || '').trim().slice(0, 30)}`).join(' | ')));
  await p.goto(B + '/perguntas-frequentes', { waitUntil: 'networkidle' });
  log('FAQ', await p.$$eval('details summary, button, [class*=faq] *', es => es.filter(e => /\?$/.test((e.innerText || '').trim())).map(e => e.tagName + ':' + e.innerText.trim()).slice(0, 8).join(' | ')));
  await p.goto(B + '/agendamento', { waitUntil: 'networkidle' });
  log('AGEND BTN', await p.$$eval('button', es => es.filter(e => /agendar/i.test(e.innerText)).map(e => e.outerHTML.slice(0, 200)).join(' | ')));
  log('AGEND oil', await p.evaluate(() => { const i = document.querySelector('input[placeholder="Digite para buscar o óleo"]'); return i.closest('.combo, div').outerHTML.slice(0, 600); }));
  await b.close();
})();
