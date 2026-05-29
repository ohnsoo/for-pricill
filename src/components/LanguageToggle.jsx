import { Languages } from 'lucide-react'

const languageOptions = [
  { code: 'id', label: 'ID', title: 'Bahasa Indonesia' },
  { code: 'en', label: 'EN', title: 'English' },
]

function LanguageToggle({ language, onChange, labels }) {
  return (
    <div className="fixed right-4 top-4 z-[90] flex items-center gap-1.5 rounded-full border border-purple-200/80 bg-white/75 p-1.5 text-purple-700 shadow-lavender backdrop-blur-md">
      <Languages className="ml-1 h-4 w-4 text-violet-500" />
      <div className="flex items-center gap-1">
        {languageOptions.map((option) => {
          const isActive = language === option.code

          return (
            <button
              key={option.code}
              type="button"
              onClick={() => onChange(option.code)}
              aria-label={`${labels.changeTo} ${option.title}`}
              title={option.title}
              className={`flex h-8 min-w-9 items-center justify-center rounded-full px-2 text-xs font-bold transition focus:outline-none focus:ring-4 focus:ring-violet-200 ${
                isActive
                  ? 'bg-violet-500 text-white shadow-md shadow-purple-200/60'
                  : 'text-purple-500 hover:bg-violet-50'
              }`}
            >
              {option.label}
            </button>
          )
        })}
      </div>
    </div>
  )
}

export default LanguageToggle
