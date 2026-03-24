import { AnimatePresence, motion } from 'framer-motion'
import { Sidebar } from './components/Sidebar'
import { SearchPage } from './pages/SearchPage'
import { AnalyticsPage } from './pages/AnalyticsPage'
import { ComparePage } from './pages/ComparePage'
import { useAppStore } from './stores/useAppStore'

export default function App() {
  const { activeTab } = useAppStore()

  const pages = {
    search: <SearchPage />,
    analytics: <AnalyticsPage />,
    compare: <ComparePage />,
  }

  return (
    <div className="min-h-screen flex bg-[var(--bg-primary)]">
      <div className="flex w-full max-w-screen-xl mx-auto p-6 gap-6">
        <Sidebar />

        <main className="flex-1 min-w-0">
          <AnimatePresence mode="wait">
            <motion.div
              key={activeTab}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.2 }}
            >
              {pages[activeTab]}
            </motion.div>
          </AnimatePresence>
        </main>
      </div>
    </div>
  )
}
