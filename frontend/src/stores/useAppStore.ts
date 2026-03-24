import { create } from 'zustand'
import type { SearchParams, Vacancy, Resume, AnalyticsReport } from '../utils/api'

type Mode = 'vacancies' | 'resumes' | 'both'

interface AppState {
  // Search
  searchParams: SearchParams
  setSearchParams: (p: Partial<SearchParams>) => void

  // Results
  vacancies: Vacancy[]
  resumes: Resume[]
  totalVacancies: number
  totalResumes: number
  setResults: (v: Vacancy[], r: Resume[], tv: number, tr: number) => void

  // Analytics
  analytics: AnalyticsReport | null
  setAnalytics: (a: AnalyticsReport | null) => void

  // Loading
  searching: boolean
  setSearching: (v: boolean) => void
  loadingAnalytics: boolean
  setLoadingAnalytics: (v: boolean) => void

  // UI
  activeTab: 'search' | 'analytics' | 'compare'
  setActiveTab: (t: 'search' | 'analytics' | 'compare') => void
}

export const useAppStore = create<AppState>((set) => ({
  searchParams: {
    query: '',
    mode: 'both',
    per_page: 50,
    pages: 5,
  },
  setSearchParams: (p) =>
    set((s) => ({ searchParams: { ...s.searchParams, ...p } })),

  vacancies: [],
  resumes: [],
  totalVacancies: 0,
  totalResumes: 0,
  setResults: (v, r, tv, tr) =>
    set({ vacancies: v, resumes: r, totalVacancies: tv, totalResumes: tr }),

  analytics: null,
  setAnalytics: (a) => set({ analytics: a }),

  searching: false,
  setSearching: (v) => set({ searching: v }),
  loadingAnalytics: false,
  setLoadingAnalytics: (v) => set({ loadingAnalytics: v }),

  activeTab: 'search',
  setActiveTab: (t) => set({ activeTab: t }),
}))
