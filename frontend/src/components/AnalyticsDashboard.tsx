import { motion } from 'framer-motion'
import { BarChart2, Users, Briefcase, TrendingUp } from 'lucide-react'
import { KpiCard } from './KpiCard'
import { BarChartCard, PieChartCard, SkillsChart, CompareChart } from './Charts'
import { CardSkeleton } from './Skeleton'
import { useAppStore } from '../stores/useAppStore'

function fmt(n?: number) {
  if (!n) return '—'
  return n.toLocaleString('ru') + ' ₽'
}

export function AnalyticsDashboard() {
  const { analytics, loadingAnalytics } = useAppStore()

  if (loadingAnalytics) {
    return (
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {Array.from({ length: 8 }).map((_, i) => (
          <CardSkeleton key={i} />
        ))}
      </div>
    )
  }

  if (!analytics) {
    return (
      <div className="flex flex-col items-center justify-center py-20 text-[var(--text-muted)]">
        <BarChart2 size={48} className="mb-4 opacity-30" />
        <p className="text-sm">Выполните поиск, чтобы увидеть аналитику</p>
      </div>
    )
  }

  const vs = analytics.vacancy_salary
  const rs = analytics.resume_salary

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="space-y-6"
    >
      {/* KPI row */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <KpiCard
          label="Вакансий"
          value={analytics.total_vacancies.toLocaleString('ru')}
          icon={<Briefcase size={18} />}
          color="brand"
          delay={0}
        />
        <KpiCard
          label="Резюме"
          value={analytics.total_resumes.toLocaleString('ru')}
          icon={<Users size={18} />}
          color="green"
          delay={0.05}
        />
        <KpiCard
          label="Средняя зарплата (вакансии)"
          value={fmt(vs?.mean)}
          sub={vs ? `Медиана: ${fmt(vs.median)}` : undefined}
          icon={<TrendingUp size={18} />}
          color="amber"
          delay={0.1}
        />
        <KpiCard
          label="Средняя зарплата (резюме)"
          value={fmt(rs?.mean)}
          sub={rs ? `Медиана: ${fmt(rs.median)}` : undefined}
          icon={<TrendingUp size={18} />}
          color="green"
          delay={0.15}
        />
      </div>

      {/* Salary range row */}
      {(vs || rs) && (
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {vs && (
            <>
              <KpiCard label="Мин. зарплата (вак.)" value={fmt(vs.min)} color="brand" delay={0.2} />
              <KpiCard label="Макс. зарплата (вак.)" value={fmt(vs.max)} color="brand" delay={0.25} />
            </>
          )}
          {rs && (
            <>
              <KpiCard label="Мин. зарплата (рез.)" value={fmt(rs.min)} color="green" delay={0.3} />
              <KpiCard label="Макс. зарплата (рез.)" value={fmt(rs.max)} color="green" delay={0.35} />
            </>
          )}
        </div>
      )}

      {/* Charts grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {analytics.compare && (
          <CompareChart
            vacancySalary={analytics.vacancy_salary}
            resumeSalary={analytics.resume_salary}
            vacanciesCount={analytics.compare.vacancies_count}
            resumesCount={analytics.compare.resumes_count}
            demandRatio={analytics.compare.demand_ratio}
            delay={0.1}
          />
        )}

        <BarChartCard
          title="Распределение по регионам"
          data={analytics.by_region}
          color="#6366f1"
          delay={0.15}
        />

        <PieChartCard
          title="Занятость"
          data={analytics.by_employment}
          delay={0.2}
        />

        <BarChartCard
          title="Распределение по компаниям (топ-10)"
          data={analytics.by_company}
          color="#22c55e"
          delay={0.25}
        />

        <PieChartCard
          title="График работы"
          data={analytics.by_schedule}
          delay={0.3}
        />

        <BarChartCard
          title="Распределение по опыту"
          data={analytics.by_experience}
          color="#f59e0b"
          delay={0.35}
        />

        {analytics.top_skills.length > 0 && (
          <SkillsChart data={analytics.top_skills} delay={0.4} />
        )}
      </div>
    </motion.div>
  )
}
