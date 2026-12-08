import { AnimatePresence, motion } from 'framer-motion'
import { OUT } from './stage'

export const HEART = 'M0 6 C -8 0 -10 -6 -5 -9 C -2 -11 0 -8 0 -6 C 0 -8 2 -11 5 -9 C 10 -6 8 0 0 6 Z'
const STAR = 'M0,-10 L3,-3 L10,0 L3,3 L0,10 L-3,3 L-10,0 L-3,-3Z'

// ------------------------------------------------------------ Mesin gacha makanan
const CAPS = [
  [-50, -200, '#F2A3B6'], [-8, -186, '#E3BE72'], [36, -204, '#8D62D8'], [62, -236, '#A9DDB4'],
  [-66, -244, '#B9A2E4'], [-22, -236, '#F3C98B'], [22, -252, '#F2A3B6'], [-40, -284, '#9FC3F0'],
  [6, -294, '#B9A2E4'], [48, -284, '#E3BE72'],
]

function Capsule({ c, r = 21 }) {
  return (
    <g>
      <circle r={r} fill="#FBF8FD" stroke={OUT} strokeWidth="3.5" />
      <path d={`M${-r},0 A${r},${r} 0 0 1 ${r},0 Z`} fill={c} stroke={OUT} strokeWidth="3.5" />
      <ellipse cx={-r * 0.35} cy={-r * 0.45} rx={r * 0.25} ry={r * 0.14} fill="#fff" opacity="0.8" />
    </g>
  )
}

export function Gacha({ spinning, dropKey }) {
  return (
    <g>
      <ellipse cx="0" cy="4" rx="110" ry="14" fill="#0E0618" opacity="0.35" />
      {/* kaki & badan */}
      <path d="M-96,0 L-84,-160 L84,-160 L96,0 Z" fill="#6A3EA8" stroke={OUT} strokeWidth="6" strokeLinejoin="round" />
      <path d="M-74,-14 L-66,-146 L66,-146 L74,-14 Z" fill="#8D62D8" />
      <rect x="-70" y="-142" width="140" height="36" rx="8" fill="#F5F0F7" stroke={OUT} strokeWidth="4" />
      <text x="0" y="-114" textAnchor="middle" fontFamily="Bangers, Impact, sans-serif" fontSize="25" letterSpacing="1.5" fill={OUT}>
        GACHA MAKAN
      </text>
      {/* lubang keluar */}
      <rect x="-34" y="-76" width="68" height="52" rx="12" fill="#1B0F2B" stroke={OUT} strokeWidth="4" />
      <path d="M-34,-56 H34" stroke="#45295F" strokeWidth="4" />
      {/* engkol */}
      <g transform="translate(58 -50)">
        <circle r="24" fill="#E3BE72" stroke={OUT} strokeWidth="4" />
        <motion.g animate={spinning ? { rotate: 720 } : { rotate: 0 }} transition={spinning ? { duration: 1.5, ease: 'easeInOut' } : { duration: 0 }}>
          <rect x="-5" y="-30" width="10" height="44" rx="5" fill="#C9A464" stroke={OUT} strokeWidth="3" />
          <circle cx="0" cy="-30" r="8" fill="#F2A3B6" stroke={OUT} strokeWidth="3" />
        </motion.g>
      </g>
      {/* leher & kubah kaca */}
      <rect x="-62" y="-176" width="124" height="20" rx="6" fill="#E3BE72" stroke={OUT} strokeWidth="4" />
      <circle cx="0" cy="-262" r="100" fill="#DDD0F4" opacity="0.28" />
      <motion.g
        animate={spinning ? { rotate: [0, -6, 7, -8, 6, -4, 0], y: [0, -4, 2, -5, 3, 0] } : { rotate: 0, y: 0 }}
        transition={{ duration: 1.5 }}
        style={{ transformBox: 'view-box', transformOrigin: '0px -230px' }}
      >
        {CAPS.map(([x, y, c], i) => (
          <g key={i} transform={`translate(${x} ${y}) rotate(${i * 37})`}>
            <Capsule c={c} />
          </g>
        ))}
      </motion.g>
      <circle cx="0" cy="-262" r="100" fill="none" stroke={OUT} strokeWidth="6" />
      <path d="M-62,-318 A80,80 0 0 1 -20,-346" stroke="#fff" strokeWidth="9" fill="none" opacity="0.7" strokeLinecap="round" />
      <rect x="-34" y="-376" width="68" height="22" rx="8" fill="#6A3EA8" stroke={OUT} strokeWidth="4" />

      {/* kapsul jatuh, memantul, menggelinding */}
      <AnimatePresence>
        {dropKey > 0 && (
          <motion.g
            key={dropKey}
            initial={{ x: 0, y: -50, opacity: 1, scale: 1 }}
            animate={{ x: [0, 14, 70, 120, 150], y: [-50, -6, -36, -6, -6], rotate: [0, 90, 240, 400, 470], scale: [1, 1, 1, 1, 1.3] }}
            exit={{ scale: 0, opacity: 0, transition: { duration: 0.2 } }}
            transition={{ duration: 1, times: [0, 0.25, 0.5, 0.75, 1], ease: 'easeOut' }}
          >
            <Capsule c="#F2A3B6" r={19} />
          </motion.g>
        )}
      </AnimatePresence>
    </g>
  )
}

// ------------------------------------------------------------ Tulisan efek suara ala komik
export function SfxText({ text, x, y, rot = -6, size = 64, fill = '#FFE27A' }) {
  return (
    <motion.g
      initial={{ scale: 0.2, opacity: 0, rotate: rot - 14 }}
      animate={{ scale: [0.2, 1.25, 1], opacity: 1, rotate: rot }}
      exit={{ scale: 1.4, opacity: 0, transition: { duration: 0.3 } }}
      transition={{ duration: 0.38, ease: 'easeOut' }}
      style={{ x, y }}
    >
      <text
        textAnchor="middle"
        fontFamily="Bangers, Impact, sans-serif"
        fontSize={size}
        letterSpacing="2"
        fill={fill}
        stroke={OUT}
        strokeWidth={size * 0.16}
        strokeLinejoin="round"
        className="text-outline"
      >
        {text}
      </text>
    </motion.g>
  )
}

// ------------------------------------------------------------ Semburan hati / bintang
const BURST_DIRS = [-80, -50, -25, 0, 25, 50, 80, -65, 65, -10]
export function Burst({ x, y, kind = 'heart', n = 7, spread = 1 }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      {BURST_DIRS.slice(0, n).map((deg, i) => {
        const rad = ((deg - 90) * Math.PI) / 180
        const dist = (90 + (i % 3) * 40) * spread
        const color = kind === 'heart' ? ['#F2A3B6', '#E46A8C', '#B9A2E4'][i % 3] : ['#FFE27A', '#FFF6C8', '#B9A2E4'][i % 3]
        return (
          <motion.path
            key={i}
            d={kind === 'heart' ? HEART : STAR}
            fill={color}
            stroke={OUT}
            strokeWidth="1.6"
            initial={{ x: 0, y: 0, scale: 0.2, opacity: 0 }}
            animate={{ x: Math.cos(rad) * dist, y: Math.sin(rad) * dist - 30, scale: [0.2, 2.6 - (i % 3) * 0.4, 1.6], opacity: [0, 1, 0] }}
            transition={{ duration: 1.3 + (i % 3) * 0.15, ease: 'easeOut', delay: (i % 4) * 0.04 }}
          />
        )
      })}
    </g>
  )
}
