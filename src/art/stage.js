// Konstanta panggung yang dipakai bersama oleh gambar-gambar.

export const OUT = '#21162E'

// Panggung: viewBox 1600 x 1000, dipotong rapi ke layar (xMidYMax slice).
// Bagian penting ada di x 400–1220 supaya tetap kelihatan di HP.
export const VB = { w: 1600, h: 1000 }
export const FLOOR = 880
// Jendela lengkung
export const WIN = { x0: 690, x1: 1110, top: 120, spring: 330, bottom: 600 }
export const WIN_PATH = `M${WIN.x0},${WIN.bottom} L${WIN.x0},${WIN.spring} A210,210 0 0 1 ${WIN.x1},${WIN.spring} L${WIN.x1},${WIN.bottom} Z`

const hash = (n) => {
  const s = Math.sin(n * 127.1 + 311.7) * 43758.5453
  return s - Math.floor(s)
}
// derau halus (dipakai untuk goyangan jambul Oncil & uap)
export const noise = (x, seed = 0) => {
  const i = Math.floor(x)
  const f = x - i
  const u = f * f * (3 - 2 * f)
  const a = hash(i + seed * 91.7)
  const b = hash(i + 1 + seed * 91.7)
  return (a + (b - a) * u) * 2 - 1
}
