import { AnalyticsDashboard } from '../components/AnalyticsDashboard'

export function AnalyticsPage() {
  return (
    <div className="space-y-4">
      <div>
        <h2 className="text-lg font-semibold text-[var(--text-primary)]">Аналитика рынка</h2>
        <p className="text-sm text-[var(--text-muted)] mt-0.5">
          Статистика по собранным данным
        </p>
      </div>
      <AnalyticsDashboard />
    </div>
  )
}
