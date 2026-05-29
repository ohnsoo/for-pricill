import { motion } from 'framer-motion'
import { LockKeyhole, Sparkles } from 'lucide-react'

const defaultCopy = {
  kicker: 'Final Stop Locked',
  title: 'The Last Message Is Waiting',
  text:
    'Finish the mini game first. After that, the final stop will open and the last message will be yours.',
  badge: 'Locked by the game',
}

function TripLockedStop({ copy = defaultCopy }) {
  return (
    <section id="surprise-locked" className="section-shell scroll-mt-8 pt-4">
      <motion.div
        initial={{ opacity: 0, y: 24 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.35 }}
        transition={{ duration: 0.5, ease: 'easeOut' }}
        className="glass-card mx-auto max-w-4xl overflow-hidden rounded-[2rem] p-7 text-center sm:p-10"
      >
        <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-violet-100 text-violet-500 shadow-lg shadow-purple-200/45">
          <LockKeyhole className="h-8 w-8" />
        </div>
        <p className="mt-5 text-sm font-semibold uppercase tracking-[0.22em] text-violet-500">
          {copy.kicker}
        </p>
        <h2 className="mt-3 text-balance text-3xl font-bold text-purple-800 sm:text-4xl">
          {copy.title}
        </h2>
        <p className="mx-auto mt-4 max-w-xl text-base leading-8 text-purple-700 sm:text-lg">
          {copy.text}
        </p>
        <div className="mt-7 inline-flex items-center gap-2 rounded-full border border-purple-200/80 bg-white/65 px-4 py-2 text-sm font-semibold text-violet-600">
          <Sparkles className="h-4 w-4" />
          {copy.badge}
        </div>
      </motion.div>
    </section>
  )
}

export default TripLockedStop
