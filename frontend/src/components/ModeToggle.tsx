import { motion } from 'framer-motion'
import clsx from 'clsx'

type Mode = 'vacancies' | 'resumes' | 'both'

interface ModeToggleProps {
  value: Mode
  onChange: (v: Mode) => void
}

const options: { value: Mode; label: string }[] = [
  { value: 'vacancies', label: 'Вакансии' },
  { value: 'resumes', label: 'Резюме' },
  { value: 'both', label: 'Сравнение' },
]

export function ModeToggle({ value, onChange }: ModeToggleProps) {
  return (
    <div className="relative inline-flex rounded-lg bg-[var(--bg-secondary)] border border-[var(--border)] p-0.5 gap-0.5">
      {options.map((opt) => (
        <button
          key={opt.value}
          onClick={() => onChange(opt.value)}
          className={clsx(
            'relative z-10 px-4 py-1.5 text-sm font-medium rounded-md transition-colors duration-200',
            value === opt.value
              ? 'text-white'
              : 'text-[var(--text-muted)] hover:text-[var(--text-secondary)]'
          )}
        >
          {value === opt.value && (
            <motion.div
              layoutId="mode-pill"
              className="absolute inset-0 rounded-md bg-brand-600"
              style={{ zIndex: -1 }}
              transition={{ type: 'spring', stiffness: 400, damping: 30 }}
            />
          )}
          {opt.label}
        </button>
      ))}
    </div>
  )
}
