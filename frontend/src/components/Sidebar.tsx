import { motion } from 'framer-motion'
import { BarChart2, Search, GitCompare, Zap } from 'lucide-react'
import clsx from 'clsx'
import { useAppStore } from '../stores/useAppStore'

const NAV = [
  { key: 'search', label: 'Поиск', icon: Search },
  { key: 'analytics', label: 'Аналитика', icon: BarChart2 },
  { key: 'compare', label: 'Сравнение', icon: GitCompare },
] as const

type Tab = typeof NAV[number]['key']

export function Sidebar() {
  const { activeTab, setActiveTab } = useAppStore()

  return (
    <aside className="w-56 shrink-0 flex flex-col gap-1 border-r border-[var(--border)] pr-4">
      {/* Logo */}
      <div className="flex items-center gap-2 px-3 py-4 mb-4">
        <div className="h-7 w-7 rounded-lg bg-brand-600 flex items-center justify-center">
          <Zap size={14} className="text-white" />
        </div>
        <span className="font-semibold text-[var(--text-primary)]">HR Analytics</span>
      </div>

      {NAV.map((item) => {
        const Icon = item.icon
        const active = activeTab === item.key
        return (
          <button
            key={item.key}
            onClick={() => setActiveTab(item.key)}
            className={clsx(
              'relative flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition-colors',
              active
                ? 'text-[var(--text-primary)]'
                : 'text-[var(--text-muted)] hover:text-[var(--text-secondary)] hover:bg-[var(--bg-hover)]'
            )}
          >
            {active && (
              <motion.div
                layoutId="nav-active"
                className="absolute inset-0 rounded-lg bg-[var(--bg-hover)] border border-[var(--border)]"
                transition={{ type: 'spring', stiffness: 400, damping: 35 }}
              />
            )}
            <Icon size={16} className="relative z-10" />
            <span className="relative z-10">{item.label}</span>
          </button>
        )
      })}
    </aside>
  )
}
