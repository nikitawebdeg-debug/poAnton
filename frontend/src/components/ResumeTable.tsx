import { motion } from 'framer-motion'
import { ExternalLink } from 'lucide-react'
import { TableRowSkeleton } from './Skeleton'
import { useAppStore } from '../stores/useAppStore'
import { formatSalary, exportUrl } from '../utils/api'
import type { Resume } from '../utils/api'

interface Props {
  loading?: boolean
}

export function ResumeTable({ loading }: Props) {
  const { resumes, searchParams } = useAppStore()

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between">
        <h3 className="text-sm font-medium text-[var(--text-secondary)]">
          Резюме <span className="text-green-400 ml-1">{resumes.length}</span>
        </h3>
        <div className="flex gap-2">
          {(['csv', 'xlsx', 'json'] as const).map((fmt) => (
            <a
              key={fmt}
              href={exportUrl('resumes', fmt, searchParams.query, searchParams.region)}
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
              {['Специализация', 'Регион', 'Зарплата', 'Опыт', 'Занятость', 'График', 'Возраст', ''].map(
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
            ) : resumes.length === 0 ? (
              <tr>
                <td colSpan={8} className="px-4 py-12 text-center text-[var(--text-muted)]">
                  Нет данных. Выполните поиск.
                </td>
              </tr>
            ) : (
              resumes.map((r, i) => <ResumeRow key={r.id} resume={r} index={i} />)
            )}
          </tbody>
        </table>
      </div>
    </div>
  )
}

function ResumeRow({ resume: r, index }: { resume: Resume; index: number }) {
  return (
    <motion.tr
      initial={{ opacity: 0, x: -8 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ duration: 0.2, delay: Math.min(index * 0.02, 0.4) }}
      className="hover:bg-[var(--bg-hover)] transition-colors"
    >
      <td className="px-4 py-3 font-medium text-[var(--text-primary)] max-w-[240px]">
        <span className="line-clamp-2">{r.title}</span>
      </td>
      <td className="px-4 py-3 text-[var(--text-secondary)] whitespace-nowrap">
        {r.region ?? '—'}
      </td>
      <td className="px-4 py-3 whitespace-nowrap font-medium text-[var(--text-primary)]">
        {r.salary
          ? formatSalary(r.salary, undefined, r.salary_currency)
          : '—'}
      </td>
      <td className="px-4 py-3">
        {r.experience_label ? (
          <span className="badge bg-green-900/40 text-green-300">{r.experience_label}</span>
        ) : (
          <span className="text-[var(--text-muted)]">—</span>
        )}
      </td>
      <td className="px-4 py-3 text-[var(--text-secondary)]">{r.employment ?? '—'}</td>
      <td className="px-4 py-3 text-[var(--text-secondary)]">{r.schedule ?? '—'}</td>
      <td className="px-4 py-3 text-[var(--text-secondary)]">{r.age ?? '—'}</td>
      <td className="px-4 py-3">
        {r.url && (
          <a
            href={r.url}
            target="_blank"
            rel="noopener noreferrer"
            className="text-green-400 hover:text-green-300 transition-colors"
          >
            <ExternalLink size={14} />
          </a>
        )}
      </td>
    </motion.tr>
  )
}
