import { motion } from 'framer-motion'
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  Legend,
} from 'recharts'
import type { DistributionItem, SkillItem } from '../utils/api'

const COLORS = [
  '#6366f1', '#22c55e', '#f59e0b', '#ef4444', '#06b6d4',
  '#8b5cf6', '#ec4899', '#14b8a6', '#f97316', '#84cc16',
]

const tooltipStyle = {
  backgroundColor: '#1a1a27',
  border: '1px solid #2a2a3d',
  borderRadius: '8px',
  color: '#e2e4f0',
  fontSize: '13px',
}

interface BarChartCardProps {
  title: string
  data: DistributionItem[]
  color?: string
  delay?: number
}

export function BarChartCard({ title, data, color = '#6366f1', delay = 0 }: BarChartCardProps) {
  if (!data.length) return null
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, delay }}
      className="card"
    >
      <h4 className="text-sm font-medium text-[var(--text-secondary)] mb-4">{title}</h4>
      <ResponsiveContainer width="100%" height={220}>
        <BarChart data={data} margin={{ left: 0, right: 8, top: 4, bottom: 4 }}>
          <XAxis
            dataKey="label"
            tick={{ fill: '#5a5e78', fontSize: 11 }}
            axisLine={false}
            tickLine={false}
          />
          <YAxis
            tick={{ fill: '#5a5e78', fontSize: 11 }}
            axisLine={false}
            tickLine={false}
          />
          <Tooltip
            contentStyle={tooltipStyle}
            cursor={{ fill: 'rgba(99,102,241,0.08)' }}
            formatter={(val: number) => [`${val}`, 'Кол-во']}
          />
          <Bar dataKey="count" fill={color} radius={[4, 4, 0, 0]} />
        </BarChart>
      </ResponsiveContainer>
    </motion.div>
  )
}

interface PieChartCardProps {
  title: string
  data: DistributionItem[]
  delay?: number
}

export function PieChartCard({ title, data, delay = 0 }: PieChartCardProps) {
  if (!data.length) return null
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, delay }}
      className="card"
    >
      <h4 className="text-sm font-medium text-[var(--text-secondary)] mb-4">{title}</h4>
      <ResponsiveContainer width="100%" height={220}>
        <PieChart>
          <Pie
            data={data}
            dataKey="count"
            nameKey="label"
            cx="50%"
            cy="50%"
            innerRadius={55}
            outerRadius={85}
            paddingAngle={2}
          >
            {data.map((_, i) => (
              <Cell key={i} fill={COLORS[i % COLORS.length]} />
            ))}
          </Pie>
          <Tooltip
            contentStyle={tooltipStyle}
            formatter={(val: number, name: string) => [`${val}`, name]}
          />
          <Legend
            formatter={(val) => (
              <span style={{ color: '#8b8fa8', fontSize: 11 }}>{val}</span>
            )}
          />
        </PieChart>
      </ResponsiveContainer>
    </motion.div>
  )
}

interface SkillsChartProps {
  data: SkillItem[]
  delay?: number
}

export function SkillsChart({ data, delay = 0 }: SkillsChartProps) {
  if (!data.length) return null
  const top = data.slice(0, 15)
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, delay }}
      className="card col-span-2"
    >
      <h4 className="text-sm font-medium text-[var(--text-secondary)] mb-4">
        Топ навыков
      </h4>
      <div className="space-y-2">
        {top.map((s, i) => (
          <div key={s.skill} className="flex items-center gap-3">
            <span className="text-xs text-[var(--text-muted)] w-4 text-right">{i + 1}</span>
            <span className="text-sm text-[var(--text-primary)] w-40 truncate">{s.skill}</span>
            <div className="flex-1 h-1.5 bg-[var(--bg-hover)] rounded-full overflow-hidden">
              <motion.div
                initial={{ width: 0 }}
                animate={{ width: `${s.percent}%` }}
                transition={{ duration: 0.6, delay: delay + i * 0.03 }}
                className="h-full rounded-full bg-brand-500"
              />
            </div>
            <span className="text-xs text-[var(--text-muted)] w-10 text-right">
              {s.count}
            </span>
          </div>
        ))}
      </div>
    </motion.div>
  )
}

interface CompareChartProps {
  vacancySalary?: { mean?: number; median?: number }
  resumeSalary?: { mean?: number; median?: number }
  vacanciesCount: number
  resumesCount: number
  demandRatio: number
  delay?: number
}

export function CompareChart({
  vacancySalary,
  resumeSalary,
  vacanciesCount,
  resumesCount,
  demandRatio,
  delay = 0,
}: CompareChartProps) {
  const salaryData = [
    {
      name: 'Средняя зарплата',
      Вакансии: vacancySalary?.mean ?? 0,
      Резюме: resumeSalary?.mean ?? 0,
    },
    {
      name: 'Медиана',
      Вакансии: vacancySalary?.median ?? 0,
      Резюме: resumeSalary?.median ?? 0,
    },
  ]

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, delay }}
      className="card col-span-2"
    >
      <div className="flex items-center justify-between mb-4">
        <h4 className="text-sm font-medium text-[var(--text-secondary)]">
          Спрос vs Предложение
        </h4>
        <div className="flex gap-4 text-xs text-[var(--text-muted)]">
          <span>
            Вакансий: <strong className="text-brand-400">{vacanciesCount}</strong>
          </span>
          <span>
            Резюме: <strong className="text-green-400">{resumesCount}</strong>
          </span>
          <span>
            Соотношение: <strong className="text-amber-400">{demandRatio}x</strong>
          </span>
        </div>
      </div>
      <ResponsiveContainer width="100%" height={200}>
        <BarChart data={salaryData}>
          <XAxis
            dataKey="name"
            tick={{ fill: '#5a5e78', fontSize: 11 }}
            axisLine={false}
            tickLine={false}
          />
          <YAxis
            tick={{ fill: '#5a5e78', fontSize: 11 }}
            axisLine={false}
            tickLine={false}
            tickFormatter={(v) => `${(v / 1000).toFixed(0)}к`}
          />
          <Tooltip
            contentStyle={tooltipStyle}
            formatter={(val: number) => [`${val.toLocaleString('ru')} ₽`, '']}
          />
          <Legend formatter={(v) => <span style={{ color: '#8b8fa8', fontSize: 11 }}>{v}</span>} />
          <Bar dataKey="Вакансии" fill="#6366f1" radius={[4, 4, 0, 0]} />
          <Bar dataKey="Резюме" fill="#22c55e" radius={[4, 4, 0, 0]} />
        </BarChart>
      </ResponsiveContainer>
    </motion.div>
  )
}
