import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { SearchForm } from '../components/SearchForm'
import { VacancyTable } from '../components/VacancyTable'
import { ResumeTable } from '../components/ResumeTable'
import { useAppStore } from '../stores/useAppStore'

type DataTab = 'vacancies' | 'resumes'

export function SearchPage() {
  const { searching, vacancies, resumes, searchParams } = useAppStore()
  const [dataTab, setDataTab] = useState<DataTab>('vacancies')

  const showBoth = searchParams.mode === 'both'
  const showVacancies = searchParams.mode === 'vacancies' || showBoth
  const showResumes = searchParams.mode === 'resumes' || showBoth

  return (
    <div className="space-y-6">
      {/* Search form */}
      <div className="card">
        <SearchForm />
      </div>

      {/* Data tab switcher (only in "both" mode) */}
      {showBoth && (vacancies.length > 0 || resumes.length > 0) && (
        <div className="flex gap-1 border-b border-[var(--border)]">
          {(['vacancies', 'resumes'] as DataTab[]).map((t) => (
            <button
              key={t}
              onClick={() => setDataTab(t)}
              className={`relative px-4 py-2 text-sm font-medium transition-colors ${
                dataTab === t
                  ? 'text-brand-400'
                  : 'text-[var(--text-muted)] hover:text-[var(--text-secondary)]'
              }`}
            >
              {t === 'vacancies' ? `Вакансии (${vacancies.length})` : `Резюме (${resumes.length})`}
              {dataTab === t && (
                <motion.div
                  layoutId="data-tab-underline"
                  className="absolute bottom-0 left-0 right-0 h-0.5 bg-brand-500"
                />
              )}
            </button>
          ))}
        </div>
      )}

      {/* Tables */}
      <AnimatePresence mode="wait">
        {(!showBoth || dataTab === 'vacancies') && showVacancies && (
          <motion.div
            key="vacancies"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
          >
            <VacancyTable loading={searching} />
          </motion.div>
        )}
        {(!showBoth || dataTab === 'resumes') && showResumes && (
          <motion.div
            key="resumes"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
          >
            <ResumeTable loading={searching} />
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}
