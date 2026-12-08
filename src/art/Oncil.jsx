import { useEffect, useId, useState } from 'react'
import { motion, useAnimationControls, useReducedMotion } from 'framer-motion'
import { OUT, noise } from './stage'

// Oncil, dipindah dari proyek Remotion "Nasib Oncil" (Person.tsx) supaya wujudnya sama persis.
// Titik (0,0) = tengah bawah sepatu, tinggi total ± 840 satuan.
// Bedanya di sini: hidup sendiri pakai jam requestAnimationFrame (kedip, napas, jambul, gantungan kelinci).

const LOOK = {
  hoodie: '#7E4BB0',
  hoodieDark: '#5F3492',
  pocket: '#6A3C9E',
  sleeve: '#1C1A21',
  pants: '#4D72A8',
  pantsDark: '#38598A',
  skin: '#F1C79E',
  skinDark: '#DDA77B',
  hairColor: '#1A1820',
}

// Jam animasi milik satu karakter (detik).
function useClock(paused = false) {
  const [t, setT] = useState(0)
  useEffect(() => {
    if (paused) return undefined
    let raf = 0
    const loop = (now) => {
      setT(now / 1000)
      raf = requestAnimationFrame(loop)
    }
    raf = requestAnimationFrame(loop)
    return () => cancelAnimationFrame(raf)
  }, [paused])
  return t
}

const SH_L = [-80, -552]
const SH_R = [80, -552]
// [siku, tangan] untuk lengan kiri (layar) & kanan (layar)
const ARMS = {
  phone: { r: [[112, -440], [36, -476]] },
  wave: { r: [[168, -680], [153, -812]] },
  hug: { l: [[-116, -440], [-34, -472]], r: [[116, -440], [34, -472]] },
  shrug: { l: [[-140, -462], [-172, -556]], r: [[140, -462], [172, -556]] },
  armsUp: { l: [[-150, -680], [-140, -812]], r: [[150, -680], [140, -812]] },
  bowl: { l: [[-116, -440], [-46, -458]], r: [[116, -440], [46, -458]] },
  point: { r: [[160, -530], [238, -556]] },
  nose: { r: [[112, -470], [18, -676]] },
  plead: { l: [[-104, -470], [-24, -560]], r: [[104, -470], [24, -560]] },
}

function HangingArm({ side, swing = 0 }) {
  const s = side
  const d = `M${s * 80},-578 Q${s * 118},-578 ${s * 126},-540 L${s * 132},-318 L${s * 80},-316 L${s * 82},-560 Z`
  return (
    <g transform={`rotate(${swing * s} ${s * 100} -560)`}>
      <ellipse cx={s * 103} cy={-290} rx={17} ry={26} fill={LOOK.skin} stroke={OUT} strokeWidth={4.5} />
      <path d={d} fill={LOOK.sleeve} stroke={OUT} strokeWidth={4.5} strokeLinejoin="round" />
    </g>
  )
}

function BentArm({ s, e, h, fingers }) {
  const d = `M${s[0]},${s[1]} L${e[0]},${e[1]} L${h[0]},${h[1]}`
  return (
    <g>
      <path d={d} stroke={OUT} strokeWidth={62} fill="none" strokeLinecap="round" strokeLinejoin="round" />
      <path d={d} stroke={LOOK.sleeve} strokeWidth={52} fill="none" strokeLinecap="round" strokeLinejoin="round" />
      {fingers ? (
        <g transform={`translate(${h[0]},${h[1]})`}>
          {[-15, -5, 5, 15].map((fx) => (
            <rect key={fx} x={fx - 4.5} y={-46 + Math.abs(fx) * 0.45} width={9} height={30} rx={4.5} fill={LOOK.skin} stroke={OUT} strokeWidth={3} />
          ))}
          <circle cx={0} cy={-8} r={22} fill={LOOK.skin} stroke={OUT} strokeWidth={4.5} />
        </g>
      ) : (
        <circle cx={h[0]} cy={h[1]} r={22} fill={LOOK.skin} stroke={OUT} strokeWidth={4.5} />
      )}
    </g>
  )
}

function Eye({ x, y, open, gaze, big, tiny }) {
  const r = big ? 15 : 13
  if (open < 0.15) return <path d={`M${x - r},${y} Q${x},${y + 5} ${x + r},${y}`} stroke={OUT} strokeWidth={4.5} fill="none" strokeLinecap="round" />
  const gx = x + gaze[0] * 4
  const gy = y + gaze[1] * 4
  return (
    <g>
      <ellipse cx={x} cy={y} rx={r} ry={r * open} fill="#fff" stroke={OUT} strokeWidth={4} />
      {!tiny ? (
        <>
          <circle cx={gx} cy={gy} r={8} fill="#6B4423" />
          <circle cx={gx} cy={gy} r={4.6} fill="#1A1210" />
          <circle cx={gx + 2.6} cy={gy - 2.8} r={2.2} fill="#fff" />
        </>
      ) : (
        <circle cx={gx} cy={gy} r={3.6} fill="#1A1210" />
      )}
    </g>
  )
}

const BROWS = {
  happy: [-2, -4], laugh: [-4, -6], neutral: [0, 0], worried: [-8, 4], sad: [-8, 4], tearful: [-8, 4], shock: [-8, -8],
  awe: [-8, -8], scared: [-10, 2], determined: [6, -6], shout: [6, -4], sleepy: [2, 2], pout: [4, 2],
}

function Face({ expr, blink, gaze, t }) {
  const ey = -702
  const open = 1 - blink
  let eyes
  if (expr === 'sleepy') {
    eyes = [-24, 23].map((x) => <path key={x} d={`M${x - 13},${ey} Q${x},${ey + 7} ${x + 13},${ey}`} stroke={OUT} strokeWidth={4.5} fill="none" strokeLinecap="round" />)
  } else if (expr === 'laugh') {
    eyes = [-24, 23].map((x) => <path key={x} d={`M${x - 13},${ey + 4} Q${x},${ey - 10} ${x + 13},${ey + 4}`} stroke={OUT} strokeWidth={4.5} fill="none" strokeLinecap="round" />)
  } else {
    const big = expr === 'shock' || expr === 'scared' || expr === 'awe' || expr === 'tearful'
    const tiny = expr === 'shock' || expr === 'scared'
    eyes = [-24, 23].map((x) => <Eye key={x} x={x} y={ey} open={open} gaze={gaze} big={big} tiny={tiny} />)
  }
  const [bi, bo] = BROWS[expr] ?? [0, 0]
  const by = -726
  const brows = [-1, 1].map((s) => (
    <path key={s} d={`M${s * 40},${by + bo} Q${s * 26},${by + (bi + bo) / 2 - 3} ${s * 11},${by + bi}`} stroke={OUT} strokeWidth={6.5} fill="none" strokeLinecap="round" />
  ))
  const my = -656
  let mouth
  switch (expr) {
    case 'happy':
    case 'laugh':
      mouth = (
        <g>
          <path d={`M-24,${my - 8} L24,${my - 8} Q22,${my + 22} 0,${my + 24} Q-22,${my + 22} -24,${my - 8} Z`} fill="#9B2C2C" stroke={OUT} strokeWidth={4} strokeLinejoin="round" />
          <path d={`M-20,${my - 6} L20,${my - 6} L18,${my} L-18,${my} Z`} fill="#fff" />
          <ellipse cx={0} cy={my + 16} rx={12} ry={6} fill="#E57373" />
        </g>
      )
      break
    case 'shock':
    case 'shout':
      mouth = <ellipse cx={0} cy={my + 2} rx={expr === 'shout' ? 18 : 12} ry={expr === 'shout' ? 20 : 17} fill="#9B2C2C" stroke={OUT} strokeWidth={4} />
      break
    case 'awe':
      mouth = <ellipse cx={0} cy={my} rx={8} ry={10} fill="#9B2C2C" stroke={OUT} strokeWidth={4} />
      break
    case 'worried':
    case 'sad':
    case 'tearful':
      mouth = (
        <g>
          <path d={`M-14,${my + 2} Q0,${my - 8} 14,${my + 2}`} stroke={OUT} strokeWidth={4.5} fill="none" strokeLinecap="round" />
          <path d={`M-8,${my + 6} Q0,${my + 10} 8,${my + 6}`} stroke="#E8A3A3" strokeWidth={4} fill="none" strokeLinecap="round" />
        </g>
      )
      break
    case 'pout':
      mouth = <path d={`M-10,${my + 2} q5,-6 10,0 q5,6 10,0`} stroke={OUT} strokeWidth={4.5} fill="none" strokeLinecap="round" />
      break
    case 'determined':
      mouth = <path d={`M-14,${my} L14,${my - 3}`} stroke={OUT} strokeWidth={5} strokeLinecap="round" />
      break
    case 'scared':
      mouth = <path d={`M-18,${my} q4.5,-7 9,0 q4.5,7 9,0 q4.5,-7 9,0 q4.5,7 9,0`} stroke={OUT} strokeWidth={4.5} fill="none" strokeLinecap="round" />
      break
    case 'sleepy':
      mouth = <path d={`M-12,${my - 2} Q0,${my + 8} 12,${my - 2}`} stroke={OUT} strokeWidth={4.5} fill="none" strokeLinecap="round" />
      break
    default:
      mouth = <path d={`M-12,${my} Q0,${my + 6} 12,${my}`} stroke={OUT} strokeWidth={4.5} fill="none" strokeLinecap="round" />
  }
  const blush = expr === 'happy' || expr === 'laugh' || expr === 'awe' || expr === 'pout'
  // air mata menetes turun berulang
  const tearY = ((t * 0.9) % 1) * 46
  return (
    <g>
      {blush && (
        <>
          <ellipse cx={-40} cy={-676} rx={12} ry={6.5} fill="#F28B8B" opacity={0.75} />
          <ellipse cx={40} cy={-676} rx={12} ry={6.5} fill="#F28B8B" opacity={0.75} />
        </>
      )}
      {expr === 'pout' && (
        <>
          <circle cx={-40} cy={-672} r={15} fill="#F7B4A8" opacity={0.55} />
          <circle cx={40} cy={-672} r={15} fill="#F7B4A8" opacity={0.55} />
        </>
      )}
      {eyes}
      {brows}
      <path d="M-1,-690 Q8,-682 0,-674" stroke={OUT} strokeWidth={3.5} fill="none" strokeLinecap="round" />
      {mouth}
      {(expr === 'scared' || expr === 'worried') && <path d="M50,-736 q7,12 0,19 q-7,-7 0,-19Z" fill="#9FD3F5" stroke={OUT} strokeWidth={2.5} />}
      {expr === 'tearful' && (
        <g opacity={1 - tearY / 60}>
          <path d={`M-34,${-690 + tearY} q5,11 0,18 q-5,-7 0,-18Z M34,${-690 + tearY} q5,11 0,18 q-5,-7 0,-18Z`} fill="#9FD3F5" stroke={OUT} strokeWidth={2.5} />
        </g>
      )}
      {expr === 'tearful' && <path d="M-46,-690 Q-34,-684 -22,-690 M22,-690 Q34,-684 46,-690" stroke="#9FD3F5" strokeWidth={5} fill="none" strokeLinecap="round" />}
    </g>
  )
}

function Hair({ t }) {
  // kubah rambut + poni zig-zag + 2 jambul di atas + 1 jambul ke kanan
  const sw = noise(t * 0.5, 3) * 1.5
  return (
    <g>
      <path
        d={`M-62,-716 Q-70,-772 -56,-806 Q-44,-822 -26,-826 L-4,-828 L${8 + sw},-${852 + sw} L16,-830 L${30 + sw},-842 L30,-822 Q54,-812 64,-782 L${82 + sw},-786 L66,-760 Q66,-736 60,-716
           L50,-738 L42,-753 L34,-736 L24,-754 L14,-737 L4,-755 L-6,-737 L-16,-754 L-26,-736 L-36,-753 L-46,-737 L-54,-750 Z`}
        fill={LOOK.hairColor}
        stroke={OUT}
        strokeWidth={4.5}
        strokeLinejoin="round"
      />
      <path d="M-34,-806 Q0,-822 34,-808" stroke="#4A4652" strokeWidth={4} fill="none" strokeLinecap="round" />
    </g>
  )
}

function Shoe({ x, flip }) {
  return (
    <g transform={`translate(${x},0) scale(${flip ? -1 : 1},1)`}>
      <path d="M-44,-14 Q-46,-46 -12,-48 L14,-48 Q44,-44 46,-14 Z" fill="#1E1B22" stroke={OUT} strokeWidth={4.5} strokeLinejoin="round" />
      <rect x={-46} y={-18} width={92} height={18} rx={9} fill="#F5F5F7" stroke={OUT} strokeWidth={4} />
      <path d="M-22,-40 L4,-30 M-12,-44 L14,-34" stroke="#F5F5F7" strokeWidth={3.5} strokeLinecap="round" />
    </g>
  )
}

// Gantungan kelinci putih di sabuk: jimat dari pacarnya.
function Charm({ swing, glow, t }) {
  const pulse = glow > 0 ? 0.85 + Math.sin(t * 6) * 0.15 : 0
  return (
    <g>
      <path d="M33,-318 L46,-318 L46,-252 L33,-252 Z" fill="#16131A" stroke={OUT} strokeWidth={2.5} />
      <g transform={`translate(40,-250) rotate(${swing})`}>
        {glow > 0 && <circle cx={0} cy={40} r={(36 + glow * 64) * pulse} fill="#FFF6C8" opacity={0.35 * glow} />}
        {glow > 0 && <circle cx={0} cy={40} r={(22 + glow * 28) * pulse} fill="#FFFBE6" opacity={0.55 * glow} />}
        <circle cx={0} cy={4} r={5.5} fill="none" stroke="#B9BCC8" strokeWidth={3} />
        <ellipse cx={-7} cy={22} rx={5} ry={12} fill="#fff" stroke={OUT} strokeWidth={2.5} />
        <ellipse cx={7} cy={22} rx={5} ry={12} fill="#fff" stroke={OUT} strokeWidth={2.5} />
        <ellipse cx={-7} cy={23} rx={2.2} ry={7.5} fill="#F2A3B6" />
        <ellipse cx={7} cy={23} rx={2.2} ry={7.5} fill="#F2A3B6" />
        <circle cx={0} cy={42} r={15} fill="#fff" stroke={OUT} strokeWidth={3} />
        <circle cx={-5} cy={40} r={2} fill={OUT} />
        <circle cx={5} cy={40} r={2} fill={OUT} />
        <ellipse cx={0} cy={45} rx={2.6} ry={1.8} fill="#F2A3B6" />
      </g>
    </g>
  )
}

// Mangkuk yang dibawa Oncil. `portion` 0..1 = seberapa penuh isinya (dipakai saat negosiasi porsi).
function Bowl({ portion, t }) {
  const p = Math.max(0, Math.min(1, portion))
  const rx = 18 + 44 * Math.sqrt(p)
  const ry = 8 + 30 * p
  return (
    <g>
      {p > 0.05 &&
        [0, 1, 2].map((i) => (
          <path
            key={i}
            d={`M${-20 + i * 20},${-492 - ry} q${noise(t * 2 + i) * 8},-18 0,-36 q${-noise(t * 2 + i + 5) * 8},-18 0,-36`}
            stroke="#fff"
            strokeWidth={5}
            fill="none"
            opacity={0.55}
            strokeLinecap="round"
          />
        ))}
      {p > 0.01 && (
        <g>
          <ellipse cx={0} cy={-480} rx={rx} ry={ry} fill="#F6E2B3" stroke={OUT} strokeWidth={4} />
          {/* mi/nasi: garis-garis lengkung + taburan daun bawang */}
          <path d={`M${-rx * 0.6},${-482} q${rx * 0.3},${-ry * 0.6} ${rx * 0.6},0 q${rx * 0.3},${-ry * 0.6} ${rx * 0.6},0`} stroke="#D9B26A" strokeWidth={3.5} fill="none" strokeLinecap="round" />
          {p > 0.3 && <circle cx={-rx * 0.35} cy={-480 - ry * 0.4} r={5} fill="#7FB069" />}
          {p > 0.3 && <circle cx={rx * 0.3} cy={-480 - ry * 0.55} r={4} fill="#7FB069" />}
          {p > 0.55 && <ellipse cx={rx * 0.05} cy={-480 - ry * 0.7} rx={11} ry={7} fill="#fff" stroke={OUT} strokeWidth={2.5} />}
          {p > 0.55 && <circle cx={rx * 0.05} cy={-481 - ry * 0.7} r={4.5} fill="#F2B33D" />}
        </g>
      )}
      <path d="M-66,-478 Q0,-404 66,-478 Z" fill="#F4F1EA" stroke={OUT} strokeWidth={4.5} strokeLinejoin="round" />
      <path d="M-50,-462 Q0,-430 50,-462" stroke="#B9A2E4" strokeWidth={6} fill="none" strokeLinecap="round" />
    </g>
  )
}

/**
 * Oncil.
 * expr: happy | laugh | neutral | worried | sad | tearful | shock | awe | determined | pout | sleepy
 * pose: idle | walk | bowl | wave | hug | shrug | armsUp | phone | point | plead | sit
 */
export default function Oncil({ expr = 'neutral', pose = 'idle', walk = false, portion = null, glow = 0, charm = true, gaze = [0, 0], kneel = false, phoneLit = false }) {
  const reduced = useReducedMotion()
  const t = useClock(reduced)
  const clipId = useId().replace(/:/g, '')
  const controls = useAnimationControls()

  // ekspresi berubah = badan "nge-pop" sedikit, biar terasa reaksinya
  useEffect(() => {
    if (reduced) return
    controls.start({
      scaleY: [1, 0.95, 1.035, 1],
      scaleX: [1, 1.03, 0.985, 1],
      transition: { duration: 0.42, times: [0, 0.3, 0.65, 1], ease: 'easeOut' },
    })
  }, [expr, controls, reduced])

  const blinkPhase = (t * 0.31) % 1
  const blink = blinkPhase < 0.035 ? Math.sin((blinkPhase / 0.035) * Math.PI) : 0
  const walking = pose === 'walk' || walk
  const wc = t * 2 * Math.PI * 1.5
  const bob = walking ? -Math.abs(Math.sin(wc)) * 10 : Math.sin(t * 2.1) * 2.5
  const legA = walking ? Math.sin(wc) * 15 : 0
  const swing = Math.sin(t * (walking ? 9.4 : 2.3)) * (walking ? 16 : 6) + noise(t, 7) * 3
  const armSwing = walking ? Math.sin(wc) * 12 : Math.sin(t * 2.1) * 0.8
  const seated = pose === 'sit'
  const arms = ARMS[pose] ?? (seated ? ARMS.hug : {})
  const gz = pose === 'phone' ? [0.4, 0.9] : gaze
  const upDy = seated ? 170 : 0
  const waveA = pose === 'wave' ? Math.sin(t * 9) * 10 : 0
  const holdBowl = pose === 'bowl' && portion !== null

  const legs = seated ? (
    <g>
      <rect x={-66} y={-150} width={62} height={108} rx={10} fill={LOOK.pants} stroke={OUT} strokeWidth={4.5} />
      <rect x={4} y={-150} width={62} height={108} rx={10} fill={LOOK.pants} stroke={OUT} strokeWidth={4.5} />
      <rect x={40} y={-150} width={22} height={108} fill={LOOK.pantsDark} />
      <ellipse cx={-35} cy={-160} rx={44} ry={34} fill={LOOK.pants} stroke={OUT} strokeWidth={4.5} />
      <ellipse cx={35} cy={-160} rx={44} ry={34} fill={LOOK.pantsDark} stroke={OUT} strokeWidth={4.5} />
      <Shoe x={-40} />
      <Shoe x={40} flip />
    </g>
  ) : (
    <g>
      <g transform={`rotate(${legA} -33 -322)`}>
        <path d="M-64,-322 L-1,-322 L-6,-44 L-54,-44 Z" fill={LOOK.pants} stroke={OUT} strokeWidth={4.5} strokeLinejoin="round" />
        <path d="M-14,-316 L-18,-48" stroke={LOOK.pantsDark} strokeWidth={8} opacity={0.5} />
        <path d="M-50,-152 l7,-6 l7,4 l7,-5 l7,5 l7,-4 l6,5 q-6,10 -22,10 q-14,0 -19,-9 Z" fill={LOOK.skin} stroke={OUT} strokeWidth={3} strokeLinejoin="round" />
        <Shoe x={-42} />
      </g>
      <g transform={`rotate(${-legA} 33 -322)`}>
        <path d="M1,-322 L66,-322 L56,-44 L8,-44 Z" fill={LOOK.pants} stroke={OUT} strokeWidth={4.5} strokeLinejoin="round" />
        <path d="M40,-320 L64,-320 L55,-46 L36,-46 Z" fill={LOOK.pantsDark} />
        <path d="M1,-322 L66,-322 L56,-44 L8,-44 Z" fill="none" stroke={OUT} strokeWidth={4.5} strokeLinejoin="round" />
        <Shoe x={46} flip />
      </g>
      <path d="M-6,-322 L0,-306 L6,-322" stroke={OUT} strokeWidth={3.5} fill="none" />
    </g>
  )

  const rArm = arms.r
  const lArm = arms.l
  const phoneAt = rArm ? rArm[1] : null

  const torso = (
    <g transform={`translate(0,${upDy})`}>
      {/* leher */}
      <path d="M-18,-652 L18,-652 L16,-600 L0,-586 L-16,-600 Z" fill={LOOK.skin} stroke={OUT} strokeWidth={4} strokeLinejoin="round" />
      <path d="M2,-652 L18,-652 L16,-600 L2,-588 Z" fill={LOOK.skinDark} />
      {/* badan hoodie */}
      <path d="M-84,-584 L86,-584 L94,-352 L-92,-352 Z" fill={LOOK.hoodie} />
      <path d="M44,-584 L86,-584 L94,-352 L48,-352 Z" fill={LOOK.hoodieDark} />
      <path d="M-84,-584 L86,-584 L94,-352 L-92,-352 Z" fill="none" stroke={OUT} strokeWidth={4.5} strokeLinejoin="round" />
      <path d="M-54,-424 L55,-424 L63,-362 L-62,-362 Z" fill={LOOK.pocket} stroke={OUT} strokeWidth={4} strokeLinejoin="round" />
      <rect x={-98} y={-352} width={196} height={28} rx={9} fill={LOOK.sleeve} stroke={OUT} strokeWidth={4.5} />
      <rect x={-64} y={-326} width={130} height={16} fill="#16131A" stroke={OUT} strokeWidth={3} />
      <rect x={-9} y={-326} width={18} height={14} fill="none" stroke="#ECECF2" strokeWidth={3.5} />
      {/* lengan kiri */}
      {lArm ? <BentArm s={SH_L} e={lArm[0]} h={lArm[1]} /> : <HangingArm side={-1} swing={-armSwing} />}
      {/* tudung hitam di belakang leher + tali putih */}
      <path d="M-86,-578 Q-90,-614 -64,-630 Q-44,-640 -26,-634 L0,-598 L26,-634 Q44,-640 64,-630 Q90,-614 86,-578 Q50,-582 22,-588 L0,-596 L-22,-588 Q-50,-582 -86,-578 Z" fill={LOOK.sleeve} stroke={OUT} strokeWidth={4.5} strokeLinejoin="round" />
      <path d="M-8,-612 L8,-612 L0,-600 Z" fill="#F4F4F6" />
      <path d="M-17,-588 L-17,-486 M16,-588 L16,-486" stroke="#F4F2F8" strokeWidth={5} strokeLinecap="round" />
      <rect x={-22} y={-490} width={10} height={14} rx={2.5} fill="#F4F2F8" stroke={OUT} strokeWidth={2.5} />
      <rect x={11} y={-490} width={10} height={14} rx={2.5} fill="#F4F2F8" stroke={OUT} strokeWidth={2.5} />
      {holdBowl && <Bowl portion={portion} t={t} />}
      <g transform={pose === 'wave' ? `rotate(${waveA} ${SH_R[0]} ${SH_R[1]})` : undefined}>
        {rArm ? <BentArm s={SH_R} e={rArm[0]} h={rArm[1]} fingers={pose === 'wave'} /> : <HangingArm side={1} swing={armSwing} />}
        {pose === 'phone' && phoneAt && (
          <g transform={`translate(${phoneAt[0]},${phoneAt[1] - 14}) rotate(-8)`}>
            <rect x={-28} y={-50} width={56} height={98} rx={8} fill="#1A1A2A" stroke={OUT} strokeWidth={4.5} />
            <rect x={-22} y={-43} width={44} height={84} rx={4} fill={phoneLit ? '#C9B6F2' : '#232338'} />
          </g>
        )}
      </g>
      {/* kepala */}
      <g transform={`rotate(${pose === 'phone' ? 4 : noise(t * 0.4, 2) * 1.6} 0 -640)`}>
        <circle cx={-58} cy={-704} r={12} fill={LOOK.skin} stroke={OUT} strokeWidth={4} />
        <path d="M-61,-710 q5,5 0,11" stroke={OUT} strokeWidth={2.5} fill="none" />
        <circle cx={58} cy={-704} r={12} fill={LOOK.skinDark} stroke={OUT} strokeWidth={4} />
        <path d="M-56,-760 L56,-760 Q58,-694 50,-668 Q38,-636 0,-632 Q-38,-636 -50,-668 Q-58,-694 -56,-760 Z" fill={LOOK.skin} stroke={OUT} strokeWidth={4.5} strokeLinejoin="round" />
        <path d="M30,-756 L56,-760 Q58,-694 50,-668 Q38,-636 6,-632 Q40,-660 42,-700 Q42,-730 30,-756 Z" fill={LOOK.skinDark} opacity={0.75} />
        <Face expr={expr} blink={blink} gaze={gz} t={t} />
        <Hair t={t} />
      </g>
      {charm && <Charm swing={swing} glow={glow} t={t} />}
    </g>
  )

  return (
    <motion.g animate={controls} style={{ transformBox: 'fill-box', transformOrigin: '50% 100%' }}>
      <ellipse cx={0} cy={3} rx={seated || kneel ? 150 : 122} ry={13} fill="#0E0618" opacity={0.35} />
      {kneel ? (
        <>
          <clipPath id={clipId}>
            <rect x={-400} y={-1300} width={800} height={1300} />
          </clipPath>
          <g clipPath={`url(#${clipId})`}>
            <g transform={`translate(0,${bob + 190})`}>
              <g transform="translate(0,-190)">
                <ellipse cx={-44} cy={-34} rx={74} ry={40} fill={LOOK.pants} stroke={OUT} strokeWidth={4.5} />
                <ellipse cx={44} cy={-34} rx={74} ry={40} fill={LOOK.pantsDark} stroke={OUT} strokeWidth={4.5} />
              </g>
              {torso}
            </g>
          </g>
        </>
      ) : (
        <g transform={`translate(0,${bob})`}>
          {legs}
          {torso}
        </g>
      )}
    </motion.g>
  )
}

