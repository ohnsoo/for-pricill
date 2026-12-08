import { memo } from 'react'
import { OUT, VB, WIN, WIN_PATH } from './stage'

const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v))
const fade = { transition: 'opacity 2.6s ease, fill 2.6s ease' }

// Bintang dan rumah-rumah ditentukan sekali (bukan acak tiap render)
const STARS = Array.from({ length: 34 }, (_, i) => {
  const a = Math.sin(i * 12.9898) * 43758.5453
  const b = Math.sin(i * 78.233) * 12345.6789
  return { x: 690 + (a - Math.floor(a)) * 420, y: 130 + (b - Math.floor(b)) * 300, r: 1.2 + ((i * 7) % 5) * 0.45, d: 2 + (i % 5) * 0.7, delay: (i % 7) * 0.4 }
})
const HOUSES = [
  [650, 560, 70, 60], [712, 540, 54, 80], [760, 566, 80, 54], [835, 530, 46, 90], [875, 556, 90, 64],
  [958, 538, 60, 82], [1012, 560, 74, 60], [1080, 546, 64, 74], [1140, 566, 70, 54],
]

// ------------------------------------------------------------ LANGIT (di belakang hujan)
export const Sky = memo(function Sky({ weather, day, flash }) {
  const w = weather
  const clearA = clamp(1 - w / 2.2)
  const cloudyA = clamp(w / 2.4)
  const stormA = clamp((w - 2.6) / 1.4)
  const cloudFill = w > 3 ? '#3A3350' : w > 1.6 ? (day ? '#A79DBF' : '#4A4262') : day ? '#F5F0F7' : '#6E5E96'
  const cloudA = clamp(0.25 + w / 3.2)
  return (
    <svg viewBox={`0 0 ${VB.w} ${VB.h}`} preserveAspectRatio="xMidYMax slice" className="absolute inset-0 h-full w-full overflow-visible" aria-hidden="true">
      <defs>
        <linearGradient id="skyClearN" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#24164F" />
          <stop offset="0.6" stopColor="#4B3489" />
          <stop offset="1" stopColor="#8E6CC2" />
        </linearGradient>
        <linearGradient id="skyClearD" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#9C86E0" />
          <stop offset="0.65" stopColor="#CDB8F0" />
          <stop offset="1" stopColor="#F6D8B8" />
        </linearGradient>
        <linearGradient id="skyCloudy" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={day ? '#77709A' : '#2E2945'} />
          <stop offset="1" stopColor={day ? '#A9A2C2' : '#4C4566'} />
        </linearGradient>
        <linearGradient id="skyStorm" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#14101F" />
          <stop offset="1" stopColor="#2B2440" />
        </linearGradient>
        <radialGradient id="moonGlow">
          <stop offset="0" stopColor="#FFF3D1" stopOpacity="0.55" />
          <stop offset="1" stopColor="#FFF3D1" stopOpacity="0" />
        </radialGradient>
      </defs>
      <rect x="600" y="60" width="620" height="620" fill={`url(#${day ? 'skyClearD' : 'skyClearN'})`} />
      <rect x="600" y="60" width="620" height="620" fill="url(#skyCloudy)" opacity={cloudyA} style={fade} />
      <rect x="600" y="60" width="620" height="620" fill="url(#skyStorm)" opacity={stormA} style={fade} />

      {/* bintang (malam) */}
      {!day && (
        <g opacity={clearA} style={fade}>
          {STARS.map((s, i) => (
            <circle key={i} cx={s.x} cy={s.y} r={s.r} fill="#FFF6DA" className="anim-twinkle" style={{ '--d': `${s.d}s`, '--delay': `${s.delay}s` }} />
          ))}
          <g className="anim-shoot">
            <path d="M1080,150 l-46,26" stroke="#FFF6DA" strokeWidth="2.5" strokeLinecap="round" opacity="0.9" />
          </g>
        </g>
      )}

      {/* bulan tersenyum / matahari */}
      <g opacity={0.15 + clearA * 0.85} style={fade}>
        {day ? (
          <g transform="translate(1010 250)">
            <circle r="120" fill="url(#moonGlow)" />
            <circle r="50" fill="#FFD98A" stroke={OUT} strokeWidth="4" />
            <path d="M-16,4 q4,-6 8,0 M8,4 q4,-6 8,0" stroke={OUT} strokeWidth="3.5" fill="none" strokeLinecap="round" />
            <path d="M-10,16 q10,9 20,0" stroke={OUT} strokeWidth="3.5" fill="none" strokeLinecap="round" />
            <ellipse cx="-24" cy="14" rx="7" ry="4" fill="#F5A97F" opacity="0.8" />
            <ellipse cx="24" cy="14" rx="7" ry="4" fill="#F5A97F" opacity="0.8" />
          </g>
        ) : (
          <g transform="translate(1010 250)">
            <circle r="130" fill="url(#moonGlow)" />
            <circle r="48" fill="#FFF1C9" stroke={OUT} strokeWidth="4" />
            <circle cx="16" cy="-14" r="8" fill="#F3E0A9" />
            <circle cx="-18" cy="20" r="5" fill="#F3E0A9" />
            <path d={clearA > 0.6 ? 'M-16,2 q4,-6 8,0 M8,2 q4,-6 8,0' : 'M-16,2 l8,0 M8,2 l8,0'} stroke={OUT} strokeWidth="3.5" fill="none" strokeLinecap="round" />
            <path d={clearA > 0.6 ? 'M-8,14 q8,8 16,0' : 'M-6,16 l12,0'} stroke={OUT} strokeWidth="3.5" fill="none" strokeLinecap="round" />
          </g>
        )}
      </g>

      {/* pelangi saat siang & cerah */}
      {day && (
        <g opacity={clamp(1 - w / 0.6) * 0.75} style={fade} fill="none" strokeWidth="13">
          {['#E79AB6', '#F3C98B', '#F4E59A', '#A9DDB4', '#9FC3F0', '#B9A2E4'].map((c, i) => (
            <path key={c} d={`M${700 + i * 13},600 A${200 - i * 13},${200 - i * 13} 0 0 1 ${1100 - i * 13},600`} stroke={c} />
          ))}
        </g>
      )}

      {/* kota kecil di kejauhan */}
      <g>
        {HOUSES.map(([x, y, wd, ht], i) => (
          <g key={i}>
            <rect x={x} y={y} width={wd} height={ht + 40} fill={day ? '#7E66AE' : '#24153A'} />
            <path d={`M${x - 6},${y} L${x + wd / 2},${y - 24} L${x + wd + 6},${y} Z`} fill={day ? '#6A529A' : '#1C102E'} />
            {!day && (
              <rect x={x + wd / 2 - 7} y={y + 16} width={14} height={14} rx={2} fill="#F3D38A" className="anim-twinkle" style={{ '--d': `${4 + (i % 3)}s`, '--delay': `${i * 0.6}s` }} />
            )}
          </g>
        ))}
      </g>

      {/* awan berarak */}
      <g opacity={cloudA} style={fade}>
        {[
          [760, 200, 1.1, 46],
          [960, 170, 1.4, 58],
          [880, 300, 0.9, 38],
          [1060, 330, 1.2, 52],
          [720, 400, 0.8, 34],
        ].map(([x, y, s, d], i) => (
          <g key={i} className="anim-drift" style={{ '--d': `${d}s` }}>
            <g transform={`translate(${x} ${y}) scale(${s})`}>
              <path
                d="M-70,20 Q-80,-10 -48,-14 Q-40,-44 -6,-38 Q14,-60 42,-36 Q76,-40 74,-8 Q96,2 80,22 Z"
                fill={cloudFill}
                style={fade}
                opacity={0.92}
              />
            </g>
          </g>
        ))}
      </g>

      {/* kilat */}
      {flash > 0 && <rect key={flash} x="600" y="60" width="620" height="620" fill="#EDE6FF" className="flash" opacity="0" />}
    </svg>
  )
})

// ------------------------------------------------------------ KAMAR (di depan hujan)
const BULBS = Array.from({ length: 15 }, (_, i) => {
  const x = 610 + i * 42
  const u = (x - 600) / 600
  const y = 104 + Math.sin(u * Math.PI) * 52
  return { x, y, c: ['#E3BE72', '#B9A2E4', '#F2A3B6'][i % 3], d: 1.8 + (i % 4) * 0.6, delay: (i % 5) * 0.35 }
})

export const Room = memo(function Room({ doorOpen, warmth }) {
  return (
    <g>
      <defs>
        <pattern id="wallpaper" width="56" height="56" patternUnits="userSpaceOnUse">
          <path d="M28,10 l4,8 -4,8 -4,-8 Z" fill="#B9A2E4" opacity="0.07" />
          <circle cx="0" cy="0" r="2.2" fill="#B9A2E4" opacity="0.08" />
          <circle cx="56" cy="56" r="2.2" fill="#B9A2E4" opacity="0.08" />
        </pattern>
        <radialGradient id="lampGlow" cx="0.5" cy="0.5" r="0.5">
          <stop offset="0" stopColor="#F7D58E" stopOpacity="0.55" />
          <stop offset="1" stopColor="#F7D58E" stopOpacity="0" />
        </radialGradient>
        <linearGradient id="hall" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#F9DFA4" />
          <stop offset="1" stopColor="#E6A867" />
        </linearGradient>
        <linearGradient id="floorG" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#2A1840" />
          <stop offset="1" stopColor="#180C25" />
        </linearGradient>
        <linearGradient id="curtain" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#7A5DB4" />
          <stop offset="0.5" stopColor="#9E84D4" />
          <stop offset="1" stopColor="#7A5DB4" />
        </linearGradient>
      </defs>

      {/* dinding dengan lubang jendela */}
      <path d={`M0,0 H1600 V840 H0 Z ${WIN_PATH}`} fillRule="evenodd" fill="#2E1A47" />
      <path d={`M0,0 H1600 V840 H0 Z ${WIN_PATH}`} fillRule="evenodd" fill="url(#wallpaper)" />
      {/* cahaya lampu di dinding */}
      <ellipse cx="1360" cy="460" rx="430" ry="380" fill="url(#lampGlow)" opacity={0.35 + warmth * 0.65} style={fade} />

      {/* kusen jendela */}
      <path d={WIN_PATH} fill="none" stroke="#DCCDF0" strokeWidth="24" strokeLinejoin="round" />
      <path d={WIN_PATH} fill="none" stroke={OUT} strokeWidth="5" />
      <path d={`M900,${WIN.top + 4} V${WIN.bottom}`} stroke="#DCCDF0" strokeWidth="13" />
      <path d={`M${WIN.x0},380 H${WIN.x1}`} stroke="#DCCDF0" strokeWidth="13" />
      <path d={`M${WIN.x0 + 40},${WIN.bottom - 30} L${WIN.x0 + 150},${WIN.spring - 90}`} stroke="#fff" strokeWidth="16" opacity="0.06" strokeLinecap="round" />
      {/* ambang jendela + isinya */}
      <rect x="660" y="596" width="480" height="30" rx="6" fill="#DCCDF0" stroke={OUT} strokeWidth="4" />
      <rect x="668" y="626" width="464" height="10" fill="#1B0F2B" opacity="0.35" />
      <g transform="translate(735 596)">
        <path d="M-26,0 L-20,-44 L20,-44 L26,0 Z" fill="#B9A2E4" stroke={OUT} strokeWidth="4" strokeLinejoin="round" />
        <path d="M0,-44 C-30,-70 -40,-96 -22,-110 C-12,-90 -4,-72 0,-44 Z" fill="#6FB38A" stroke={OUT} strokeWidth="3.5" />
        <path d="M0,-44 C26,-66 44,-80 40,-104 C20,-96 6,-76 0,-44 Z" fill="#82C79C" stroke={OUT} strokeWidth="3.5" />
        <path d="M0,-44 C2,-80 -2,-110 8,-128 C18,-104 12,-72 0,-44 Z" fill="#5EA67B" stroke={OUT} strokeWidth="3.5" />
      </g>
      <g transform="translate(1060 596)">
        <rect x="-18" y="-40" width="36" height="40" rx="6" fill="#F3DFAE" opacity="0.9" stroke={OUT} strokeWidth="3.5" />
        <path d="M0,-40 v-12" stroke={OUT} strokeWidth="3" />
        <ellipse cx="0" cy="-60" rx="6" ry="10" fill="#FFD27A" className="anim-bulb" style={{ '--d': '0.9s' }} />
        <circle cx="0" cy="-52" r="34" fill="#FFD27A" opacity={0.12 + warmth * 0.15} />
      </g>

      {/* tirai + rel */}
      <path d="M570,92 H1230" stroke="#C9A464" strokeWidth="9" strokeLinecap="round" />
      <circle cx="566" cy="92" r="11" fill="#E3BE72" stroke={OUT} strokeWidth="3" />
      <circle cx="1234" cy="92" r="11" fill="#E3BE72" stroke={OUT} strokeWidth="3" />
      <g className="anim-sway">
        <path d="M590,96 C640,96 690,98 700,100 C690,250 650,380 672,470 C690,560 700,700 690,780 C660,786 610,786 586,780 C600,640 580,420 590,96 Z" fill="url(#curtain)" stroke={OUT} strokeWidth="4" />
        <path d="M620,110 C628,300 612,470 626,770 M652,110 C660,260 640,440 660,776" stroke="#6A4CA4" strokeWidth="4" fill="none" opacity="0.6" />
      </g>
      <g className="anim-sway" style={{ animationDelay: '-3s' }}>
        <path d="M1210,96 C1160,96 1110,98 1100,100 C1110,250 1150,380 1128,470 C1110,560 1100,700 1110,780 C1140,786 1190,786 1214,780 C1200,640 1220,420 1210,96 Z" fill="url(#curtain)" stroke={OUT} strokeWidth="4" />
        <path d="M1180,110 C1172,300 1188,470 1174,770 M1148,110 C1140,260 1160,440 1140,776" stroke="#6A4CA4" strokeWidth="4" fill="none" opacity="0.6" />
      </g>
      <path d="M660,470 q20,-14 40,0 q-20,14 -40,0 Z M1100,470 q20,-14 40,0 q-20,14 -40,0 Z" fill="#E3BE72" stroke={OUT} strokeWidth="3" />

      {/* lampu tumbler */}
      <path d={`M600,100 ${BULBS.map((b) => `L${b.x},${b.y}`).join(' ')} L1200,100`} stroke="#3A2550" strokeWidth="3" fill="none" />
      {BULBS.map((b, i) => (
        <g key={i}>
          <circle cx={b.x} cy={b.y + 9} r="16" fill={b.c} opacity="0.18" className="anim-bulb" style={{ '--d': `${b.d}s`, '--delay': `${b.delay}s` }} />
          <ellipse cx={b.x} cy={b.y + 9} rx="6" ry="8.5" fill={b.c} stroke={OUT} strokeWidth="2.5" className="anim-bulb" style={{ '--d': `${b.d}s`, '--delay': `${b.delay}s` }} />
        </g>
      ))}

      {/* pintu kamar (kiri) */}
      <rect x="392" y="410" width="216" height="430" fill="#3B2356" stroke={OUT} strokeWidth="5" />
      <rect x="405" y="424" width="190" height="416" fill="url(#hall)" />
      <path d="M430,840 L405,424 L595,424 L595,840 Z" fill="#E7B46F" opacity="0.4" />
      <g
        style={{
          transform: doorOpen ? 'scaleX(0.16) skewY(-10deg)' : 'none',
          transformOrigin: '405px 632px',
          transition: 'transform 1s cubic-bezier(.5,0,.25,1)',
        }}
      >
        <rect x="405" y="424" width="190" height="416" fill="#6B4A8C" stroke={OUT} strokeWidth="5" />
        <rect x="428" y="448" width="144" height="160" rx="6" fill="#7C5A9E" stroke={OUT} strokeWidth="3.5" />
        <rect x="428" y="628" width="144" height="188" rx="6" fill="#7C5A9E" stroke={OUT} strokeWidth="3.5" />
        <circle cx="572" cy="640" r="9" fill="#E3BE72" stroke={OUT} strokeWidth="3" />
        {/* papan nama kecil di pintu */}
        <g transform="translate(500 520) rotate(-4)">
          <path d="M-30,-40 L0,-58 L30,-40" stroke="#C9A464" strokeWidth="2.5" fill="none" />
          <rect x="-48" y="-40" width="96" height="40" rx="8" fill="#F5F0F7" stroke={OUT} strokeWidth="3" />
          <text x="0" y="-13" textAnchor="middle" fontFamily='"Nanum Pen Script", cursive' fontSize="28" fill={OUT}>
            Pricill
          </text>
        </g>
      </g>
      {doorOpen && <path d="M405,840 L595,840 L660,1000 L300,1000 Z" fill="#F7D58E" opacity="0.16" />}

      {/* rak kiri (kelihatan di layar lebar) */}
      <g transform="translate(200 520)">
        <rect x="-20" y="0" width="200" height="14" rx="4" fill="#6B4A8C" stroke={OUT} strokeWidth="3.5" />
        <rect x="0" y="-70" width="22" height="70" fill="#B9A2E4" stroke={OUT} strokeWidth="3" />
        <rect x="24" y="-58" width="18" height="58" fill="#E3BE72" stroke={OUT} strokeWidth="3" />
        <rect x="44" y="-76" width="24" height="76" fill="#8D62D8" stroke={OUT} strokeWidth="3" />
        <rect x="70" y="-62" width="16" height="62" transform="rotate(12 78 0)" fill="#F2A3B6" stroke={OUT} strokeWidth="3" />
        <g transform="translate(140 0)">
          <ellipse cx="0" cy="-22" rx="20" ry="22" fill="#F5F0F7" stroke={OUT} strokeWidth="3" />
          <ellipse cx="-8" cy="-58" rx="6" ry="16" fill="#F5F0F7" stroke={OUT} strokeWidth="3" />
          <ellipse cx="8" cy="-58" rx="6" ry="16" fill="#F5F0F7" stroke={OUT} strokeWidth="3" />
          <circle cx="-6" cy="-26" r="2.4" fill={OUT} />
          <circle cx="6" cy="-26" r="2.4" fill={OUT} />
        </g>
      </g>

      {/* foto polaroid di dinding */}
      <g transform="translate(1290 300) rotate(6)">
        <rect x="-56" y="-66" width="112" height="132" fill="#FBF8FD" stroke={OUT} strokeWidth="3.5" />
        <rect x="-46" y="-56" width="92" height="88" fill="#45295F" />
        <path d="M0,6 C-16,-6 -20,-18 -10,-24 C-4,-28 0,-22 0,-18 C0,-22 4,-28 10,-24 C20,-18 16,-6 0,6 Z" fill="#F2A3B6" />
        <text x="0" y="56" textAnchor="middle" fontFamily='"Nanum Pen Script", cursive' fontSize="22" fill={OUT}>
          kita
        </text>
        <circle cx="0" cy="-66" r="6" fill="#E3BE72" stroke={OUT} strokeWidth="2.5" />
      </g>

      {/* lampu berdiri */}
      <g transform="translate(1400 840)">
        <ellipse cx="0" cy="0" rx="44" ry="10" fill="#1B0F2B" />
        <rect x="-5" y="-420" width="10" height="420" fill="#C9A464" stroke={OUT} strokeWidth="3" />
        <path d="M-70,-410 L-46,-480 L46,-480 L70,-410 Z" fill="#F3DFAE" stroke={OUT} strokeWidth="4" strokeLinejoin="round" />
        <path d="M-70,-410 L70,-410" stroke="#E3BE72" strokeWidth="6" />
        <ellipse cx="0" cy="-400" rx="70" ry="16" fill="#FFE6A8" opacity={0.3 + warmth * 0.5} style={fade} />
      </g>

      {/* lantai + karpet */}
      <rect x="0" y="826" width="1600" height="16" fill="#3A2453" stroke={OUT} strokeWidth="3" />
      <rect x="0" y="842" width="1600" height="158" fill="url(#floorG)" />
      {[880, 930, 990].map((y) => (
        <path key={y} d={`M0,${y} H1600`} stroke="#120820" strokeWidth="3" opacity="0.5" />
      ))}
      <ellipse cx="860" cy="912" rx="440" ry="70" fill="#4D3277" stroke={OUT} strokeWidth="4" />
      <ellipse cx="860" cy="912" rx="400" ry="56" fill="none" stroke="#8F73C6" strokeWidth="5" strokeDasharray="14 12" />
    </g>
  )
})

// Lapisan suasana di atas semuanya: dingin saat badai, hangat saat cerah.
export function Mood({ warmth }) {
  return (
    <g pointerEvents="none">
      <rect x="0" y="0" width="1600" height="1000" fill="#0D0820" opacity={(1 - warmth) * 0.32} style={fade} />
      <rect x="0" y="0" width="1600" height="1000" fill="#FFC979" opacity={warmth * 0.08} style={{ ...fade, mixBlendMode: 'soft-light' }} />
    </g>
  )
}
