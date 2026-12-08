import * as I from './instruments'

// ============================================================================
// PARTITUR. Kunci F mayor / D minor.
// Tiap "section" = satu suasana musik. Musiknya berganti di batas birama,
// mengikuti cerita & ekspresi Oncil:
//   hujan   : tema hujan (sendu, kotak musik + electric piano)
//   badai   : versi gelap tema hujan (kalau Pricill pilih "Badai")
//   peluk   : tema hujan yang menghangat; arpeggio + detak jantung ikut tombol peluk
//   bujuk   : groove lo-fi jenaka, Oncil membujuk ("makan yuk?")
//   kaget   : pizzicato mengendap-endap setelah Oncil kaget ditolak
//   cemas   : klarinet memohon, Oncil mulai cemas
//   tekad   : mars kecil "penawaran terakhir!", Oncil bertekad
//   nangis  : biola melodramatis, Oncil berlutut mau nangis
//   ngambek : hampir sunyi, Oncil duduk ngambek
//   makan   : groove bujuk tanpa melodi — melodinya dimainkan oleh setiap suapan Pricill
//   cerah   : hujan berhenti, tema hujan versi mayor yang lega
// Notasi melodi: [ketukan, MIDI, panjang dalam ketukan]
// ============================================================================

const kit = (e, out, t0, spb, swing = 0) => {
  const at = (b) => {
    const whole = Math.floor(b + 1e-6)
    const frac = b - whole
    const f = swing && Math.abs(frac - 0.5) < 1e-6 ? swing : frac
    return t0 + spb * (whole + f)
  }
  const d = (beats) => beats * spb
  return {
    at,
    rhodes: (b, m, len, v, o) => I.rhodes(e, out, at(b), m, d(len), v, o),
    chord: (b, notes, len, v, strum = 0.022, o) =>
      notes.forEach((m, i) => I.rhodes(e, out, at(b) + i * strum, m, d(len), v * (1 - i * 0.05), o)),
    pad: (b, notes, len, v, o) => I.pad(e, out, at(b), notes, d(len), v, o),
    bass: (b, m, len, v) => I.bass(e, out, at(b), m, d(len), v),
    pizz: (b, m, len, v, o) => I.pizz(e, out, at(b), m, d(len), v, o),
    bell: (b, m, len, v, o) => I.bell(e, out, at(b), m, d(len), v, o),
    strings: (b, m, len, v, o) => I.strings(e, out, at(b), m, d(len), v, o),
    brass: (b, m, len, v, o) => I.brass(e, out, at(b), m, d(len), v, o),
    clarinet: (b, m, len, v) => I.clarinet(e, out, at(b), m, d(len), v),
    kick: (b, v, o) => I.kick(e, out, at(b), v, o),
    snare: (b, v, o) => I.snare(e, out, at(b), v, o),
    brush: (b, v) => I.snare(e, out, at(b), v, { brush: true }),
    rim: (b, v) => I.rim(e, out, at(b), v),
    hat: (b, v, open) => I.hat(e, out, at(b), v, open),
    shaker: (b, v) => I.shaker(e, out, at(b), v),
    clap: (b, v) => I.clap(e, out, at(b), v),
    crash: (b, v, len) => I.crash(e, out, at(b), v, len),
    timpani: (b, m, v) => I.timpani(e, out, at(b), m, v),
    swell: (b, len, v) => I.swell(e, out, at(b), d(len), v),
    // suara yang lewat "gerbang" (volumenya diatur langsung, mis. oleh tombol peluk)
    gate: {
      bell: (b, m, len, v, o) => I.bell(e, out.gate, at(b), m, d(len), v, o),
      kick: (b, v, o) => I.kick(e, out.gate, at(b), v, o),
    },
  }
}

const melody = (k, bar, fn, shift = 0) => bar.forEach(([b, m, len]) => fn(b, m + shift, len))

// ---------------------------------------------------------------- HUJAN
const RAIN = [
  { b: 46, v: [62, 65, 69, 72] }, // Bbmaj9
  { b: 45, v: [60, 64, 67, 72] }, // Am7
  { b: 43, v: [58, 62, 65, 69] }, // Gm9
  { b: 41, v: [57, 60, 64, 67] }, // Fmaj9
  { b: 46, v: [58, 62, 65, 69] }, // Bbmaj7
  { b: 45, v: [57, 60, 64, 67] }, // Am7
  { b: 38, v: [57, 60, 64, 65] }, // Dm9
  { b: 48, v: [58, 60, 65, 67], v2: [58, 60, 64, 67] }, // C7sus4 → C7
]
const RAIN_MEL = [
  [[0, 77, 1.5], [1.5, 76, 0.5], [2, 74, 1], [3, 72, 1]],
  [[0, 72, 2], [2, 69, 1], [3, 72, 1]],
  [[0, 74, 1.5], [1.5, 72, 0.5], [2, 70, 1], [3, 69, 1]],
  [[0, 69, 3], [3, 67, 0.5], [3.5, 69, 0.5]],
  [[0, 77, 1.5], [1.5, 76, 0.5], [2, 74, 1], [3, 81, 1]],
  [[0, 79, 2], [2, 76, 1], [3, 72, 1]],
  [[0, 74, 1], [1, 76, 1], [2, 77, 1.5], [3.5, 76, 0.5]],
  [[0, 74, 2], [2, 72, 2]],
]

function rainBar(k, i, p, { hug = false } = {}) {
  const c = RAIN[i % 8]
  const cycle = Math.floor(i / 8)
  const mood = p.mood ?? 3
  // pad: makin cerah suasana hati → pad makin terang
  k.pad(0, c.v2 ? c.v.slice(0, 4) : c.v, 4, hug ? 0.9 : 0.75)
  if (c.v2) {
    k.bass(0, c.b - 12, 1.9, 0.5)
    k.bass(2, c.b - 12, 1.9, 0.45)
  } else {
    k.bass(0, c.b - 12, 3.8, 0.5)
  }
  // electric piano dipecah pelan, seperti orang main sendirian di kamar
  k.chord(0, c.v.slice(0, 2), 2, 0.42, 0.045)
  k.rhodes(1.5, c.v[2], 1.2, 0.3)
  k.rhodes(2, c.v[3], 1.5, 0.32)
  k.chord(3, c.v2 ? c.v2.slice(1, 3) : c.v.slice(1, 3), 1, 0.26, 0.03)
  // melodi kotak musik (masuk setelah 1 birama pembuka)
  if (i >= 1) {
    const mel = RAIN_MEL[i % 8]
    const shift = cycle % 2 === 1 ? 12 : 0
    melody(k, mel, (b, m, len) => k.bell(b, m + shift, len, shift ? 0.38 : 0.5, { decay: 1.2 }))
    if (cycle % 2 === 1) melody(k, mel, (b, m, len) => k.rhodes(b, m - 12, len, 0.22, { wet: 0.4 }))
  }
  // kalau sedihnya ringan, ada sapuan brush pelan
  if (mood <= 2.4 || hug) {
    k.kick(0, 0.28, { len: 0.3 })
    k.brush(1, 0.5)
    k.brush(3, 0.55)
    for (let b = 0; b < 4; b += 0.5) k.shaker(b, b % 1 ? 0.14 : 0.22)
  }
  if (hug) {
    // arpeggio & detak jantung lewat "gerbang" — volumenya = seberapa lama Pricill menahan pelukan
    const tones = [...c.v, c.v[0] + 12, c.v[1] + 12]
    for (let s = 0; s < 8; s++) k.gate.bell(s * 0.5, tones[s % tones.length] + 12, 0.5, 0.45, { glock: true, decay: 0.7 })
    for (const b of [0, 2]) {
      k.gate.kick(b, 0.7, { from: 90, to: 40, len: 0.25 })
      k.gate.kick(b + 0.32, 0.45, { from: 80, to: 38, len: 0.22 })
    }
  }
}

// ---------------------------------------------------------------- BADAI
const STORM = [
  { b: 38, v: [57, 60, 62, 65] }, // Dm
  { b: 46, v: [58, 62, 65, 69] }, // Bbmaj7
  { b: 43, v: [58, 62, 65, 67] }, // Gm7
  { b: 45, v: [57, 61, 64, 67] }, // A7
]
const STORM_MEL = [
  [[0, 74, 3], [3, 72, 1]],
  [[0, 70, 2], [2, 69, 2]],
  [[0, 67, 1.5], [1.5, 65, 0.5], [2, 64, 2]],
  [[0, 61, 2], [2, 64, 2]],
]
function stormBar(k, i) {
  const c = STORM[i % 4]
  k.pad(0, c.v.map((m) => m - 12), 4, 0.9, { attack: 1.5 })
  k.bass(0, c.b - 12, 3.9, 0.55)
  k.chord(0, c.v.slice(0, 3).map((m) => m - 12), 3, 0.32, 0.06)
  if (i >= 2) melody(k, STORM_MEL[i % 4], (b, m, len) => k.strings(b, m - 12, len, 0.6, { bright: 1500, attack: 0.4 }))
  if (i >= 4) melody(k, STORM_MEL[i % 4], (b, m, len) => k.bell(b + 0.5, m + 12, len, 0.2, { decay: 1.6 }))
  if (i % 4 === 0) k.timpani(0, 38, 0.35)
}

// ---------------------------------------------------------------- BUJUK (groove)
const GROOVE = [
  [{ b: 41, v: [57, 60, 64, 67] }], // Fmaj7
  [{ b: 38, v: [54, 57, 60, 64] }], // D9
  [{ b: 43, v: [53, 58, 62, 65] }], // Gm7
  [{ b: 36, v: [52, 55, 58, 62] }], // C9
  [{ b: 45, v: [55, 60, 64, 67] }, { b: 38, v: [54, 57, 60, 64] }], // Am7 | D9
  [{ b: 43, v: [53, 58, 62, 65] }, { b: 36, v: [52, 55, 58, 62] }], // Gm7 | C9
  [{ b: 41, v: [57, 62, 65, 69] }], // F6
  [{ b: 36, v: [52, 58, 60, 64] }], // C7
]
const GROOVE_MEL = [
  [[0, 72, 0.5], [0.5, 69, 0.5], [1, 72, 0.5], [1.5, 77, 1.5], [3, 76, 0.5], [3.5, 74, 0.5]],
  [[0, 72, 1], [1, 66, 0.5], [1.5, 69, 0.5], [2, 72, 1.5], [3.5, 74, 0.5]],
  [[0, 74, 0.5], [0.5, 70, 0.5], [1, 74, 0.5], [1.5, 79, 1.5], [3, 77, 0.5], [3.5, 74, 0.5]],
  [[0, 76, 1.5], [2, 72, 0.5], [2.5, 74, 0.5], [3, 76, 1]],
  [[0, 76, 0.5], [0.5, 72, 0.5], [1, 79, 1], [2, 78, 0.5], [2.5, 76, 0.5], [3, 74, 1]],
  [[0, 74, 0.5], [0.5, 70, 0.5], [1, 77, 1], [2, 76, 0.5], [2.5, 72, 0.5], [3, 70, 1]],
  [[0, 69, 0.5], [0.5, 72, 0.5], [1, 77, 0.5], [1.5, 81, 1.5], [3, 79, 0.5], [3.5, 77, 0.5]],
  [[0, 76, 2], [2, 72, 0.5], [2.5, 70, 0.5], [3, 67, 1]],
]
function grooveBar(k, i, p, { lead = true, claps = false } = {}) {
  const bar = GROOVE[i % 8]
  const halves = bar.length === 2
  bar.forEach((c, h) => {
    const off = halves ? h * 2 : 0
    const next = halves && h === 0 ? bar[1] : GROOVE[(i + 1) % 8][0]
    const walk = halves ? [c.b, c.b + 7] : [c.b, c.b + 7, c.b + 12, next.b + (next.b > c.b ? -1 : 1)]
    walk.forEach((m, j) => k.pizz(off + j, m, 0.8, j === 0 ? 0.8 : 0.6, { len: 0.45, wet: 0.1 }))
    k.chord(off, c.v, halves ? 1.4 : 1.2, 0.3, 0.018)
    k.chord(off + 1.5, c.v, 0.4, 0.4, 0.01)
    if (!halves) k.chord(3.5, c.v, 0.35, 0.33, 0.01)
  })
  // drum lo-fi
  k.kick(0, 0.75)
  k.kick(2.5, 0.5)
  if (i % 2 === 1) k.kick(3.5, 0.35)
  k.snare(1, 0.42, { wet: 0.28 })
  k.snare(3, 0.46, { wet: 0.28 })
  for (let b = 0; b < 4; b++) {
    k.hat(b, 0.55)
    k.hat(b + 0.5, 0.3)
  }
  if (claps) {
    k.clap(1, 0.32)
    k.clap(3, 0.36)
  }
  if (i % 4 === 3) [3, 3.25, 3.5, 3.75].forEach((b, n) => k.snare(b, 0.14 + n * 0.08))
  if (i % 8 === 0) k.crash(0, 0.35, 1.4)
  if (lead) {
    const cycle = Math.floor(i / 8)
    melody(k, GROOVE_MEL[i % 8], (b, m, len) => k.bell(b, m, len, 0.62, { decay: 0.9, wet: 0.35 }))
    if (cycle % 2 === 1) melody(k, GROOVE_MEL[i % 8], (b, m, len) => k.bell(b, m + 12, len, 0.22, { glock: true, decay: 0.7 }))
  } else {
    // di adegan makan: kilau glock kecil di ujung birama
    if (i % 2 === 1) k.bell(3.5, bar[bar.length - 1].v[3] + 24, 0.5, 0.18, { glock: true })
  }
}

// ---------------------------------------------------------------- KAGET (mengendap-endap)
const SNEAK = [
  { b: 38, t: [62, 65, 69, 74] },
  { b: 46, t: [62, 65, 70, 74] },
  { b: 43, t: [62, 67, 70, 74] },
  { b: 45, t: [61, 64, 67, 73] },
]
function sneakBar(k, i) {
  const c = SNEAK[i % 4]
  ;[c.b - 12, c.b - 5, c.b, c.b - 5].forEach((m, j) => k.pizz(j, m, 0.2, j === 0 ? 0.75 : 0.55, { len: 0.22, wet: 0.08 }))
  c.t.forEach((m, j) => k.pizz(j + 0.5, m, 0.15, 0.42, { len: 0.18, wet: 0.2 }))
  if (i % 4 === 3) k.pizz(3.75, c.t[3] + 1, 0.15, 0.4, { len: 0.15 })
  k.rim(1, 0.3)
  k.rim(3, 0.35)
  for (let b = 0; b < 4; b += 0.5) k.shaker(b, 0.1)
  if (i % 2 === 1) k.bell(3.5, c.t[3] + 12, 0.5, 0.22, { decay: 0.6 })
}

// ---------------------------------------------------------------- CEMAS (klarinet memohon)
const WORRY = [
  { b: 38, v: [57, 60, 64, 65] }, // Dm9
  { b: 46, v: [57, 62, 65, 69] }, // Bbmaj7
  { b: 43, v: [57, 58, 62, 65] }, // Gm9
  { b: 45, v: [57, 62, 64, 67], v2: [57, 61, 64, 67] }, // A7sus4 → A7
]
const WORRY_MEL = [
  [[0, 69, 1], [1, 70, 0.5], [1.5, 69, 0.5], [2, 65, 2]],
  [[0, 65, 1], [1, 67, 0.5], [1.5, 69, 0.5], [2, 70, 2]],
  [[0, 70, 1], [1, 69, 0.5], [1.5, 67, 0.5], [2, 65, 1.5], [3.5, 64, 0.5]],
  [[0, 64, 2], [2, 61, 1], [3, 64, 1]],
]
function worryBar(k, i) {
  const c = WORRY[i % 4]
  k.chord(0, c.v, c.v2 ? 2 : 3.8, 0.3, 0.05)
  if (c.v2) k.chord(2, c.v2, 2, 0.28, 0.04)
  k.pad(0, c.v, 4, 0.55)
  k.pizz(0, c.b - 12, 1, 0.65, { len: 0.6 })
  k.pizz(2, c.b - 5, 1, 0.5, { len: 0.6 })
  melody(k, WORRY_MEL[i % 4], (b, m, len) => k.clarinet(b, m, len * 0.95, 0.75))
  for (let b = 0; b < 4; b += 0.5) k.shaker(b, 0.07)
}

// ---------------------------------------------------------------- TEKAD (mars kecil)
const MARCH = [
  [{ b: 43, v: [59, 62, 67] }], // G
  [{ b: 42, v: [57, 62, 66] }], // D/F#
  [{ b: 40, v: [55, 59, 64] }], // Em
  [{ b: 36, v: [55, 60, 64] }, { b: 38, v: [57, 62, 66] }], // C | D
]
const MARCH_MEL = [
  [[0, 67, 0.75], [0.75, 71, 0.25], [1, 74, 1], [2, 79, 1.5], [3.5, 78, 0.5]],
  [[0, 76, 1], [1, 74, 0.5], [1.5, 72, 0.5], [2, 74, 2]],
  [[0, 71, 0.75], [0.75, 72, 0.25], [1, 74, 1], [2, 76, 1], [3, 79, 1]],
  [[0, 81, 1.5], [1.5, 79, 0.5], [2, 78, 1], [3, 74, 1]],
]
function marchBar(k, i) {
  const bar = MARCH[i % 4]
  bar.forEach((c, h) => {
    const off = bar.length === 2 ? h * 2 : 0
    k.brass(off, c.v[0], 0.4, 0.55)
    c.v.forEach((m) => k.brass(off, m, 0.4, 0.5))
    k.timpani(off, c.b, 0.5)
    k.pizz(off, c.b - 12, 0.3, 0.7, { len: 0.25 })
    k.pizz(off + 1, c.b - 5, 0.3, 0.55, { len: 0.25 })
    if (bar.length === 1) {
      c.v.forEach((m) => k.brass(2.5, m, 0.3, 0.42))
      k.timpani(2, c.b, 0.4)
      k.pizz(2, c.b - 12, 0.3, 0.65, { len: 0.25 })
      k.pizz(3, c.b - 5, 0.3, 0.5, { len: 0.25 })
    }
  })
  const pattern = [[0, 0.6], [0.75, 0.3], [1, 0.45], [2, 0.6], [2.5, 0.3], [2.75, 0.35], [3, 0.5], [3.25, 0.25], [3.5, 0.32], [3.75, 0.4]]
  pattern.forEach(([b, v]) => k.snare(b, v, { wet: 0.2 }))
  if (i % 4 === 0) k.crash(0, 0.4, 1.2)
  melody(k, MARCH_MEL[i % 4], (b, m, len) => k.brass(b, m, len * 0.9, 0.7, { level: 1.2 }))
  melody(k, MARCH_MEL[i % 4], (b, m, len) => k.bell(b, m + 12, len, 0.2, { glock: true, decay: 0.6 }))
}

// ---------------------------------------------------------------- NANGIS (biola melodrama)
const DRAMA = [
  { b: 38, v: [57, 62, 65] },
  { b: 46, v: [58, 62, 65] },
  { b: 43, v: [58, 62, 67] },
  { b: 45, v: [57, 61, 64, 67] },
]
const DRAMA_MEL = [
  [[0, 74, 2], [2, 72, 1], [3, 70, 1]],
  [[0, 69, 3], [3, 70, 1]],
  [[0, 67, 1.5], [1.5, 65, 0.5], [2, 64, 1], [3, 62, 1]],
  [[0, 61, 4]],
]
function dramaBar(k, i) {
  const c = DRAMA[i % 4]
  k.pad(0, c.v, 4, 1, { attack: 0.6 })
  k.bass(0, c.b - 12, 3.9, 0.5)
  k.chord(0, c.v.map((m) => m - 12), 3.5, 0.22, 0.08)
  melody(k, DRAMA_MEL[i % 4], (b, m, len) => k.strings(b, m, len * 0.97, 0.85, { attack: 0.22 }))
  melody(k, DRAMA_MEL[i % 4], (b, m, len) => k.strings(b, m - 12, len * 0.97, 0.35, { bright: 1400, attack: 0.3 }))
}

// ---------------------------------------------------------------- NGAMBEK (hampir sunyi)
function poutBar(k, i) {
  const notes = [74, 72, 69, 67]
  k.bell(0, notes[i % 4], 2, 0.24, { decay: 1.8 })
  if (i % 2 === 1) k.pad(0, [57, 62, 65], 4, 0.4, { attack: 1.5 })
}

// ---------------------------------------------------------------- CERAH (hujan berhenti)
const CLEAR = [
  { b: 41, v: [57, 60, 64, 67] }, // Fmaj9
  { b: 45, v: [55, 60, 64, 67] }, // Am7
  { b: 46, v: [57, 60, 62, 65] }, // Bbmaj9
  { b: 48, v: [58, 60, 65, 67] }, // C7sus4
  { b: 38, v: [57, 60, 64, 65] }, // Dm9
  { b: 45, v: [55, 60, 64, 67] }, // Am7
  { b: 46, v: [57, 62, 65, 69] }, // Bbmaj7
  { b: 48, v: [58, 60, 65, 67] }, // Csus
]
const CLEAR_MEL = [
  [[0, 72, 1], [1, 77, 1], [2, 76, 1], [3, 72, 1]],
  [[0, 76, 2], [2, 72, 1], [3, 74, 1]],
  [[0, 74, 1.5], [1.5, 72, 0.5], [2, 70, 1], [3, 74, 1]],
  [[0, 72, 3], [3, 70, 0.5], [3.5, 72, 0.5]],
  [[0, 77, 1.5], [1.5, 76, 0.5], [2, 74, 1], [3, 81, 1]],
  [[0, 79, 2], [2, 76, 1], [3, 72, 1]],
  [[0, 74, 1], [1, 77, 1], [2, 81, 1.5], [3.5, 79, 0.5]],
  [[0, 77, 4]],
]
function clearBar(k, i) {
  const c = CLEAR[i % 8]
  const cycle = Math.floor(i / 8)
  k.pad(0, c.v, 4, 0.9)
  k.bass(0, c.b - 12, 1.9, 0.5)
  k.bass(2, c.b - 5, 1.9, 0.4)
  k.chord(0, c.v, 1.5, 0.36, 0.03)
  k.chord(1.5, c.v.slice(1), 0.8, 0.28, 0.02)
  k.chord(2.5, c.v.slice(0, 3), 1.2, 0.3, 0.02)
  melody(k, CLEAR_MEL[i % 8], (b, m, len) => k.bell(b, m, len, 0.55, { decay: 1.2 }))
  if (cycle % 2 === 1 || i % 8 >= 4) melody(k, CLEAR_MEL[i % 8], (b, m, len) => k.bell(b, m + 12, len, 0.2, { glock: true }))
  k.kick(0, 0.35, { len: 0.3 })
  k.kick(2.5, 0.25, { len: 0.3 })
  k.brush(1, 0.55)
  k.brush(3, 0.6)
  for (let b = 0; b < 4; b += 0.5) k.shaker(b, b % 1 ? 0.12 : 0.2)
}

export const SECTIONS = {
  hujan: { bpm: 68, bar: (k, i, p) => rainBar(k, i, p), chord: (i) => RAIN[i % 8].v },
  badai: { bpm: 62, bar: (k, i) => stormBar(k, i), chord: (i) => STORM[i % 4].v },
  peluk: { bpm: 70, bar: (k, i, p) => rainBar(k, i, p, { hug: true }), chord: (i) => RAIN[i % 8].v },
  bujuk: { bpm: 94, swing: 0.6, bar: (k, i, p) => grooveBar(k, i, p), chord: (i, beat) => groovechord(i, beat) },
  kaget: { bpm: 100, bar: (k, i) => sneakBar(k, i), chord: (i) => SNEAK[i % 4].t },
  cemas: { bpm: 76, bar: (k, i) => worryBar(k, i), chord: (i) => WORRY[i % 4].v },
  tekad: { bpm: 112, bar: (k, i) => marchBar(k, i), chord: (i) => MARCH[i % 4][0].v },
  nangis: { bpm: 56, bar: (k, i) => dramaBar(k, i), chord: (i) => DRAMA[i % 4].v },
  ngambek: { bpm: 60, bar: (k, i) => poutBar(k, i), chord: () => [57, 62, 65] },
  makan: { bpm: 94, swing: 0.6, bar: (k, i, p) => grooveBar(k, i, p, { lead: false, claps: true }), chord: (i, beat) => groovechord(i, beat) },
  cerah: { bpm: 76, bar: (k, i) => clearBar(k, i), chord: (i) => CLEAR[i % 8].v },
}

function groovechord(i, beat = 0) {
  const bar = GROOVE[i % 8]
  return (bar.length === 2 && beat >= 2 ? bar[1] : bar[0]).v
}

// ============================================================================
// Dirigen: menjadwalkan birama sedikit di depan waktu, ganti section di batas birama.
// ============================================================================
export class Score {
  constructor(e) {
    this.e = e
    this.name = null
    this.pending = null
    this.out = null
    this.barIdx = 0
    this.nextBar = 0
    this.params = { mood: 3 }
    this.bars = [] // riwayat birama terjadwal: {t, spb, name, i}
  }

  play(name) {
    if (name === this.name && !this.pending) return
    if (name === this.pending) return
    if (!this.name) {
      this.swap(name, this.e.ctx.currentTime + 0.05)
      return
    }
    this.pending = name
  }

  // Potong langsung (mis. "tape stop" saat Oncil kaget), section baru mulai setelah `delay`.
  cut(name, { delay = 1, tape = true } = {}) {
    const ctx = this.e.ctx
    const now = ctx.currentTime
    if (this.out) {
      const f = this.out.fader.gain
      f.cancelScheduledValues(now)
      f.setValueAtTime(f.value, now)
      f.linearRampToValueAtTime(0, now + (tape ? 0.75 : 0.4))
    }
    if (tape) {
      const d = this.e.detuneBus.offset
      d.cancelScheduledValues(now)
      d.setValueAtTime(0, now)
      d.linearRampToValueAtTime(-1900, now + 0.75)
      d.setValueAtTime(0, now + delay - 0.05)
    }
    this.pending = null
    if (name) this.swap(name, now + delay)
    else this.retire()
  }

  stop(fade = 2) {
    if (!this.out) return
    const now = this.e.ctx.currentTime
    this.out.fader.gain.setTargetAtTime(0, now, fade / 3)
    this.out.wetFader.gain.setTargetAtTime(0, now, fade / 2)
    this.retire(fade + 4)
    this.name = null
    this.pending = null
  }

  retire(after = 6) {
    const old = this.out
    this.out = null
    if (old) setTimeout(() => old.dispose(), after * 1000)
  }

  swap(name, t) {
    const old = this.out
    if (old) {
      old.fader.gain.setTargetAtTime(0, t, 0.18)
      old.wetFader.gain.setTargetAtTime(0, t + 0.3, 0.8)
      setTimeout(() => old.dispose(), (t - this.e.ctx.currentTime + 6) * 1000)
    }
    const out = this.e.makeOut()
    out.fader.gain.setValueAtTime(0, this.e.ctx.currentTime)
    out.fader.gain.setTargetAtTime(1, t, 0.03)
    out.wetFader.gain.setValueAtTime(0, this.e.ctx.currentTime)
    out.wetFader.gain.setTargetAtTime(1, t, 0.03)
    this.out = out
    this.name = name
    this.barIdx = 0
    this.nextBar = t
  }

  tick() {
    if (!this.name || !this.out) return
    const now = this.e.ctx.currentTime
    let guard = 0
    while (this.nextBar < now + 0.3 && guard++ < 4) {
      if (this.pending) {
        const p = this.pending
        this.pending = null
        this.swap(p, this.nextBar)
      }
      const sec = SECTIONS[this.name]
      const spb = 60 / sec.bpm
      // kalau tab sempat tertidur, jangan menumpuk birama yang terlewat
      if (this.nextBar < now - 0.05) this.nextBar = now + 0.05
      sec.bar(kit(this.e, this.out, this.nextBar, spb, sec.swing || 0), this.barIdx, this.params)
      this.bars.push({ t: this.nextBar, spb, name: this.name, i: this.barIdx })
      if (this.bars.length > 8) this.bars.shift()
      this.barIdx += 1
      this.nextBar += spb * 4
    }
  }

  // Nada-nada akor yang sedang berbunyi sekarang (untuk melodi suapan).
  chordNow() {
    const now = this.e.ctx.currentTime
    for (let j = this.bars.length - 1; j >= 0; j--) {
      const b = this.bars[j]
      if (b.t <= now) {
        const beat = (now - b.t) / b.spb
        return SECTIONS[b.name].chord(b.i, beat)
      }
    }
    return [57, 60, 64, 67]
  }
}
