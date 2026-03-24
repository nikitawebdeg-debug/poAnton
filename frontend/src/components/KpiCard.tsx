import { motion } from 'framer-motion'
import clsx from 'clsx'

interface KpiCardProps {
  label: string
  value: string | number
  sub?: string
  color?: 'brand' | 'green' | 'amber' | 'red'
  icon?: React.ReactNode
  delay?: number
}

const colorMap = {
  brand: 'text-brand-400',
  green: 'text-green-400',
  amber: 'text-amber-400',
  red: 'text-red-400',
}

export function KpiCard({ label, value, sub, color = 'brand', icon, delay = 0 }: KpiCardProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.35, delay }}
      className="card flex flex-col gap-2 hover:border-brand-600/40 transition-colors"
    >
      <div className="flex items-center justify-between">
        <span className="text-xs font-medium text-[var(--text-muted)] uppercase tracking-wide">
          {label}
        </span>
        {icon && (
          <span className={clsx('opacity-60', colorMap[color])}>
            {icon}
          </span>
        )}
      </div>
      <div className={clsx('text-2xl font-semibold', colorMap[color])}>
        {value}
      </div>
      {sub && (
        <div className="text-xs text-[var(--text-muted)]">{sub}</div>
      )}
    </motion.div>
  )
}
