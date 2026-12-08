import { motion, useReducedMotion } from 'framer-motion'
import { OUT } from './stage'

// Kelinci jimat di sabuk Oncil, versi "hidup". Wujudnya sama dengan gantungan:
// putih, telinga dalam pink, mata titik, ada ring gantungan kecil di kepala.
// Titik (0,0) = tengah bawah kaki. Tinggi ± 190 satuan (termasuk telinga).

const PINK = '#F2A3B6'
const fb = (origin) => ({ transformBox: 'fill-box', transformOrigin: origin })

function Eyes({ expr }) {
  if (expr === 'laugh' || expr === 'love') {
    return (
      <g stroke={OUT} strokeWidth={4.5} fill="none" strokeLinecap="round">
        <path d="M-24,-98 Q-16,-108 -8,-98" />
        <path d="M8,-98 Q16,-108 24,-98" />
      </g>
    )
  }
  if (expr === 'pout') {
    return (
      <g stroke={OUT} strokeWidth={4.5} fill="none" strokeLinecap="round">
        <path d="M-24,-104 L-9,-100" />
        <path d="M24,-104 L9,-100" />
      </g>
    )
  }
  const big = expr === 'shock' || expr === 'sparkle' || expr === 'teary'
  const r = big ? 7.5 : 5.6
  return (
    <motion.g
      style={fb('50% 50%')}
      animate={{ scaleY: [1, 1, 0.1, 1, 1] }}
      transition={{ duration: 3.8, times: [0, 0.9, 0.93, 0.96, 1], repeat: Infinity, delay: 0.7 }}
    >
      <ellipse cx={-16} cy={-100} rx={r} ry={r * 1.15} fill={OUT} />
      <ellipse cx={16} cy={-100} rx={r} ry={r * 1.15} fill={OUT} />
      <circle cx={-14} cy={-103} r={big ? 2.8 : 2} fill="#fff" />
      <circle cx={18} cy={-103} r={big ? 2.8 : 2} fill="#fff" />
      {big && <circle cx={-18} cy={-97} r={1.4} fill="#fff" />}
      {big && <circle cx={14} cy={-97} r={1.4} fill="#fff" />}
      {expr === 'teary' && (
        <>
          <path d="M-26,-94 Q-16,-88 -6,-94" stroke="#9FD3F5" strokeWidth={3.5} fill="none" strokeLinecap="round" />
          <path d="M6,-94 Q16,-88 26,-94" stroke="#9FD3F5" strokeWidth={3.5} fill="none" strokeLinecap="round" />
        </>
      )}
    </motion.g>
  )
}

function Mouth({ expr }) {
  if (expr === 'shock') return <ellipse cx={0} cy={-80} rx={5} ry={6.5} fill="#9B2C2C" stroke={OUT} strokeWidth={3} />
  if (expr === 'pout') return <path d="M-5,-80 q5,-4 10,0" stroke={OUT} strokeWidth={3.5} fill="none" strokeLinecap="round" />
  if (expr === 'laugh' || expr === 'love' || expr === 'sparkle')
    return <path d="M-8,-84 Q-4,-74 0,-82 Q4,-74 8,-84 Z" fill="#9B2C2C" stroke={OUT} strokeWidth={3} strokeLinejoin="round" />
  if (expr === 'teary' || expr === 'worried') return <path d="M-6,-79 Q0,-84 6,-79" stroke={OUT} strokeWidth={3.5} fill="none" strokeLinecap="round" />
  return <path d="M-7,-83 Q-3.5,-78 0,-83 Q3.5,-78 7,-83" stroke={OUT} strokeWidth={3.2} fill="none" strokeLinecap="round" />
}

// Lengan kecil. Sudut 0 = menggantung ke bawah.
function Arm({ side, angle, reach = 1 }) {
  return (
    <g
      style={{
        transform: `rotate(${-side * angle}deg)`,
        transformOrigin: `${side * 30}px -60px`,
        transition: 'transform 0.45s cubic-bezier(0.34, 1.56, 0.64, 1)',
      }}
    >
      <ellipse cx={side * 34} cy={-40 - (reach - 1) * 10} rx={9.5} ry={17 * reach} fill="#fff" stroke={OUT} strokeWidth={4} />
    </g>
  )
}

/**
 * pose: idle | cheer | hug | sign | sit | crank | point
 * expr: happy | laugh | love | sparkle | shock | worried | teary | pout
 */
export default function Bunny({ pose = 'idle', expr = 'happy', sign = null }) {
  const reduced = useReducedMotion()
  const cheering = pose === 'cheer'
  const sitting = pose === 'sit'

  const arms = {
    idle: [12, 12],
    cheer: [150, 150],
    hug: [100, 100],
    sign: [140, 140],
    sit: [30, 30],
    crank: [12, 95],
    point: [12, 120],
  }[pose] ?? [12, 12]

  const signW = sign ? Math.max(96, sign.length * 12.5 + 30) : 0

  return (
    <motion.g
      animate={
        reduced
          ? undefined
          : cheering
            ? { y: [0, -34, 0, -14, 0] }
            : { y: 0 }
      }
      transition={cheering ? { duration: 0.8, repeat: Infinity, ease: 'easeOut', times: [0, 0.35, 0.6, 0.8, 1] } : { duration: 0.3 }}
    >
      <ellipse cx={0} cy={2} rx={46} ry={8} fill="#0E0618" opacity={0.3} />
      {/* napas */}
      <motion.g
        style={fb('50% 100%')}
        animate={reduced ? undefined : { scaleY: [1, 1.03, 1], scaleX: [1, 0.985, 1] }}
        transition={{ duration: 2.4, repeat: Infinity, ease: 'easeInOut' }}
      >
        {/* papan tulisan di belakang badan */}
        {sign && (
          <g>
            <path d="M-3,-150 L-3,-246 M3,-150 L3,-246" stroke="#8A6A3A" strokeWidth={6} strokeLinecap="round" />
            <motion.g
              key={sign}
              initial={{ rotate: -14, scale: 0.6, opacity: 0 }}
              animate={{ rotate: [-3, 3, -3], scale: 1, opacity: 1 }}
              transition={{ rotate: { duration: 2.2, repeat: Infinity, ease: 'easeInOut' }, scale: { type: 'spring', stiffness: 300, damping: 12 }, opacity: { duration: 0.15 } }}
              style={{ ...fb('50% 100%') }}
            >
              <rect x={-signW / 2} y={-300} width={signW} height={62} rx={8} fill="#F7EBCF" stroke={OUT} strokeWidth={4.5} />
              <rect x={-signW / 2 + 6} y={-294} width={signW - 12} height={50} rx={5} fill="none" stroke="#E0C98F" strokeWidth={2} strokeDasharray="6 5" />
              <text x={0} y={-259} textAnchor="middle" fontFamily='"Nanum Pen Script", cursive' fontSize={34} fill={OUT}>
                {sign}
              </text>
            </motion.g>
          </g>
        )}

        {/* telinga */}
        <motion.g
          style={fb('50% 100%')}
          animate={reduced ? undefined : { rotate: cheering ? [-8, 8, -8] : [-3, 3, -3] }}
          transition={{ duration: cheering ? 0.6 : 3, repeat: Infinity, ease: 'easeInOut' }}
        >
          <g transform={`rotate(${expr === 'teary' || expr === 'pout' ? -32 : -10} -18 -132)`}>
            <ellipse cx={-18} cy={-168} rx={14} ry={38} fill="#fff" stroke={OUT} strokeWidth={4.5} />
            <ellipse cx={-18} cy={-166} rx={6} ry={25} fill={PINK} />
          </g>
          <g transform={`rotate(${expr === 'teary' || expr === 'pout' ? 32 : 10} 18 -132)`}>
            <ellipse cx={18} cy={-168} rx={14} ry={38} fill="#fff" stroke={OUT} strokeWidth={4.5} />
            <ellipse cx={18} cy={-166} rx={6} ry={25} fill={PINK} />
          </g>
          {/* ring gantungan */}
          <circle cx={0} cy={-146} r={8} fill="none" stroke="#B9BCC8" strokeWidth={4} />
        </motion.g>

        {/* badan */}
        {sitting ? (
          <g>
            <ellipse cx={0} cy={-34} rx={44} ry={34} fill="#fff" stroke={OUT} strokeWidth={4.5} />
            <ellipse cx={-26} cy={-8} rx={16} ry={9} fill="#fff" stroke={OUT} strokeWidth={4} />
            <ellipse cx={26} cy={-8} rx={16} ry={9} fill="#fff" stroke={OUT} strokeWidth={4} />
          </g>
        ) : (
          <g>
            <ellipse cx={-17} cy={-7} rx={15} ry={9} fill="#fff" stroke={OUT} strokeWidth={4} />
            <ellipse cx={17} cy={-7} rx={15} ry={9} fill="#fff" stroke={OUT} strokeWidth={4} />
            <ellipse cx={0} cy={-42} rx={38} ry={38} fill="#fff" stroke={OUT} strokeWidth={4.5} />
            <ellipse cx={0} cy={-34} rx={20} ry={18} fill="#FBF3F7" />
          </g>
        )}

        {/* lengan */}
        <Arm side={-1} angle={arms[0]} />
        <Arm side={1} angle={arms[1]} />

        {/* kepala */}
        <circle cx={0} cy={-96} r={42} fill="#fff" stroke={OUT} strokeWidth={4.5} />
        <ellipse cx={-28} cy={-84} rx={9} ry={5.5} fill={PINK} opacity={expr === 'pout' ? 0.95 : 0.7} />
        <ellipse cx={28} cy={-84} rx={9} ry={5.5} fill={PINK} opacity={expr === 'pout' ? 0.95 : 0.7} />
        <Eyes expr={expr} />
        <ellipse cx={0} cy={-88} rx={4.6} ry={3.2} fill={PINK} stroke={OUT} strokeWidth={1.5} />
        <Mouth expr={expr} />
        {expr === 'love' && (
          <g fill="#E46A8C">
            <path transform="translate(-36 -128) scale(0.8)" d="M0 6 C -8 0 -10 -6 -5 -9 C -2 -11 0 -8 0 -6 C 0 -8 2 -11 5 -9 C 10 -6 8 0 0 6 Z" />
            <path transform="translate(38 -132) scale(0.6)" d="M0 6 C -8 0 -10 -6 -5 -9 C -2 -11 0 -8 0 -6 C 0 -8 2 -11 5 -9 C 10 -6 8 0 0 6 Z" />
          </g>
        )}
        {expr === 'sparkle' && (
          <g fill="#FFE27A" stroke={OUT} strokeWidth={2}>
            <path transform="translate(-50 -130)" d="M0,-10 L3,-3 L10,0 L3,3 L0,10 L-3,3 L-10,0 L-3,-3Z" />
            <path transform="translate(52 -118) scale(0.7)" d="M0,-10 L3,-3 L10,0 L3,3 L0,10 L-3,3 L-10,0 L-3,-3Z" />
          </g>
        )}
      </motion.g>
    </motion.g>
  )
}
