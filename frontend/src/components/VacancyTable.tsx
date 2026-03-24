import { motion } from 'framer-motion'
import { ExternalLink, TrendingUp } from 'lucide-react'
import { TableRowSkeleton } from './Skeleton'
import { useAppStore } from '../stores/useAppStore'
import { formatSalary, exportUrl } from '../utils/api'
import type { Vacancy } from '../utils/api'

function ExperienceBadge({ value }: { value?: string }) {
  if (!value) return <span className="text-[var(--text-muted)]">—</span>
  return (
    <span className="badge bg-brand-900/40 text-brand-300">
      {value}
    </span>
  )
}

function EmploymentBadge({ value }: { value?: string }) {
  if (!value) return <span className="text-[var(--text-muted)]">—</span>
  const remote = value?.toLowerCase().includes('удал')
  return (
    <span className={`badge ${remote ? 'bg-green-900/40 text-green-300' : 'bg-[var(--bg-hover)] text-[var(--text-secondary)]'}`}>
      {value}
    </span>
  )
}

interface Props {
  loading?: boolean
}

export function VacancyTable({ loading }: Props) {
  const { vacancies, searchParams } = useAppStore()

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between">
        <h3 className="text-sm font-medium text-[var(--text-secondary)]">
          Вакансии <span className="text-brand-400 ml-1">{vacancies.length}</span>
        </h3>
        <div className="flex gap-2">
          {(['csv', 'xlsx', 'json'] as const).map((fmt) => (
            <a
              key={fmt}
              href={exportUrl('vacancies', fmt, searchParams.query, searchParams.region)}
              download
              className="btn-ghost text-xs border border-[var(--border)] py-1 px-3"
            >
              {fmt.toUpperCase()}
            </a>
          ))}
        </div>
      </div>

      <div className="overflow-x-auto rounded-xl border border-[var(--border)]">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-[var(--border)] bg-[var(--bg-secondary)]">
              {['Название', 'Компания', 'Зарплата', 'Регион', 'Опыт', 'Занятость', 'Навыки', ''].map(
                (h) => (
                  <th
                    key={h}
                    className="px-4 py-3 text-left text-xs font-medium text-[var(--text-muted)] uppercase tracking-wide whitespace-nowrap"
                  >
                    {h}
                  </th>
                )
              )}
            </tr>
          </thead>
          <tbody className="divide-y divide-[var(--border)]">
            {loading ? (
              Array.from({ length: 8 }).map((_, i) => <TableRowSkeleton key={i} cols={8} />)
            ) : vacancies.length === 0 ? (
              <tr>
                <td colSpan={8} className="px-4 py-12 text-center text-[var(--text-muted)]">
                  Нет данных. Выполните поиск.
                </td>
              </tr>
            ) : (
              vacancies.map((v, i) => <VacancyRow key={v.id} vacancy={v} index={i} />)
            )}
          </tbody>
        </table>
      </div>
    </div>
  )
}

function VacancyRow({ vacancy: v, index }: { vacancy: Vacancy; index: number }) {
  return (
    <motion.tr
      initial={{ opacity: 0, x: -8 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ duration: 0.2, delay: Math.min(index * 0.02, 0.4) }}
      className="hover:bg-[var(--bg-hover)] transition-colors"
    >
      <td className="px-4 py-3 font-medium text-[var(--text-primary)] max-w-[240px]">
        <span className="line-clamp-2">{v.title}</span>
      </td>
      <td className="px-4 py-3 text-[var(--text-secondary)] whitespace-nowrap">
        {v.company ?? '—'}
      </td>
      <td className="px-4 py-3 whitespace-nowrap font-medium text-[var(--text-primary)]">
        {formatSalary(v.salary_from, v.salary_to, v.salary_currency)}
      </td>
      <td className="px-4 py-3 text-[var(--text-secondary)] whitespace-nowrap">
        {v.region ?? '—'}
      </td>
      <td className="px-4 py-3">
        <ExperienceBadge value={v.experience} />
      </td>
      <td className="px-4 py-3">
        <EmploymentBadge value={v.employment} />
      </td>
      <td className="px-4 py-3 max-w-[180px]">
        {v.skills && v.skills.length > 0 ? (
          <div className="flex flex-wrap gap-1">
            {v.skills.slice(0, 3).map((s) => (
              <span key={s} className="badge bg-[var(--bg-hover)] text-[var(--text-secondary)]">
                {s}
              </span>
            ))}
            {v.skills.length > 3 && (
              <span className="badge bg-[var(--bg-hover)] text-[var(--text-muted)]">
                +{v.skills.length - 3}
              </span>
            )}
          </div>
        ) : (
          <span className="text-[var(--text-muted)]">—</span>
        )}
      </td>
      <td className="px-4 py-3">
        {v.url && (
          <a
            href={v.url}
            target="_blank"
            rel="noopener noreferrer"
            className="text-brand-400 hover:text-brand-300 transition-colors"
          >
            <ExternalLink size={14} />
          </a>
        )}
      </td>
    </motion.tr>
  )
}
