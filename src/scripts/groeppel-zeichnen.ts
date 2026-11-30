// <groeppel-zeichnen>: Ein Stift zeichnet Gröppel, malt ihn an und wünscht frohe Weihnachten.
// Alles hängt an einer festen Zeitleiste. So laufen Bild und Ton synchron,
// und dieselbe Zeitleiste kann Bild für Bild als Video exportiert werden (siehe scripts/zeichen-video.mjs).

type Punkt = [number, number, number]; // x, y, Strichbreite (im Figurenraum 1340 × 1400)
type Daten = { w: number; h: number; strokes: Punkt[][] };

const GROESSE = 1080;             // Leinwand (quadratisch, passt auch für Instagram)
const FIG_W = 1340, FIG_H = 1400; // Figurenraum der Strichdaten
const SKALA = 0.6;
const OX = (GROESSE - FIG_W * SKALA) / 2, OY = 36;
const PAPIER = '#fffcf3';

// Kleiner Zufallsgenerator mit festem Startwert: jedes Abspielen sieht und klingt gleich
function rng(seed: number) { return () => ((seed = (seed * 1664525 + 1013904223) >>> 0) / 4294967296) }

type Strich = { pts: Punkt[]; cum: number[]; len: number; t0: number; t1: number };
type Plan = {
  striche: Strich[]; anfang: [number, number];
  linienEnde: number; malStart: number; malEnde: number; finale: number; ende: number;
  zickzack: [number, number][]; zzCum: number[]; zzLen: number;
};

function plane(d: Daten): Plan {
  const striche: Strich[] = d.strokes.map(pts => {
    const cum = [0];
    for (let i = 1; i < pts.length; i++) cum.push(cum[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]));
    return { pts, cum, len: cum[cum.length - 1], t0: 0, t1: 0 };
  });
  // Zeitbudget fürs Zeichnen: ca. 8,5 Sekunden. Kurze Wege in der Luft, kurze Striche mit Mindestdauer.
  const BUDGET = 8.5, MIN = 0.03;
  const wege = striche.map((s, i) => i ? 0.012 + Math.hypot(s.pts[0][0] - striche[i - 1].pts.at(-1)![0], s.pts[0][1] - striche[i - 1].pts.at(-1)![1]) / 5200 : 0);
  const gesamt = striche.reduce((a, x) => a + x.len, 0);
  let tempo = gesamt / (BUDGET - wege.reduce((a, b) => a + b, 0));
  for (let k = 0; k < 5; k++) { const zeit = striche.reduce((a, x) => a + Math.max(MIN, x.len / tempo), 0) + wege.reduce((a, b) => a + b, 0); tempo *= zeit / BUDGET }
  let t = 0.7;
  striche.forEach((s, i) => { t += wege[i]; s.t0 = t; s.t1 = t + Math.max(MIN, s.len / tempo); t = s.t1 });
  const linienEnde = t, malStart = t + 0.45, malDauer = 3.0;
  // Zickzack-Pinsel über die Figur
  const zickzack: [number, number][] = [];
  const reihen = 12;
  for (let r = 0; r <= reihen; r++) {
    const y = 40 + (FIG_H - 80) * r / reihen;
    const links: [number, number] = [20, y + (r % 2 ? 40 : -20)], rechts: [number, number] = [FIG_W - 20, y + (r % 2 ? -20 : 40)];
    zickzack.push(...(r % 2 ? [rechts, links] : [links, rechts]));
  }
  const zzCum = [0];
  for (let i = 1; i < zickzack.length; i++) zzCum.push(zzCum[i - 1] + Math.hypot(zickzack[i][0] - zickzack[i - 1][0], zickzack[i][1] - zickzack[i - 1][1]));
  const malEnde = malStart + malDauer, finale = malEnde + 0.35;
  return { striche, anfang: [FIG_W + 300, FIG_H + 200], linienEnde, malStart, malEnde, finale, ende: finale + 3.2, zickzack, zzCum, zzLen: zzCum[zzCum.length - 1] };
}

// Punkt auf einer Polylinie nach zurückgelegter Strecke
function aufLinie(pts: number[][], cum: number[], s: number): [number, number, number] {
  let i = 1; while (i < cum.length - 1 && cum[i] < s) i++;
  const a = pts[i - 1], b = pts[i], seg = cum[i] - cum[i - 1] || 1, f = Math.min(1, Math.max(0, (s - cum[i - 1]) / seg));
  return [a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f, i];
}
const ease = (x: number) => x < 0 ? 0 : x > 1 ? 1 : x * x * (3 - 2 * x);

// ---------------------------------------------------------------- Ton
function rauschen(ctx: BaseAudioContext) {
  const b = ctx.createBuffer(1, ctx.sampleRate * 2, ctx.sampleRate), d = b.getChannelData(0);
  const r = rng(7); for (let i = 0; i < d.length; i++) d[i] = r() * 2 - 1;
  return b;
}

export function planeTon(ctx: BaseAudioContext, p: Plan, start: number, ziel: AudioNode) {
  const r = rng(42), noise = rauschen(ctx);
  const master = ctx.createGain(); master.gain.value = 0.9; master.connect(ziel);

  // Filzstift auf Papier: gefiltertes Rauschen, lauter wenn der Stift sich bewegt
  const quelle = (frei: number, q: number) => {
    const src = ctx.createBufferSource(); src.buffer = noise; src.loop = true;
    const bp = ctx.createBiquadFilter(); bp.type = 'bandpass'; bp.frequency.value = frei; bp.Q.value = q;
    const hp = ctx.createBiquadFilter(); hp.type = 'highpass'; hp.frequency.value = 700;
    const g = ctx.createGain(); g.gain.value = 0;
    src.connect(bp).connect(hp).connect(g).connect(master); src.start(start); src.stop(start + p.ende + 0.5);
    return { g: g.gain, f: bp.frequency };
  };
  const stift = quelle(3200, 0.9);
  for (const s of p.striche) {
    const a = start + s.t0, e = start + s.t1;
    stift.g.setValueAtTime(0, a);
    stift.g.linearRampToValueAtTime(0.6, a + 0.015);
    for (let t = a + 0.04; t < e - 0.02; t += 0.045) {
      stift.g.linearRampToValueAtTime(0.35 + r() * 0.35, t);
      stift.f.linearRampToValueAtTime(2600 + r() * 1600, t);
    }
    stift.g.linearRampToValueAtTime(0, e + 0.02);
    // Klick beim Aufsetzen
    klick(ctx, master, a, 0.10 + r() * 0.05, noise);
  }
  // Anmalen: breiter, weicher, schwingt mit dem Zickzack
  const pinsel = quelle(1500, 0.6);
  const reihenZeit = (p.malEnde - p.malStart) / (p.zickzack.length - 1);
  pinsel.g.setValueAtTime(0, start + p.malStart);
  for (let i = 0; i < p.zickzack.length - 1; i++) {
    const a = start + p.malStart + i * reihenZeit;
    pinsel.g.linearRampToValueAtTime(0.12, a + 0.02);
    pinsel.g.linearRampToValueAtTime(0.55 + r() * 0.1, a + reihenZeit * 0.5);
    pinsel.g.linearRampToValueAtTime(0.14, a + reihenZeit * 0.98);
    pinsel.f.linearRampToValueAtTime(1200 + r() * 700, a + reihenZeit * 0.5);
  }
  pinsel.g.linearRampToValueAtTime(0, start + p.malEnde + 0.05);

  // Finale: Glöckchen
  const noten = [1046.5, 1318.5, 1568, 2093];
  noten.forEach((f, i) => glocke(ctx, master, start + p.finale + 0.1 + i * 0.13, f, 0.22));
  glocke(ctx, master, start + p.finale + 0.75, 2637, 0.12);
  glocke(ctx, master, start + p.finale + 0.95, 3136, 0.1);
  for (let i = 0; i < 6; i++) glocke(ctx, master, start + p.finale + 1.1 + r() * 1.2, 3000 + r() * 2500, 0.04);
}

function klick(ctx: BaseAudioContext, ziel: AudioNode, t: number, laut: number, noise: AudioBuffer) {
  const src = ctx.createBufferSource(); src.buffer = noise;
  const hp = ctx.createBiquadFilter(); hp.type = 'bandpass'; hp.frequency.value = 1800; hp.Q.value = 3;
  const g = ctx.createGain(); g.gain.setValueAtTime(laut, t); g.gain.exponentialRampToValueAtTime(0.001, t + 0.03);
  src.connect(hp).connect(g).connect(ziel); src.start(t, Math.random() * 1.5, 0.04);
}

function glocke(ctx: BaseAudioContext, ziel: AudioNode, t: number, f: number, laut: number) {
  for (const [mul, anteil, dauer] of [[1, 1, 1.4], [2.76, 0.35, 0.6], [5.4, 0.12, 0.3]]) {
    const o = ctx.createOscillator(); o.type = 'sine'; o.frequency.value = f * mul;
    const g = ctx.createGain(); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(laut * anteil, t + 0.005);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dauer);
    o.connect(g).connect(ziel); o.start(t); o.stop(t + dauer + 0.05);
  }
}

// ---------------------------------------------------------------- Bild
export class Zeichner {
  ctx: CanvasRenderingContext2D;
  linien = document.createElement('canvas');
  farbe = document.createElement('canvas');
  maske = document.createElement('canvas');
  gezeichnet = 0;
  constructor(public canvas: HTMLCanvasElement, public p: Plan, public bild: HTMLImageElement) {
    canvas.width = canvas.height = GROESSE;
    this.ctx = canvas.getContext('2d')!;
    for (const c of [this.linien, this.farbe, this.maske]) { c.width = FIG_W / 2; c.height = FIG_H / 2 }
  }

  private strich(c: CanvasRenderingContext2D, s: Strich, bis: number) {
    c.lineCap = c.lineJoin = 'round'; c.strokeStyle = '#141414';
    const pts = s.pts;
    for (let i = 1; i < pts.length; i++) {
      if (s.cum[i - 1] >= bis) break;
      const a = pts[i - 1], b = pts[i];
      let bx = b[0], by = b[1];
      if (s.cum[i] > bis) { const f = (bis - s.cum[i - 1]) / (s.cum[i] - s.cum[i - 1]); bx = a[0] + (b[0] - a[0]) * f; by = a[1] + (b[1] - a[1]) * f }
      c.lineWidth = Math.max(3, (a[2] + b[2]) / 2) * 1.05;
      c.beginPath(); c.moveTo(a[0], a[1]); c.lineTo(bx, by); c.stroke();
    }
  }

  // Zustand zur Zeit t (Sekunden) zeichnen
  render(t: number) {
    const { ctx, p } = this;
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.fillStyle = PAPIER; ctx.fillRect(0, 0, GROESSE, GROESSE);

    // Linien: fertige Striche liegen im Zwischenspeicher, nur der aktuelle wird neu gezeichnet
    const lc = this.linien.getContext('2d')!;
    if (t < (this.gezeichnet ? p.striche[this.gezeichnet - 1].t1 : 0)) { lc.setTransform(1, 0, 0, 1, 0, 0); lc.clearRect(0, 0, FIG_W, FIG_H); this.gezeichnet = 0 }
    lc.setTransform(.5, 0, 0, .5, 0, 0);
    while (this.gezeichnet < p.striche.length && p.striche[this.gezeichnet].t1 <= t) { const s = p.striche[this.gezeichnet]; this.strich(lc, s, s.len); this.gezeichnet++ }

    ctx.setTransform(SKALA, 0, 0, SKALA, OX, OY);
    const ueber = ease((t - p.finale) / 0.35);

    // Farbe einmalen
    if (t > p.malStart) {
      const strecke = ease((t - p.malStart) / (p.malEnde - p.malStart)) * p.zzLen;
      const m = this.maske.getContext('2d')!;
      m.setTransform(.5, 0, 0, .5, 0, 0); m.clearRect(0, 0, FIG_W, FIG_H);
      m.lineCap = m.lineJoin = 'round'; m.lineWidth = 190; m.strokeStyle = '#000';
      m.beginPath(); m.moveTo(...p.zickzack[0]);
      for (let i = 1; i < p.zickzack.length; i++) {
        if (p.zzCum[i] <= strecke) m.lineTo(...p.zickzack[i]);
        else { const [x, y] = aufLinie(p.zickzack, p.zzCum, strecke); m.lineTo(x, y); break }
      }
      m.stroke();
      const f = this.farbe.getContext('2d')!;
      f.globalCompositeOperation = 'source-over'; f.clearRect(0, 0, FIG_W, FIG_H);
      f.drawImage(this.bild, 0, 0, FIG_W / 2, FIG_H / 2);
      f.globalCompositeOperation = 'destination-in'; f.drawImage(this.maske, 0, 0);
      ctx.drawImage(this.farbe, 0, 0, FIG_W, FIG_H);
    }

    // Zum Schluss das Original überblenden (feinere Linien und Farbverläufe), dann ein kleiner Hüpfer
    const huepf = t > p.finale ? Math.sin(Math.min(1, (t - p.finale) / 0.5) * Math.PI) * 18 : 0;
    ctx.save(); ctx.translate(0, -huepf);
    ctx.globalAlpha = 1 - ueber; ctx.drawImage(this.linien, 0, 0, FIG_W, FIG_H);
    const akt = p.striche[this.gezeichnet];
    if (akt && t > akt.t0) this.strich(ctx, akt, (t - akt.t0) / (akt.t1 - akt.t0) * akt.len);
    ctx.globalAlpha = ueber; if (ueber > 0) ctx.drawImage(this.bild, 0, 0, FIG_W, FIG_H);
    ctx.restore(); ctx.globalAlpha = 1;

    // Funkeln und Gruß
    if (t > p.finale) this.finale(t - p.finale);

    // Der Stift
    const stift = this.stiftPos(t);
    if (stift) this.stift(stift[0], stift[1], stift[2], stift[3]);
  }

  stiftPos(t: number): [number, number, boolean, number] | null {
    const { p } = this;
    const erster = p.striche[0].pts[0];
    if (t < p.striche[0].t0) { const f = ease(t / p.striche[0].t0); return [p.anfang[0] + (erster[0] - p.anfang[0]) * f, p.anfang[1] + (erster[1] - p.anfang[1]) * f, false, 0] }
    if (t <= p.linienEnde) {
      let i = 0; while (i < p.striche.length - 1 && p.striche[i + 1].t0 <= t) i++;
      const s = p.striche[i];
      if (t <= s.t1) { const [x, y] = aufLinie(s.pts, s.cum, (t - s.t0) / (s.t1 - s.t0) * s.len); return [x, y, true, 0] }
      // in der Luft zum nächsten Strich, mit kleinem Bogen nach oben
      const n = p.striche[i + 1], e = s.pts[s.pts.length - 1], f = ease((t - s.t1) / (n.t0 - s.t1));
      return [e[0] + (n.pts[0][0] - e[0]) * f, e[1] + (n.pts[0][1] - e[1]) * f - Math.sin(f * Math.PI) * 30, false, 0];
    }
    const z0 = p.zickzack[0];
    if (t < p.malStart) {
      const e = p.striche[p.striche.length - 1].pts.at(-1)!, f = ease((t - p.linienEnde) / (p.malStart - p.linienEnde));
      return [e[0] + (z0[0] - e[0]) * f, e[1] + (z0[1] - e[1]) * f - Math.sin(f * Math.PI) * 120, false, f];
    }
    if (t <= p.malEnde) { const [x, y] = aufLinie(p.zickzack, p.zzCum, ease((t - p.malStart) / (p.malEnde - p.malStart)) * p.zzLen); return [x, y, true, 1] }
    const f = ease((t - p.malEnde) / 0.9); if (f >= 1) return null;
    const e = p.zickzack.at(-1)!;
    return [e[0] + (FIG_W + 500 - e[0]) * f, e[1] + (FIG_H + 300 - e[1]) * f, false, 1];
  }

  // Filzstift (zeichnen: Picky-blau, malen: Gröppel-grün), Spitze genau auf (x, y)
  stift(x: number, y: number, unten: boolean, malen: number) {
    const c = this.ctx;
    c.save(); c.setTransform(SKALA, 0, 0, SKALA, OX, OY);
    c.translate(x, y - (unten ? 0 : 14)); c.scale(1.35, 1.35);
    c.rotate(-0.62 + (unten ? Math.sin(x * 0.02 + y * 0.015) * 0.06 : 0));
    // Schatten
    c.save(); c.globalAlpha = unten ? 0.18 : 0.1; c.fillStyle = '#000';
    c.translate(28, 30); c.beginPath(); c.roundRect(14, -22, 300, 44, 22); c.fill(); c.restore();
    c.lineWidth = 7; c.strokeStyle = '#141414'; c.lineJoin = 'round';
    const koerper = malen > 0.5 ? '#1f7a4c' : '#2f78c8', kappe = malen > 0.5 ? '#f7d33f' : '#ee8a23';
    // Spitze
    c.fillStyle = malen > 0.5 ? '#2e9c5e' : '#1d2420';
    c.beginPath(); c.moveTo(0, 0); c.lineTo(46, -14); c.lineTo(46, 14); c.closePath(); c.fill(); c.stroke();
    c.fillStyle = '#e9e2cf'; c.beginPath(); c.moveTo(42, -16); c.lineTo(84, -30); c.lineTo(84, 30); c.lineTo(42, 16); c.closePath(); c.fill(); c.stroke();
    // Schaft
    c.fillStyle = koerper; c.beginPath(); c.roundRect(82, -30, 230, 60, 10); c.fill(); c.stroke();
    c.fillStyle = 'rgba(255,255,255,.35)'; c.fillRect(96, -22, 200, 10);
    c.fillStyle = kappe; c.beginPath(); c.roundRect(300, -32, 50, 64, 16); c.fill(); c.stroke();
    c.restore();
  }

  finale(dt: number) {
    const c = this.ctx, r = rng(3);
    c.setTransform(1, 0, 0, 1, 0, 0);
    for (let i = 0; i < 26; i++) {
      const w = r() * Math.PI * 2, start = r() * 1.4, leben = 0.9 + r() * 0.6, x0 = GROESSE / 2 + Math.cos(w) * (330 + r() * 120), y0 = 470 + Math.sin(w) * (380 + r() * 80);
      const f = (dt - start) / leben; if (f < 0 || f > 1) continue;
      const g = Math.sin(f * Math.PI) * (10 + r() * 14);
      c.save(); c.translate(x0, y0 - f * 30); c.rotate(f * 2);
      c.fillStyle = ['#f7d33f', '#ee8a23', '#2f78c8', '#e2312b'][i % 4];
      c.beginPath();
      for (let k = 0; k < 8; k++) { const rr = k % 2 ? g * 0.38 : g, a = k * Math.PI / 4; c.lineTo(Math.cos(a) * rr, Math.sin(a) * rr) }
      c.fill(); c.restore();
    }
    const f = Math.min(1, dt / 0.45), s = f < 1 ? 0.6 + Math.sin(f * Math.PI * 0.75) * 0.55 : 1;
    if (dt > 0.15) {
      c.save(); c.translate(GROESSE / 2, 1000); c.scale(s, s); c.rotate(-0.03);
      c.font = '800 76px Gluten, "Comic Sans MS", cursive'; c.textAlign = 'center'; c.textBaseline = 'middle';
      c.lineWidth = 14; c.strokeStyle = '#141414'; c.lineJoin = 'round'; c.strokeText('Frohe Weihnachten!', 0, 0);
      c.fillStyle = '#e2312b'; c.fillText('Frohe Weihnachten!', 0, 0);
      c.restore();
    }
  }
}

export async function lade(basis = '') {
  const [daten, bild] = await Promise.all([
    fetch(basis + '/media/groeppel-strokes.json').then(r => r.json() as Promise<Daten>),
    new Promise<HTMLImageElement>((ok, fehler) => { const i = new Image(); i.onload = () => ok(i); i.onerror = fehler; i.src = basis + '/img/groeppel.webp' }),
    document.fonts?.load('800 92px Gluten').catch(() => null),
  ]);
  return { plan: plane(daten), bild };
}

// ---------------------------------------------------------------- Element
class GroeppelZeichnen extends HTMLElement {
  async connectedCallback() {
    if (this.dataset.bereit) return; this.dataset.bereit = '1';
    this.innerHTML = `<canvas aria-label="Animation: Ein Stift zeichnet Gröppel und malt ihn an"></canvas>
      <button type="button" class="gz-start">▶ Gröppel zeichnen</button>
      <button type="button" class="gz-ton" aria-pressed="true" title="Ton an/aus">🔊</button>`;
    const canvas = this.querySelector('canvas')!, start = this.querySelector<HTMLButtonElement>('.gz-start')!, ton = this.querySelector<HTMLButtonElement>('.gz-ton')!;
    const { plan, bild } = await lade();
    const z = new Zeichner(canvas, plan, bild);
    z.render(plan.ende); // Vorschau: fertiges Bild
    let audio: AudioContext | null = null, laut: GainNode | null = null, lauf = 0;
    ton.addEventListener('click', () => {
      const an = ton.getAttribute('aria-pressed') !== 'true';
      ton.setAttribute('aria-pressed', String(an)); ton.textContent = an ? '🔊' : '🔇';
      if (laut && audio) laut.gain.setTargetAtTime(an ? 1 : 0, audio.currentTime, 0.02);
    });
    start.addEventListener('click', async () => {
      start.hidden = true; const meinLauf = ++lauf;
      if (audio) await audio.close();
      audio = new AudioContext(); laut = audio.createGain(); laut.connect(audio.destination);
      laut.gain.value = ton.getAttribute('aria-pressed') === 'true' ? 1 : 0;
      const t0 = audio.currentTime + 0.1;
      planeTon(audio, plan, t0, laut);
      const schritt = () => {
        if (meinLauf !== lauf || !audio) return;
        const t = audio.currentTime - t0;
        z.render(Math.max(0, t));
        if (t < plan.ende) requestAnimationFrame(schritt);
        else { start.hidden = false; start.textContent = '↻ Nochmal zeichnen' }
      };
      requestAnimationFrame(schritt);
    });
    // Im Dialog: beim Schließen anhalten
    this.closest('dialog')?.addEventListener('close', () => { lauf++; audio?.close(); audio = null; start.hidden = false; z.render(plan.ende) }, { once: true });
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    if (this.hasAttribute('autostart')) start.click();
  }
}
if (!customElements.get('groeppel-zeichnen')) customElements.define('groeppel-zeichnen', GroeppelZeichnen);
