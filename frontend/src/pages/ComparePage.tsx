import { motion } from 'framer-motion'
import { GitCompare } from 'lucide-react'
import { useAppStore } from '../stores/useAppStore'
import { KpiCard } from '../components/KpiCard'
import { BarChartCard } from '../components/Charts'

function fmt(n?: number) {
  if (!n) return '—'
  return n.toLocaleString('ru') + ' ₽'
}

export function ComparePage() {
  const { analytics } = useAppStore()

  if (!analytics?.compare) {
    return (
      <div className="flex flex-col items-center justify-center py-20 text-[var(--text-muted)]">
        <GitCompare size={48} className="mb-4 opacity-30" />
        <p className="text-sm">
          Выполните поиск в режиме <strong className="text-brand-400">«Сравнение»</strong>, чтобы увидеть анализ спроса и предложения
        </p>
      </div>
    )
  }

  const c = analytics.compare
  const vs = c.vacancy_salary
  const rs = c.resume_salary

  const isHot = c.demand_ratio > 2
  const isBalanced = c.demand_ratio >= 0.8 && c.demand_ratio <= 2
  const label = isHot ? 'Дефицит кандидатов' : isBalanced ? 'Рынок сбалансирован' : 'Переизбыток кандидатов'
  const color: 'red' | 'green' | 'amber' = isHot ? 'red' : isBalanced ? 'green' : 'amber'

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="space-y-6"
    >
      <div>
        <h2 className="text-lg font-semibold text-[var(--text-primary)]">
          Спрос vs Предложение
        </h2>
        <p className="text-sm text-[var(--text-muted)] mt-0.5">
          {analytics.query}
        </p>
      </div>

      {/* Market signal */}
      <div className="card border-l-4 border-l-brand-500">
        <div className="flex items-center gap-3">
          <div>
            <div className="text-sm font-medium text-[var(--text-primary)]">{label}</div>
            <div className="text-xs text-[var(--text-muted)] mt-0.5">
              На {c.vacancies_count} вакансий приходится {c.resumes_count} резюме
              (соотношение {c.demand_ratio}x)
            </div>
          </div>
        </div>
      </div>

      {/* KPIs */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <KpiCard label="Вакансий" value={c.vacancies_count.toLocaleString('ru')} color="brand" delay={0} />
        <KpiCard label="Резюме" value={c.resumes_count.toLocaleString('ru')} color="green" delay={0.05} />
        <KpiCard
          label="Соотношение"
          value={`${c.demand_ratio}x`}
          sub={label}
          color={color}
          delay={0.1}
        />
        <KpiCard
          label="Разрыв в зарплате"
          value={
            vs.mean && rs.mean
              ? fmt(Math.abs(vs.mean - rs.mean))
              : '—'
          }
          sub={vs.mean && rs.mean
            ? vs.mean > rs.mean
              ? 'Вакансии платят больше'
              : 'Кандидаты просят больше'
            : undefined}
          color="amber"
          delay={0.15}
        />
      </div>

      {/* Salary comparison */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <KpiCard label="Ср. зарплата (вакансии)" value={fmt(vs.mean)} color="brand" delay={0.2} />
        <KpiCard label="Медиана (вакансии)" value={fmt(vs.median)} color="brand" delay={0.25} />
        <KpiCard label="Ср. зарплата (резюме)" value={fmt(rs.mean)} color="green" delay={0.3} />
        <KpiCard label="Медиана (резюме)" value={fmt(rs.median)} color="green" delay={0.35} />
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <BarChartCard
          title="Опыт: вакансии vs резюме"
          data={analytics.by_experience}
          color="#6366f1"
          delay={0.1}
        />
        <BarChartCard
          title="Занятость"
          data={analytics.by_employment}
          color="#22c55e"
          delay={0.15}
        />
      </div>
    </motion.div>
  )
}
