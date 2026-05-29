import { useState } from 'react'
import confetti from 'canvas-confetti'
import { AnimatePresence, motion } from 'framer-motion'
import { ArrowRight, Check, Heart, RotateCcw, Sparkles, X } from 'lucide-react'

const defaultCopy = {
  sectionKicker: 'Mini Game',
  panelKicker: 'Our Little Quiz',
  panelTitle: 'Every answer is still about you.',
  questionsLabel: 'Questions',
  heartsLabel: 'Hearts',
  readyTitle: 'Ready, Pricill?',
  readyText:
    'A few tiny questions, a few sweet answers, and one little reminder from me.',
  startButton: 'Start the Game',
  finalScore: 'Final Score',
  heartsSuffix: 'hearts',
  playAgain: 'Play Again',
  questionLabel: 'Question',
  ofLabel: 'of',
  seeResult: 'See Result',
  nextQuestion: 'Next Question',
}

function RelationshipGame({ copy = defaultCopy, game, onComplete }) {
  const questions = game.questions
  const totalQuestions = questions.length
  const [hasStarted, setHasStarted] = useState(false)
  const [currentIndex, setCurrentIndex] = useState(0)
  const [selectedAnswerIndex, setSelectedAnswerIndex] = useState(null)
  const [score, setScore] = useState(0)
  const [isFinished, setIsFinished] = useState(false)

  const currentQuestion = questions[currentIndex]
  const selectedAnswer =
    selectedAnswerIndex === null ? '' : currentQuestion.answers[selectedAnswerIndex]
  const hasAnswered = selectedAnswerIndex !== null
  const selectedIsCorrect = selectedAnswer === currentQuestion.correctAnswer
  const progress = isFinished
    ? 100
    : Math.round(((currentIndex + 1) / totalQuestions) * 100)

  const resetGame = () => {
    setHasStarted(true)
    setCurrentIndex(0)
    setSelectedAnswerIndex(null)
    setScore(0)
    setIsFinished(false)
  }

  const launchAnswerConfetti = () => {
    confetti({
      particleCount: 28,
      spread: 54,
      startVelocity: 24,
      scalar: 0.7,
      origin: { x: 0.5, y: 0.72 },
      colors: ['#A78BFA', '#F0ABFC', '#FDE68A', '#FFFFFF'],
    })
  }

  const launchFinalConfetti = () => {
    confetti({
      particleCount: 88,
      spread: 80,
      startVelocity: 30,
      origin: { x: 0.5, y: 0.58 },
      colors: ['#A78BFA', '#F0ABFC', '#FDE68A', '#6EE7B7', '#FFFFFF'],
    })
  }

  const chooseAnswer = (answer, answerIndex) => {
    if (hasAnswered) {
      return
    }

    setSelectedAnswerIndex(answerIndex)

    if (answer === currentQuestion.correctAnswer) {
      setScore((currentScore) => currentScore + 1)
      launchAnswerConfetti()
    }
  }

  const goToNextQuestion = () => {
    if (!hasAnswered) {
      return
    }

    if (currentIndex === totalQuestions - 1) {
      setIsFinished(true)
      onComplete?.()
      launchFinalConfetti()
      return
    }

    setCurrentIndex((index) => index + 1)
    setSelectedAnswerIndex(null)
  }

  return (
    <section id="game" className="section-shell scroll-mt-8">
      <p className="section-kicker">{copy.sectionKicker}</p>
      <h2 className="section-title">{game.title}</h2>

      <motion.div
        initial={{ opacity: 0, y: 28 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.28 }}
        transition={{ duration: 0.6 }}
        className="glass-card mx-auto mt-12 max-w-5xl overflow-hidden rounded-[2rem]"
      >
        <div className="grid min-h-[34rem] lg:grid-cols-[0.78fr_1.22fr]">
          <div className="relative overflow-hidden border-b border-purple-200/70 bg-gradient-to-br from-violet-100/80 via-white/65 to-amber-50/80 p-7 sm:p-9 lg:border-b-0 lg:border-r">
            <div className="absolute -left-14 -top-14 h-36 w-36 rounded-full bg-fuchsia-200/35 blur-3xl" />
            <div className="absolute -bottom-16 right-4 h-40 w-40 rounded-full bg-emerald-200/30 blur-3xl" />

            <div className="relative flex h-full flex-col justify-between">
              <div>
                <div className="mb-6 flex h-14 w-14 items-center justify-center rounded-2xl bg-white/80 text-violet-500 shadow-lg shadow-purple-200/45">
                  <Heart className="h-7 w-7 fill-violet-200" />
                </div>
                <p className="text-sm font-semibold uppercase tracking-[0.2em] text-violet-500">
                  {copy.panelKicker}
                </p>
                <h3 className="mt-3 text-3xl font-bold leading-tight text-purple-800 sm:text-4xl">
                  {copy.panelTitle}
                </h3>
                <p className="mt-5 text-base leading-8 text-purple-700">
                  {game.intro}
                </p>
              </div>

              <div className="mt-10 grid grid-cols-2 gap-3 text-center">
                <div className="rounded-2xl border border-white/75 bg-white/65 p-4 shadow-sm">
                  <p className="text-2xl font-bold text-purple-800">
                    {totalQuestions}
                  </p>
                  <p className="mt-1 text-xs font-semibold uppercase tracking-[0.16em] text-violet-500">
                    {copy.questionsLabel}
                  </p>
                </div>
                <div className="rounded-2xl border border-white/75 bg-white/65 p-4 shadow-sm">
                  <p className="text-2xl font-bold text-purple-800">
                    {score}
                  </p>
                  <p className="mt-1 text-xs font-semibold uppercase tracking-[0.16em] text-violet-500">
                    {copy.heartsLabel}
                  </p>
                </div>
              </div>
            </div>
          </div>

          <div className="flex min-h-[34rem] flex-col bg-white/45 p-5 sm:p-8">
            {!hasStarted ? (
              <div className="flex flex-1 flex-col items-center justify-center text-center">
                <motion.div
                  animate={{ scale: [1, 1.08, 1], rotate: [0, 4, 0] }}
                  transition={{ duration: 1.8, repeat: Infinity }}
                  className="mb-7 flex h-20 w-20 items-center justify-center rounded-full bg-violet-100 text-violet-500 shadow-lg shadow-purple-200/50"
                >
                  <Sparkles className="h-9 w-9" />
                </motion.div>
                <h3 className="text-2xl font-bold text-purple-800 sm:text-3xl">
                  {copy.readyTitle}
                </h3>
                <p className="mt-4 max-w-md text-base leading-8 text-purple-700">
                  {copy.readyText}
                </p>
                <motion.button
                  type="button"
                  onClick={resetGame}
                  whileHover={{ scale: 1.04 }}
                  whileTap={{ scale: 0.98 }}
                  className="mt-8 inline-flex min-h-12 items-center justify-center gap-2 rounded-full bg-gradient-to-r from-violet-400 to-purple-500 px-8 py-3 text-base font-semibold text-white shadow-glow transition hover:from-violet-500 hover:to-purple-600 focus:outline-none focus:ring-4 focus:ring-violet-200"
                >
                  {copy.startButton}
                  <ArrowRight className="h-5 w-5" />
                </motion.button>
              </div>
            ) : isFinished ? (
              <motion.div
                key="result"
                initial={{ opacity: 0, y: 18, scale: 0.97 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                transition={{ duration: 0.5, ease: 'easeOut' }}
                className="flex flex-1 flex-col items-center justify-center text-center"
              >
                <div className="mb-6 flex h-24 w-24 items-center justify-center rounded-full bg-gradient-to-br from-violet-200 via-fuchsia-100 to-amber-100 text-purple-700 shadow-lg shadow-purple-200/55">
                  <Heart className="h-11 w-11 fill-violet-300" />
                </div>
                <p className="text-sm font-semibold uppercase tracking-[0.22em] text-violet-500">
                  {copy.finalScore}
                </p>
                <h3 className="mt-3 text-3xl font-bold text-purple-800 sm:text-4xl">
                  {score}/{totalQuestions} {copy.heartsSuffix}
                </h3>
                <p className="mt-5 max-w-xl text-balance text-lg font-semibold leading-8 text-purple-800 sm:text-xl">
                  {game.finalMessage}
                </p>
                <motion.button
                  type="button"
                  onClick={resetGame}
                  whileHover={{ scale: 1.04 }}
                  whileTap={{ scale: 0.98 }}
                  className="mt-8 inline-flex min-h-12 items-center justify-center gap-2 rounded-full border border-purple-200/80 bg-white/80 px-7 py-3 text-base font-semibold text-purple-700 shadow-lg shadow-purple-200/40 transition hover:bg-violet-50 focus:outline-none focus:ring-4 focus:ring-violet-200"
                >
                  <RotateCcw className="h-5 w-5" />
                  {copy.playAgain}
                </motion.button>
              </motion.div>
            ) : (
              <div className="flex flex-1 flex-col">
                <div className="mb-7">
                  <div className="mb-3 flex items-center justify-between gap-4 text-sm font-semibold text-purple-700">
                    <span>
                      {copy.questionLabel} {currentIndex + 1} {copy.ofLabel}{' '}
                      {totalQuestions}
                    </span>
                    <span>
                      {score} {copy.heartsSuffix}
                    </span>
                  </div>
                  <div className="h-2 overflow-hidden rounded-full bg-purple-100">
                    <motion.div
                      className="h-full rounded-full bg-gradient-to-r from-violet-400 via-fuchsia-300 to-amber-300"
                      initial={false}
                      animate={{ width: `${progress}%` }}
                      transition={{ duration: 0.35, ease: 'easeOut' }}
                    />
                  </div>
                </div>

                <AnimatePresence mode="wait">
                  <motion.div
                    key={currentQuestion.question}
                    initial={{ opacity: 0, x: 18 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: -18 }}
                    transition={{ duration: 0.32, ease: 'easeOut' }}
                    className="flex flex-1 flex-col"
                  >
                    <h3 className="text-2xl font-bold leading-tight text-purple-800 sm:text-3xl">
                      {currentQuestion.question}
                    </h3>

                    <div className="mt-7 grid gap-3">
                      {currentQuestion.answers.map((answer, answerIndex) => {
                        const isSelected = selectedAnswerIndex === answerIndex
                        const isCorrectAnswer =
                          answer === currentQuestion.correctAnswer
                        const showCorrectAnswer = hasAnswered && isCorrectAnswer
                        const showWrongAnswer =
                          hasAnswered && isSelected && !isCorrectAnswer

                        return (
                          <motion.button
                            key={answer}
                            type="button"
                            onClick={() => chooseAnswer(answer, answerIndex)}
                            disabled={hasAnswered}
                            whileHover={!hasAnswered ? { scale: 1.01 } : {}}
                            whileTap={!hasAnswered ? { scale: 0.99 } : {}}
                            className={`flex min-h-[4.5rem] w-full items-center justify-between gap-4 rounded-[1.2rem] border px-4 py-4 text-left text-base font-semibold shadow-sm transition focus:outline-none focus:ring-4 focus:ring-violet-200 sm:px-5 ${
                              showCorrectAnswer
                                ? 'border-emerald-200 bg-emerald-50 text-emerald-800'
                                : showWrongAnswer
                                  ? 'border-rose-200 bg-rose-50 text-rose-800'
                                  : 'border-purple-200/75 bg-white/75 text-purple-800 hover:border-violet-300 hover:bg-violet-50/75'
                            }`}
                          >
                            <span>{answer}</span>
                            {showCorrectAnswer && (
                              <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-emerald-100 text-emerald-600">
                                <Check className="h-5 w-5" />
                              </span>
                            )}
                            {showWrongAnswer && (
                              <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-rose-100 text-rose-600">
                                <X className="h-5 w-5" />
                              </span>
                            )}
                          </motion.button>
                        )
                      })}
                    </div>

                    <div className="mt-auto pt-7">
                      <AnimatePresence>
                        {hasAnswered && (
                          <motion.div
                            initial={{ opacity: 0, y: 12 }}
                            animate={{ opacity: 1, y: 0 }}
                            exit={{ opacity: 0, y: 8 }}
                            transition={{ duration: 0.25 }}
                            className="mb-5 rounded-[1.2rem] border border-purple-200/70 bg-white/70 p-4 text-purple-800 shadow-sm"
                          >
                            <p className="font-semibold">
                              {selectedIsCorrect
                                ? currentQuestion.correctText
                                : currentQuestion.wrongText}
                            </p>
                          </motion.div>
                        )}
                      </AnimatePresence>

                      <div className="flex justify-end">
                        <motion.button
                          type="button"
                          onClick={goToNextQuestion}
                          disabled={!hasAnswered}
                          whileHover={hasAnswered ? { scale: 1.04 } : {}}
                          whileTap={hasAnswered ? { scale: 0.98 } : {}}
                          className="inline-flex min-h-12 items-center justify-center gap-2 rounded-full bg-gradient-to-r from-violet-400 to-purple-500 px-7 py-3 text-base font-semibold text-white shadow-glow transition hover:from-violet-500 hover:to-purple-600 focus:outline-none focus:ring-4 focus:ring-violet-200 disabled:cursor-not-allowed disabled:opacity-45"
                        >
                          {currentIndex === totalQuestions - 1
                            ? copy.seeResult
                            : copy.nextQuestion}
                          <ArrowRight className="h-5 w-5" />
                        </motion.button>
                      </div>
                    </div>
                  </motion.div>
                </AnimatePresence>
              </div>
            )}
          </div>
        </div>
      </motion.div>
    </section>
  )
}

export default RelationshipGame
