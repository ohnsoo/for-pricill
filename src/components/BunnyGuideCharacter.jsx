import { motion } from 'framer-motion'

const moodStyles = {
  welcome: {
    earTilt: [-2, 4, -2],
    mouth: 'M54 74 Q60 81 66 74',
    accessory: 'sparkle',
  },
  story: {
    earTilt: [-4, 3, -4],
    mouth: 'M54 74 Q60 79 66 74',
    accessory: 'trail',
  },
  moments: {
    earTilt: [-3, 5, -3],
    mouth: 'M54 74 Q60 80 66 74',
    accessory: 'photo',
  },
  letter: {
    earTilt: [-1, 2, -1],
    mouth: 'M55 75 Q60 78 65 75',
    accessory: 'letter',
  },
  game: {
    earTilt: [-5, 6, -5],
    mouth: 'M54 75 Q60 83 66 75',
    accessory: 'star',
  },
  locked: {
    earTilt: [-1, 1, -1],
    mouth: 'M55 76 Q60 74 65 76',
    accessory: 'lock',
  },
  surprise: {
    earTilt: [-6, 7, -6],
    mouth: 'M53 73 Q60 83 67 73',
    accessory: 'heart',
  },
}

function BunnyAccessory({ type }) {
  if (type === 'lock') {
    return (
      <g transform="translate(73 75)">
        <path
          d="M7 10 V6 C7 2.8 9.2 1 12 1 C14.8 1 17 2.8 17 6 V10"
          fill="none"
          stroke="#7c3aed"
          strokeLinecap="round"
          strokeWidth="2.4"
        />
        <rect
          width="24"
          height="18"
          x="0"
          y="9"
          rx="5"
          fill="#ede9fe"
          stroke="#c4b5fd"
          strokeWidth="2"
        />
        <circle cx="12" cy="18" r="2.4" fill="#8b5cf6" />
      </g>
    )
  }

  if (type === 'letter') {
    return (
      <g transform="translate(72 75)">
        <rect
          width="28"
          height="19"
          x="0"
          y="4"
          rx="5"
          fill="#fff7ed"
          stroke="#f0abfc"
          strokeWidth="2"
        />
        <path
          d="M3 7 L14 16 L25 7"
          fill="none"
          stroke="#c084fc"
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeWidth="2"
        />
      </g>
    )
  }

  if (type === 'photo') {
    return (
      <g transform="translate(74 74) rotate(6 12 13)">
        <rect width="24" height="26" rx="4" fill="#fff8ef" stroke="#c4b5fd" strokeWidth="2" />
        <rect x="4" y="4" width="16" height="13" rx="2" fill="#ddd6fe" />
        <path d="M5 16 L10 11 L14 15 L17 12 L20 16" fill="none" stroke="#8b5cf6" strokeWidth="1.8" />
      </g>
    )
  }

  if (type === 'heart') {
    return (
      <path
        d="M86 86 C78 80 74 76 74 70 C74 66 77 63 81 63 C84 63 86 65 87 68 C88 65 91 63 94 63 C98 63 101 66 101 70 C101 76 96 80 87 86 Z"
        fill="#f0abfc"
        stroke="#c084fc"
        strokeWidth="2"
      />
    )
  }

  if (type === 'star') {
    return (
      <path
        d="M88 61 L91 70 L100 70 L93 75 L96 84 L88 79 L80 84 L83 75 L76 70 L85 70 Z"
        fill="#fde68a"
        stroke="#f59e0b"
        strokeLinejoin="round"
        strokeWidth="2"
      />
    )
  }

  if (type === 'trail') {
    return (
      <g fill="#c084fc">
        <circle cx="79" cy="82" r="2" />
        <circle cx="89" cy="73" r="2.5" opacity="0.8" />
        <circle cx="98" cy="86" r="1.8" opacity="0.7" />
      </g>
    )
  }

  return (
    <g fill="#f0abfc">
      <path d="M88 60 L90 66 L96 68 L90 70 L88 76 L86 70 L80 68 L86 66 Z" />
      <path d="M100 78 L101.5 82 L106 83.5 L101.5 85 L100 89 L98.5 85 L94 83.5 L98.5 82 Z" />
    </g>
  )
}

function BunnyGuideCharacter({ mood = 'welcome' }) {
  const style = moodStyles[mood] ?? moodStyles.welcome

  return (
    <motion.div
      aria-hidden="true"
      animate={{ y: [0, -7, 0] }}
      transition={{ duration: 1.6, repeat: Infinity, ease: 'easeInOut' }}
      className="h-14 w-14 shrink-0 sm:h-24 sm:w-24"
    >
      <svg
        className="h-full w-full drop-shadow-[0_14px_22px_rgba(126,87,194,0.22)]"
        viewBox="0 0 120 120"
        role="img"
      >
        <motion.g
          animate={{ rotate: style.earTilt }}
          transition={{ duration: 1.6, repeat: Infinity, ease: 'easeInOut' }}
          style={{ transformOrigin: '60px 58px' }}
        >
          <ellipse cx="42" cy="29" rx="12" ry="28" fill="#f8f5ff" stroke="#c4b5fd" strokeWidth="3" />
          <ellipse cx="78" cy="29" rx="12" ry="28" fill="#f8f5ff" stroke="#c4b5fd" strokeWidth="3" />
          <ellipse cx="42" cy="32" rx="5" ry="18" fill="#f5d0fe" opacity="0.75" />
          <ellipse cx="78" cy="32" rx="5" ry="18" fill="#f5d0fe" opacity="0.75" />
        </motion.g>

        <circle cx="60" cy="66" r="35" fill="#ffffff" stroke="#c4b5fd" strokeWidth="3" />
        <ellipse cx="60" cy="91" rx="25" ry="16" fill="#f8f5ff" />
        <circle cx="47" cy="63" r="4" fill="#4c1d95" />
        <circle cx="73" cy="63" r="4" fill="#4c1d95" />
        <circle cx="45" cy="70" r="5" fill="#f5d0fe" opacity="0.75" />
        <circle cx="75" cy="70" r="5" fill="#f5d0fe" opacity="0.75" />
        <path d="M60 66 L57 70 H63 Z" fill="#c084fc" />
        <path
          d={style.mouth}
          fill="none"
          stroke="#7c3aed"
          strokeLinecap="round"
          strokeWidth="2.5"
        />
        <BunnyAccessory type={style.accessory} />
      </svg>
    </motion.div>
  )
}

export default BunnyGuideCharacter
