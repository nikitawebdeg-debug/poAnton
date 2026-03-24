import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Search, SlidersHorizontal, X } from 'lucide-react'
import { ModeToggle } from './ModeToggle'
import { useAppStore } from '../stores/useAppStore'
import toast from 'react-hot-toast'
import { searchApi, analyticsApi } from '../utils/api'

const EXPERIENCE_OPTIONS = [
  { value: '', label: 'Любой опыт' },
  { value: 'noExperience', label: 'Без опыта' },
  { value: 'between1And3', label: '1–3 года' },
  { value: 'between3And6', label: '3–6 лет' },
  { value: 'moreThan6', label: 'Более 6 лет' },
]

const EMPLOYMENT_OPTIONS = [
  { value: '', label: 'Любая занятость' },
  { value: 'full', label: 'Полная' },
  { value: 'part', label: 'Частичная' },
  { value: 'project', label: 'Проектная' },
  { value: 'probation', label: 'Стажировка' },
]

const SCHEDULE_OPTIONS = [
  { value: '', label: 'Любой график' },
  { value: 'fullDay', label: 'Полный день' },
  { value: 'remote', label: 'Удалённо' },
  { value: 'flexible', label: 'Гибкий' },
  { value: 'shift', label: 'Сменный' },
]

export function SearchForm() {
  const {
    searchParams,
    setSearchParams,
    setResults,
    setAnalytics,
    searching,
    setSearching,
    setLoadingAnalytics,
    setActiveTab,
  } = useAppStore()

  const [showFilters, setShowFilters] = useState(false)

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    if (!searchParams.query.trim()) {
      toast.error('Введите ключевые слова')
      return
    }

    setSearching(true)
    setAnalytics(null)

    try {
      const data = await searchApi.search(searchParams)
      setResults(data.vacancies, data.resumes, data.total_vacancies, data.total_resumes)
      toast.success(
        `Собрано: ${data.total_vacancies} вакансий, ${data.total_resumes} резюме`
      )
      setActiveTab('search')

      // Load analytics in parallel
      setLoadingAnalytics(true)
      analyticsApi
        .getReport(searchParams.query, searchParams.mode)
        .then(setAnalytics)
        .catch(() => {})
        .finally(() => setLoadingAnalytics(false))
    } catch (err: unknown) {
      const msg = (err as { response?: { data?: { detail?: string } } })?.response?.data?.detail ?? 'Ошибка запроса'
      toast.error(msg)
    } finally {
      setSearching(false)
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      {/* Main search row */}
      <div className="flex gap-3 items-end">
        <div className="flex-1 space-y-1">
          <label className="label">Ключевые слова / специализация</label>
          <div className="relative">
            <Search
              size={16}
              className="absolute left-3 top-1/2 -translate-y-1/2 text-[var(--text-muted)]"
            />
            <input
              type="text"
              className="input-field pl-9"
              placeholder="Например: Python разработчик"
              value={searchParams.query}
              onChange={(e) => setSearchParams({ query: e.target.value })}
            />
          </div>
        </div>

        <div className="space-y-1">
          <label className="label">Режим</label>
          <ModeToggle
            value={searchParams.mode}
            onChange={(m) => setSearchParams({ mode: m })}
          />
        </div>

        <button
          type="button"
          onClick={() => setShowFilters(!showFilters)}
          className={`btn-ghost border border-[var(--border)] ${showFilters ? 'text-brand-400 border-brand-600/40' : ''}`}
        >
          <SlidersHorizontal size={16} />
          Фильтры
        </button>

        <button type="submit" disabled={searching} className="btn-primary px-6">
          {searching ? (
            <span className="flex items-center gap-2">
              <span className="h-4 w-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
              Сбор...
            </span>
          ) : (
            'Найти'
          )}
        </button>
      </div>

      {/* Expanded filters */}
      <AnimatePresence>
        {showFilters && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.25 }}
            className="overflow-hidden"
          >
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 pt-2 pb-1">
              <div>
                <label className="label">Регион</label>
                <input
                  className="input-field"
                  placeholder="Москва"
                  value={searchParams.region ?? ''}
                  onChange={(e) => setSearchParams({ region: e.target.value || undefined })}
                />
              </div>

              <div>
                <label className="label">Зарплата от</label>
                <input
                  type="number"
                  className="input-field"
                  placeholder="100000"
                  value={searchParams.salary_from ?? ''}
                  onChange={(e) =>
                    setSearchParams({ salary_from: e.target.value ? +e.target.value : undefined })
                  }
                />
              </div>

              <div>
                <label className="label">Зарплата до</label>
                <input
                  type="number"
                  className="input-field"
                  placeholder="300000"
                  value={searchParams.salary_to ?? ''}
                  onChange={(e) =>
                    setSearchParams({ salary_to: e.target.value ? +e.target.value : undefined })
                  }
                />
              </div>

              <div>
                <label className="label">Опыт</label>
                <select
                  className="input-field"
                  value={searchParams.experience ?? ''}
                  onChange={(e) => setSearchParams({ experience: e.target.value || undefined })}
                >
                  {EXPERIENCE_OPTIONS.map((o) => (
                    <option key={o.value} value={o.value}>{o.label}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="label">Занятость</label>
                <select
                  className="input-field"
                  value={searchParams.employment ?? ''}
                  onChange={(e) => setSearchParams({ employment: e.target.value || undefined })}
                >
                  {EMPLOYMENT_OPTIONS.map((o) => (
                    <option key={o.value} value={o.value}>{o.label}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="label">График</label>
                <select
                  className="input-field"
                  value={searchParams.schedule ?? ''}
                  onChange={(e) => setSearchParams({ schedule: e.target.value || undefined })}
                >
                  {SCHEDULE_OPTIONS.map((o) => (
                    <option key={o.value} value={o.value}>{o.label}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="label">Страниц</label>
                <input
                  type="number"
                  min={1}
                  max={20}
                  className="input-field"
                  value={searchParams.pages ?? 5}
                  onChange={(e) => setSearchParams({ pages: +e.target.value })}
                />
              </div>

              <div>
                <label className="label">На странице</label>
                <select
                  className="input-field"
                  value={searchParams.per_page ?? 50}
                  onChange={(e) => setSearchParams({ per_page: +e.target.value })}
                >
                  <option value={25}>25</option>
                  <option value={50}>50</option>
                  <option value={100}>100</option>
                </select>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </form>
  )
}
