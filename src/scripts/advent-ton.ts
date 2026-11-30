// Geräusche und Spieluhr für den Adventskalender. Alles wird im Browser erzeugt (Web Audio),
// es gibt keine Audiodateien und damit auch keine Lizenzfragen.
// Geräusche sind an (abschaltbar, wird gemerkt). Die Spieluhr läuft nur auf Knopfdruck.

let ctx: AudioContext | null = null;
let ausgang: GainNode | null = null;
const KEY = 'advent-ton';

function audio() {
  if (!ctx) {
    ctx = new AudioContext();
    ausgang = ctx.createGain(); ausgang.gain.value = 0.9;
    // Ein wenig Hall, damit es nach Stube und nicht nach Computer klingt
    const hall = ctx.createDelay(); hall.delayTime.value = 0.21;
    const rueck = ctx.createGain(); rueck.gain.value = 0.22;
    const tief = ctx.createBiquadFilter(); tief.type = 'lowpass'; tief.frequency.value = 3500;
    ausgang.connect(ctx.destination); ausgang.connect(hall); hall.connect(tief).connect(rueck).connect(hall); rueck.connect(ctx.destination);
  }
  if (ctx.state === 'suspended') ctx.resume();
  return { c: ctx, out: ausgang! };
}

export function geraeuscheAn() { try { return localStorage.getItem(KEY) !== 'aus' } catch { return true } }
export function setzeGeraeusche(an: boolean) { try { localStorage.setItem(KEY, an ? 'an' : 'aus') } catch {} }

function glocke(c: AudioContext, ziel: AudioNode, t: number, f: number, laut: number, dauer = 1.2) {
  for (const [mul, anteil, d] of [[1, 1, dauer], [2.76, 0.3, dauer * 0.45], [5.4, 0.1, dauer * 0.25]]) {
    const o = c.createOscillator(); o.frequency.value = f * mul;
    const g = c.createGain(); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(laut * anteil, t + 0.004);
    g.gain.exponentialRampToValueAtTime(0.0001, t + d);
    o.connect(g).connect(ziel); o.start(t); o.stop(t + d + 0.05);
  }
}

// Knarzende Fensterklappe und danach ein helles Pling, wenn das Licht angeht
export function oeffnen() {
  if (!geraeuscheAn()) return;
  const { c, out } = audio(), t = c.currentTime + 0.01;
  // Knarzen: Impulsfolge mit schwankender Rate durch ein enges Bandpassfilter
  const o = c.createOscillator(); o.type = 'sawtooth';
  o.frequency.setValueAtTime(38, t); o.frequency.linearRampToValueAtTime(62, t + 0.18); o.frequency.linearRampToValueAtTime(30, t + 0.42);
  const bp = c.createBiquadFilter(); bp.type = 'bandpass'; bp.frequency.setValueAtTime(900, t); bp.frequency.linearRampToValueAtTime(1300, t + 0.4); bp.Q.value = 6;
  const g = c.createGain(); g.gain.setValueAtTime(0, t);
  g.gain.linearRampToValueAtTime(0.5, t + 0.05); g.gain.linearRampToValueAtTime(0.25, t + 0.2); g.gain.linearRampToValueAtTime(0.45, t + 0.3); g.gain.linearRampToValueAtTime(0, t + 0.46);
  o.connect(bp).connect(g).connect(out); o.start(t); o.stop(t + 0.5);
  // Pling mit Funkeln
  [1318.5, 1975.5, 2637].forEach((f, i) => glocke(c, out, t + 0.5 + i * 0.07, f, 0.16 - i * 0.03));
  for (let i = 0; i < 4; i++) glocke(c, out, t + 0.75 + i * 0.09 + Math.random() * 0.05, 3000 + Math.random() * 2500, 0.03, 0.4);
}

// „Boing“ fürs Wackeln, wenn ein Türchen noch zu ist
export function boing() {
  if (!geraeuscheAn()) return;
  const { c, out } = audio(), t = c.currentTime + 0.01;
  const o = c.createOscillator(); o.type = 'triangle';
  o.frequency.setValueAtTime(420, t); o.frequency.exponentialRampToValueAtTime(130, t + 0.45);
  const lfo = c.createOscillator(); lfo.frequency.value = 14;
  const tiefe = c.createGain(); tiefe.gain.setValueAtTime(45, t); tiefe.gain.linearRampToValueAtTime(5, t + 0.5);
  lfo.connect(tiefe).connect(o.frequency);
  const g = c.createGain(); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(0.35, t + 0.01); g.gain.exponentialRampToValueAtTime(0.001, t + 0.55);
  o.connect(g).connect(out); o.start(t); lfo.start(t); o.stop(t + 0.6); lfo.stop(t + 0.6);
}

// ------------------------------------------------------------ Spieluhr: „Stille Nacht“ (Franz Xaver Gruber, 1818, gemeinfrei)
// Noten in Achteln (6/8-Takt), eine Oktave höher gespielt wie bei einer Spieluhr
const N: Record<string, number> = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 };
const freq = (n: string) => { const okt = n.endsWith("'") ? 1 : 0; return 523.25 * Math.pow(2, (N[n[0]] + 12 * okt) / 12) };
const STILLE_NACHT: [string, number][] = [
  ['G', 3], ['A', 1], ['G', 2], ['E', 6], ['G', 3], ['A', 1], ['G', 2], ['E', 6],
  ["D'", 4], ["D'", 2], ['B', 6], ["C'", 4], ["C'", 2], ['G', 6],
  ['A', 4], ['A', 2], ["C'", 3], ['B', 1], ['A', 2], ['G', 3], ['A', 1], ['G', 2], ['E', 6],
  ['A', 4], ['A', 2], ["C'", 3], ['B', 1], ['A', 2], ['G', 3], ['A', 1], ['G', 2], ['E', 6],
  ["D'", 4], ["D'", 2], ["F'", 3], ["D'", 1], ['B', 2], ["C'", 6], ["E'", 6],
  ["C'", 3], ['G', 1], ['E', 2], ['G', 3], ['F', 1], ['D', 2], ['C', 12],
];
const ACHTEL = 0.26;

let spielt: { gain: GainNode; timer: number } | null = null;

function spieluhrTon(c: AudioContext, ziel: AudioNode, t: number, f: number) {
  // Metallzunge: kurzer Anschlag, langes Ausklingen, leicht unharmonische Obertöne
  for (const [mul, anteil, d] of [[2, 0.5, 1.8], [4, 0.12, 0.9], [6.3, 0.06, 0.35], [1, 0.25, 1.4]]) {
    const o = c.createOscillator(); o.frequency.value = f * mul;
    const g = c.createGain(); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(anteil * 0.22, t + 0.003);
    g.gain.exponentialRampToValueAtTime(0.0001, t + d);
    o.connect(g).connect(ziel); o.start(t); o.stop(t + d + 0.05);
  }
}

function strophe(c: AudioContext, ziel: AudioNode, start: number) {
  let t = start;
  for (const [n, dauer] of STILLE_NACHT) {
    // kleine Unregelmäßigkeit wie bei einer echten Walze
    spieluhrTon(c, ziel, t + Math.random() * 0.012, freq(n));
    t += dauer * ACHTEL;
  }
  return t - start;
}

export function spieluhrLaeuft() { return !!spielt }

export function spieluhrStart() {
  if (spielt) return;
  const { c, out } = audio();
  const gain = c.createGain(); gain.gain.value = 0; gain.connect(out);
  gain.gain.setTargetAtTime(1, c.currentTime, 0.3);
  let naechste = c.currentTime + 0.15;
  const planen = () => {
    const laenge = strophe(c, gain, naechste);
    naechste += laenge + ACHTEL * 6; // kurze Pause, dann von vorn
    spielt!.timer = window.setTimeout(planen, (naechste - c.currentTime - 1) * 1000);
  };
  spielt = { gain, timer: 0 };
  planen();
}

export function spieluhrStopp() {
  if (!spielt || !ctx) return;
  const s = spielt; spielt = null;
  clearTimeout(s.timer);
  s.gain.gain.setTargetAtTime(0, ctx.currentTime, 0.15);
  setTimeout(() => s.gain.disconnect(), 900);
}

// Leiser stellen, während hinter einem Türchen etwas abgespielt wird
export function spieluhrLeise(leise: boolean) {
  if (spielt && ctx) spielt.gain.gain.setTargetAtTime(leise ? 0 : 1, ctx.currentTime, 0.2);
}
