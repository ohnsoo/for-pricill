import { motion } from 'framer-motion'
import { ArrowRight, Sparkles } from 'lucide-react'

function TripContinue({ buttonLabel, note, onContinue }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 18 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.35 }}
      transition={{ duration: 0.45, ease: 'easeOut' }}
      className="mx-auto -mt-5 max-w-6xl px-5 pb-16 text-center sm:px-6 lg:px-8"
    >
      {note && (
        <p className="mx-auto mb-5 max-w-xl text-sm font-semibold leading-6 text-purple-700/80">
          {note}
        </p>
      )}
      <motion.button
        type="button"
        onClick={onContinue}
        whileHover={{ scale: 1.04 }}
        whileTap={{ scale: 0.98 }}
        className="inline-flex min-h-12 items-center justify-center gap-2 rounded-full bg-gradient-to-r from-violet-400 to-purple-500 px-8 py-3 text-base font-semibold text-white shadow-glow transition hover:from-violet-500 hover:to-purple-600 focus:outline-none focus:ring-4 focus:ring-violet-200"
      >
        <Sparkles className="h-5 w-5" />
        {buttonLabel}
        <ArrowRight className="h-5 w-5" />
      </motion.button>
    </motion.div>
  )
}

export default TripContinue
