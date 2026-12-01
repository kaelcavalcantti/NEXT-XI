// ============================================================================
//  BUILD TIMELINE — sincroniza narração, gravações reais e motion graphics.
//  Entrada : project/storyboard.js, narration/*.words.json|mp3, captures/*/timeline.json
//  Saída   : project/timeline.json (tudo em segundos absolutos) + subtitles/celub.srt
//  Cada passo do storyboard com `cue` começa quando o narrador fala aquele trecho.
// ============================================================================
const fs = require('fs');
const path = require('path');
const { execFileSync } = require('child_process');
const { SCENES, DISPLAY } = require('../project/storyboard.js');
const P = require('../project/params.js');

const ROOT = path.join(__dirname, '..');
const norm = s => s.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^a-z0-9]+/g, ' ').trim();
const probe = f => parseFloat(execFileSync('ffprobe', ['-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', f]).toString());

// ---------- palavras: tempos do TTS + pontuação do roteiro + substituições de exibição
function wordsFor(scene) {
  const tts = JSON.parse(fs.readFileSync(path.join(ROOT, 'narration', `${scene.id}.words.json`)));
  const tokens = scene.say.split(/\s+/).filter(Boolean);
  const out = [];
  let ti = 0;
  for (const w of tts) {
    const nw = norm(w.w);
    // avança até o token que contém a palavra falada
    let k = ti;
    while (k < tokens.length && !norm(tokens[k]).split(' ').includes(nw.split(' ')[0])) k++;
    if (k >= tokens.length) { out.push({ text: w.w, t: w.t, d: w.d }); continue; }
    if (out.length && out[out.length - 1].tok === k) { // token com várias palavras faladas
      const o = out[out.length - 1]; o.d = w.t + w.d - o.t; continue;
    }
    out.push({ text: tokens[k], tok: k, t: w.t, d: w.d });
    ti = k + 1;
  }
  // substituições (ex.: "cinco W trinta" -> "5W-30")
  for (const [spoken, shown] of DISPLAY) {
    const sp = spoken.split(' ');
    for (let i = 0; i + sp.length <= out.length; i++) {
      const seg = out.slice(i, i + sp.length);
      if (seg.map(x => norm(x.text)).join(' ') === norm(spoken)) {
        const trail = (seg[seg.length - 1].text.match(/[.,:;!?]+$/) || [''])[0];
        const last = seg[seg.length - 1];
        out.splice(i, sp.length, { text: shown + trail, t: seg[0].t, d: last.t + last.d - seg[0].t });
      }
    }
  }
  return out.map(({ text, t, d }) => ({ text, t, d }));
}

function cueTime(words, cue) {
  const c = norm(cue).split(' ');
  const ws = words.map(w => norm(w.text));
  for (let i = 0; i < ws.length; i++) {
    let ok = true, j = i, ci = 0;
    while (ci < c.length && j < ws.length) {
      const parts = ws[j].split(' ');
      for (const p of parts) { if (ci < c.length && p === c[ci]) ci++; else if (ci < c.length) { ok = false; break; } }
      if (!ok) break; j++;
    }
    if (ok && ci === c.length) return words[i].t;
  }
  console.warn(`   ! cue não encontrado: "${cue}"`);
  return null;
}

// ---------- legendas: blocos curtos, quebra em pontuação
function captionsFor(words, offset) {
  const MAX = P.captions.maxChars;
  const L = ws => ws.map(x => x.text).join(' ').length;
  // 1) frases pela pontuação
  const phrases = [];
  let cur = [];
  for (const w of words) { cur.push(w); if (/[.?!:;,]$/.test(w.text)) { phrases.push(cur); cur = []; } }
  if (cur.length) phrases.push(cur);
  // 2) junta frases curtas vizinhas (sem atravessar fim de sentença)
  const merged = [];
  for (const ph of phrases) {
    const last = merged[merged.length - 1];
    if (last && !/[.?!]$/.test(last[last.length - 1].text) && L(last) + 1 + L(ph) <= MAX) last.push(...ph);
    else merged.push([...ph]);
  }
  // 3) divide frases longas em partes equilibradas
  const caps = [];
  for (const ph of merged) {
    const n = Math.ceil(L(ph) / MAX);
    if (n <= 1) { caps.push(ph); continue; }
    const target = L(ph) / n;
    let part = [];
    for (let i = 0; i < ph.length; i++) {
      part.push(ph[i]);
      const remaining = ph.length - i - 1;
      if (caps.length < 1e9 && L(part) >= target * 0.9 && remaining > 0 && L(ph.slice(i + 1)) >= 8) { caps.push(part); part = []; }
    }
    if (part.length) caps.push(part);
  }
  return caps.map((c, i) => {
    const t0 = offset + c[0].t;
    let t1 = offset + c[c.length - 1].t + c[c.length - 1].d + 0.3;
    const next = caps[i + 1];
    if (next) t1 = Math.min(t1, offset + next[0].t - 0.02);
    return { t0, t1, words: c.map(w => ({ text: w.text, t0: offset + w.t, t1: offset + w.t + w.d })) };
  });
}

// ---------- distribuição dos quadros capturados no tempo da cena
function layoutShots(scene, shots, words, lead, sceneDur) {
  const blocks = [];
  shots = shots.map(s => {
    if (!s.role || s.elastic) return s;
    const v = P.timing[s.role];
    if (v === undefined) return s;
    return { ...s, dur: s.role === 'key' ? s.dur * v : v };
  });
  shots.forEach((s, i) => {
    let c = s.cue ? cueTime(words, s.cue) : null;
    if (i === 0 || c !== null) blocks.push({ cue: i === 0 ? 0 : lead + c + P.sync.anticipate, shots: [] });
    blocks[blocks.length - 1].shots.push({ ...s });
  });
  let t = 0;
  const out = [];
  blocks.forEach((b, bi) => {
    const start = Math.max(b.cue, t);
    const target = bi + 1 < blocks.length ? blocks[bi + 1].cue : sceneDur;
    const natural = b.shots.reduce((a, s) => a + (s.elastic ? s.min : s.dur), 0);
    let extra = Math.max(0, target - start - natural);
    const el = b.shots.filter(s => s.elastic);
    if (start > b.cue + 0.05) console.warn(`   ~ ${scene.id}: bloco "${b.shots[0].cue || 'início'}" atrasado ${(start - b.cue).toFixed(2)}s`);
    let tt = start;
    for (const s of b.shots) {
      let d = s.elastic ? s.min : s.dur;
      if (s.elastic) d += extra / el.length;
      if (!el.length && s === b.shots[b.shots.length - 1]) d += extra;
      out.push({ img: s.img, role: s.role || null, t0: tt, t1: tt + d, frame: !!s.frame, elastic: !!s.elastic, tap: s.tap || null, hl: s.hl || null, label: s.label || null, labelAt: s.labelAt || null, zoom: s.zoom || null });
      tt += d;
    }
    t = tt;
  });
  return { shots: out, end: t };
}

// ---------- montagem
const tl = { fps: P.fps, W: P.W, H: P.H, scenes: [], captions: [], sfx: [] };
let T = 0;
let chapterNames = [];
for (const sc of SCENES) if (sc.chapter && !chapterNames.includes(sc.chapter)) chapterNames.push(sc.chapter);

for (const sc of SCENES) {
  const mp3 = path.join(ROOT, 'narration', `${sc.id}.mp3`);
  const nd = probe(mp3);
  const words = wordsFor(sc);
  const lead = sc.kind === 'intro' ? P.intro.voiceDelay : P.sync.lead;
  let dur = lead + nd + (sc.kind === 'outro' ? P.outro.hold : P.sync.tail);
  if (sc.kind === 'intro') dur = Math.max(dur, P.intro.minDur);
  let shots = [];
  if (sc.kind === 'phone') {
    const cap = JSON.parse(fs.readFileSync(path.join(ROOT, 'captures', sc.id, 'timeline.json')));
    const r = layoutShots(sc, cap.shots, words, lead, dur);
    shots = r.shots;
    if (r.end > dur + 0.01) { console.warn(`   ~ ${sc.id}: conteúdo excede narração em ${(r.end - dur).toFixed(2)}s (cena estendida)`); dur = r.end; }
    shots[shots.length - 1].t1 = dur;
    for (const s of shots) if (s.tap) tl.sfx.push({ t: T + s.t0 + 0.28, type: 'tap' });
    for (const s of shots) if (s.label) tl.sfx.push({ t: T + s.t0 + 0.2, type: 'pop' });
  }
  const continues = sc.steps && sc.steps[0].do === 'continue';
  tl.scenes.push({
    id: sc.id, kind: sc.kind, title: sc.title, chapter: sc.chapter,
    chapterIndex: sc.chapter ? chapterNames.indexOf(sc.chapter) : -1, continues,
    start: T, dur, voice: { file: `narration/${sc.id}.mp3`, start: T + lead, dur: nd },
    words: words.map(w => ({ text: w.text, t0: T + lead + w.t, t1: T + lead + w.t + w.d })),
    shots: shots.map(s => ({ ...s, t0: T + s.t0, t1: T + s.t1 })),
  });
  if (!continues && sc.kind !== 'intro') tl.sfx.push({ t: T, type: 'whoosh' });
  tl.captions.push(...captionsFor(words, T + lead));
  T += dur;
}
tl.chapters = chapterNames;
tl.duration = T;
tl.frames = Math.ceil(T * P.fps);
fs.writeFileSync(path.join(ROOT, 'project', 'timeline.json'), JSON.stringify(tl));

// ---------- SRT
const ts = s => { const ms = Math.round(s * 1000); const h = Math.floor(ms / 3600000), m = Math.floor(ms / 60000) % 60, se = Math.floor(ms / 1000) % 60, r = ms % 1000; return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}:${String(se).padStart(2, '0')},${String(r).padStart(3, '0')}`; };
const srt = tl.captions.map((c, i) => `${i + 1}\n${ts(c.t0)} --> ${ts(c.t1)}\n${c.words.map(w => w.text).join(' ')}\n`).join('\n');
fs.mkdirSync(path.join(ROOT, 'subtitles'), { recursive: true });
fs.writeFileSync(path.join(ROOT, 'subtitles', 'celub-tutorial.srt'), srt);
console.log(`timeline: ${tl.scenes.length} cenas, ${T.toFixed(2)}s, ${tl.frames} quadros, ${tl.captions.length} legendas, ${tl.sfx.length} efeitos`);
for (const s of tl.scenes) console.log(`  ${s.id} ${s.start.toFixed(2)}→${(s.start + s.dur).toFixed(2)} (${s.dur.toFixed(2)}s) ${s.title}`);
