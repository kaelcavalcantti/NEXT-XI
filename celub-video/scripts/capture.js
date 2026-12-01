// ============================================================================
//  CAPTURE — grava as demonstrações REAIS do site com Playwright (Chromium).
//  Cada passo do storyboard vira "shots": quadros reais da interface com
//  metadados (toque, destaque, zoom, rótulo, sincronia com a narração).
//  Rolagens são capturadas QUADRO A QUADRO (30 fps) rolando a página de verdade.
//  Uso: node scripts/capture.js [s02 s03 ...]
// ============================================================================
const { chromium } = require('playwright');
const fs = require('fs');
const path = require('path');
const { SITE, SCENES } = require('../project/storyboard.js');

const ROOT = path.join(__dirname, '..');
const FPS = 30;
const VW = 430, VH = 820, DSF = 2;
const only = process.argv.slice(2);

const ease = t => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2); // easeInOutCubic

const CSS = `html,body{scroll-behavior:auto!important}
  *{caret-color:#1e40af}
  ::-webkit-scrollbar{display:none}`;

(async () => {
  const browser = await chromium.launch({ args: ['--lang=pt-BR'], env: { ...process.env, LANG: 'pt_BR.UTF-8', LANGUAGE: 'pt_BR' } });
  const ctx = await browser.newContext({
    viewport: { width: VW, height: VH }, deviceScaleFactor: DSF, isMobile: true, hasTouch: true,
    locale: 'pt-BR', timezoneId: 'America/Araguaina',
  });
  // Nada sai do site: WhatsApp, redes sociais e Google ficam bloqueados (nenhuma mensagem é enviada)
  await ctx.route(/wa\.me|api\.whatsapp|whatsapp\.com|instagram\.com|facebook\.com|google\.|goo\.gl|gstatic/, r => r.abort());
  let page = null;
  ctx.on('page', np => { if (page && np !== page) np.close().catch(() => {}); });
  page = await ctx.newPage();
  page.on('dialog', d => d.dismiss());

  for (const scene of SCENES) {
    if (scene.kind !== 'phone') continue;
    if (only.length && !only.includes(scene.id)) {
      // cenas 'continue' dependem do estado da anterior: re-executa a anterior sem salvar
      const next = SCENES[SCENES.indexOf(scene) + 1];
      if (!(next && only.includes(next.id) && next.steps[0].do === 'continue')) continue;
      await runScene(scene, true);
      continue;
    }
    await runScene(scene, false);
  }
  await browser.close();

  async function runScene(scene, dry) {
    const dir = path.join(ROOT, 'captures', scene.id);
    if (!dry) { fs.rmSync(dir, { recursive: true, force: true }); fs.mkdirSync(dir, { recursive: true }); }
    const shots = [];
    let n = 0;
    let pendingCue = null, pendingZoom = undefined;
    const snap = async (meta = {}) => {
      const file = `${String(n++).padStart(4, '0')}.jpg`;
      if (!dry) await page.screenshot({ path: path.join(dir, file), type: 'jpeg', quality: 92 });
      const s = { img: `${scene.id}/${file}`, ...meta };
      if (pendingCue && !s.cue) { s.cue = pendingCue; }
      pendingCue = null;
      if (pendingZoom !== undefined && s.zoom === undefined) { s.zoom = pendingZoom; }
      pendingZoom = undefined;
      shots.push(s);
      return s;
    };
    const rect = async sel => {
      if (!sel) return null;
      try {
        const loc = page.locator(sel).first();
        await loc.waitFor({ state: 'attached', timeout: 4000 });
        const b = await loc.boundingBox();
        if (!b) return null;
        return { x: b.x, y: b.y, w: b.width, h: b.height };
      } catch (e) { console.log(`   ! seletor não encontrado: ${sel}`); return null; }
    };
    const zoomOf = async z => {
      if (!z) return undefined;
      if (z === 'out') return { s: 1 };
      const r = await rect(z.sel);
      // escala limitada para o elemento inteiro caber na tela (sem cortar texto)
      const s = r ? Math.max(1, Math.min(z.scale, VW / (r.w + 28), VH / (r.h + 60))) : 1;
      return r ? { s, cx: r.x + r.w / 2, cy: r.y + r.h / 2 } : undefined;
    };
    const settle = async (ms = 500) => {
      await page.waitForLoadState('networkidle', { timeout: 15000 }).catch(() => {});
      await page.waitForTimeout(ms);
    };
    const goto = async (url, fresh) => {
      if (fresh) { await page.evaluate(() => localStorage.clear()).catch(() => {}); }
      await page.goto(SITE + url, { waitUntil: 'networkidle', timeout: 60000 });
      await page.addStyleTag({ content: CSS });
      // pré-carrega imagens preguiçosas percorrendo a página e volta ao topo
      await page.evaluate(async () => {
        const H = document.documentElement.scrollHeight;
        for (let y = 0; y < Math.min(H, 6000); y += 600) { window.scrollTo(0, y); await new Promise(r => setTimeout(r, 60)); }
        window.scrollTo(0, 0);
      });
      await settle(700);
    };
    const scrollFrames = async (fromY, toY, dur, elSel) => {
      const frames = Math.max(2, Math.round(dur * FPS));
      for (let i = 1; i <= frames; i++) {
        const y = fromY + (toY - fromY) * ease(i / frames);
        if (elSel) await page.evaluate(([s, y]) => { const e = document.querySelector(s); if (e) e.scrollTop = y; }, [elSel, y]);
        else await page.evaluate(y => window.scrollTo(0, y), y);
        await page.waitForTimeout(8);
        await snap({ dur: 1 / FPS, frame: true });
      }
    };
    const maxScroll = () => page.evaluate(() => document.documentElement.scrollHeight - innerHeight);
    const tapAt = async (sel, meta) => {
      const loc = page.locator(sel).first();
      await loc.scrollIntoViewIfNeeded().catch(() => {});
      const r = await rect(sel);
      await snap({ dur: 0.5, role: 'tap', tap: r ? { x: r.x + r.w / 2, y: r.y + r.h / 2 } : null, ...meta });
      await loc.click({ timeout: 8000 });
    };

    console.log(`== ${scene.id} ${scene.title}${dry ? ' (estado)' : ''}`);
    for (const st of scene.steps) {
      const hl = await rect(st.hl);
      const label = st.label;
      const labelAt = st.labelAt;
      if (st.cue) pendingCue = st.cue;
      if (st.zoom !== undefined) pendingZoom = await zoomOf(st.zoom);
      switch (st.do) {
        case 'continue': break;
        case 'goto':
          await goto(st.url, st.fresh);
          if (st.cue || pendingZoom !== undefined) await snap({ elastic: true, min: 0.4 });
          break;
        case 'shot': {
          await page.waitForTimeout(150);
          await snap({ elastic: true, min: 0.6, hl, label, labelAt });
          break;
        }
        case 'scroll': {
          const from = await page.evaluate(() => scrollY);
          let to = st.to;
          if (st.by !== undefined) to = from + st.by;
          if (st.sel) { const r = await rect(st.sel); to = r ? from + r.y + (st.offset || 0) : from; }
          to = Math.max(0, Math.min(to, await maxScroll()));
          await scrollFrames(from, to, st.dur || 1.5);
          await settle(200);
          break;
        }
        case 'scrollEl': {
          const sel = await page.evaluate(s => {
            for (const q of s.split(',')) {
              for (const e of document.querySelectorAll(q.trim())) {
                const r = e.getBoundingClientRect();
                if (r.width < 50 || r.right <= 0 || r.left >= innerWidth) continue;
                // o próprio elemento ou o descendente que de fato rola
                const cand = [e, ...e.querySelectorAll('*')].find(x => x.scrollHeight > x.clientHeight + 20 && /auto|scroll/.test(getComputedStyle(x).overflowY));
                if (cand) { cand.setAttribute('data-cap', '1'); return '[data-cap="1"]'; }
              }
            }
            return null;
          }, st.el);
          if (!sel) { console.log('   ! scrollEl não encontrado'); break; }
          const from = await page.evaluate(s => document.querySelector(s).scrollTop, sel);
          const max = await page.evaluate(s => { const e = document.querySelector(s); return e.scrollHeight - e.clientHeight; }, sel);
          await scrollFrames(from, Math.min(max, from + st.by), st.dur || 1.5, sel);
          break;
        }
        case 'tap': {
          await tapAt(st.sel, { hl, label });
          await settle(st.wait ?? 500);
          await page.addStyleTag({ content: CSS }).catch(() => {});
          await snap({ elastic: true, min: 0.35 });
          break;
        }
        case 'type': {
          const loc = page.locator(st.sel).first();
          await loc.focus();
          const cps = st.cps || 8;
          for (const ch of st.text) {
            await page.keyboard.type(ch);
            await page.waitForTimeout(60);
            await snap({ dur: 1 / cps, role: 'key' });
          }
          await settle(st.wait ?? 400);
          await snap({ elastic: true, min: 0.3 });
          break;
        }
        case 'fill': {
          await page.locator(st.sel).first().fill(st.text);
          await page.locator(st.sel).first().dispatchEvent('change');
          await page.locator(st.sel).first().blur().catch(() => {});
          await page.waitForTimeout(250);
          await snap({ elastic: true, min: 0.35 });
          break;
        }
        case 'selectOpt': {
          const o = st.label ? { label: st.label } : { value: st.value };
          await page.locator(st.sel).first().selectOption(o);
          await page.waitForTimeout(250);
          await snap({ elastic: true, min: 0.35 });
          break;
        }
        case 'combo': {
          const inp = `#${st.id} input`;
          await tapAt(inp, {});
          await page.waitForTimeout(450);
          await snap({ dur: 0.45, role: 'comboOpen' });
          if (st.type) {
            for (const ch of st.type) { await page.keyboard.type(ch); await page.waitForTimeout(60); await snap({ dur: 1 / 9, role: 'key' }); }
            await page.waitForTimeout(350);
            await snap({ dur: 0.35, role: 'typed' });
          }
          const opts = page.locator(`#${st.id} .combo-list > div[data-v]:not([data-v=""])`);
          const texts = await opts.allInnerTexts();
          let idx = 0;
          if (st.exact) idx = Math.max(0, texts.findIndex(t => t.trim() === st.exact));
          else if (st.pick) idx = Math.max(0, texts.findIndex(t => st.pick.test(t)));
          console.log(`   ${st.id}: ${texts.length} opções → "${(texts[idx] || '').slice(0, 70)}"`);
          const opt = opts.nth(idx);
          await opt.scrollIntoViewIfNeeded();
          const b = await opt.boundingBox();
          await snap({ dur: 0.5, role: 'tap', tap: b ? { x: b.x + Math.min(b.width / 2, 120), y: b.y + b.height / 2 } : null });
          await opt.click();
          await page.waitForTimeout(500);
          await snap({ elastic: true, min: 0.35 });
          break;
        }
        default: console.log('   ! passo desconhecido', st.do);
      }
    }
    if (!dry) {
      fs.writeFileSync(path.join(dir, 'timeline.json'), JSON.stringify({ id: scene.id, vw: VW, vh: VH, dsf: DSF, fps: FPS, shots }, null, 1));
      console.log(`   ${shots.length} quadros capturados`);
    }
  }
})();
