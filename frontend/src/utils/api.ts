import axios from 'axios'

export const api = axios.create({
  baseURL: '/api/v1',
  headers: { 'Content-Type': 'application/json' },
})

// Types
export interface Vacancy {
  id: number
  hh_id: string
  title: string
  company?: string
  salary_from?: number
  salary_to?: number
  salary_currency?: string
  salary_gross?: boolean
  region?: string
  experience?: string
  employment?: string
  schedule?: string
  url?: string
  published_at?: string
  skills?: string[]
}

export interface Resume {
  id: number
  hh_id: string
  title: string
  region?: string
  salary?: number
  salary_currency?: string
  experience_years?: number
  experience_label?: string
  employment?: string
  schedule?: string
  url?: string
  updated_at?: string
  age?: number
  gender?: string
}

export interface SalaryStats {
  mean?: number
  median?: number
  min?: number
  max?: number
  count: number
  currency: string
}

export interface DistributionItem {
  label: string
  count: number
  percent: number
}

export interface SkillItem {
  skill: string
  count: number
  percent: number
}

export interface AnalyticsReport {
  query: string
  mode: string
  total_vacancies: number
  total_resumes: number
  vacancy_salary?: SalaryStats
  resume_salary?: SalaryStats
  by_region: DistributionItem[]
  by_company: DistributionItem[]
  by_employment: DistributionItem[]
  by_schedule: DistributionItem[]
  by_experience: DistributionItem[]
  top_skills: SkillItem[]
  compare?: {
    vacancies_count: number
    resumes_count: number
    demand_ratio: number
    vacancy_salary: SalaryStats
    resume_salary: SalaryStats
  }
}

export interface SearchParams {
  query: string
  region?: string
  salary_from?: number
  salary_to?: number
  experience?: string
  employment?: string
  schedule?: string
  date_from?: string
  date_to?: string
  mode: 'vacancies' | 'resumes' | 'both'
  per_page?: number
  pages?: number
}

export interface SearchResponse {
  vacancies: Vacancy[]
  resumes: Resume[]
  total_vacancies: number
  total_resumes: number
}

export interface ListResponse<T> {
  items: T[]
  total: number
}

// API calls
export const searchApi = {
  search: (params: SearchParams) =>
    api.post<SearchResponse>('/search/', params).then(r => r.data),

  listVacancies: (params: Record<string, unknown>) =>
    api.get<ListResponse<Vacancy>>('/search/vacancies', { params }).then(r => r.data),

  listResumes: (params: Record<string, unknown>) =>
    api.get<ListResponse<Resume>>('/search/resumes', { params }).then(r => r.data),
}

export const analyticsApi = {
  getReport: (query: string, mode: string, region?: string) =>
    api.get<AnalyticsReport>('/analytics/', { params: { query, mode, region } }).then(r => r.data),
}

export const metaApi = {
  getAreas: () =>
    api.get<{ items: { id: string; name: string; parent: string }[] }>('/meta/areas').then(r => r.data),
}

export function exportUrl(type: 'vacancies' | 'resumes', fmt: string, query?: string, region?: string) {
  const p = new URLSearchParams({ fmt })
  if (query) p.set('query', query)
  if (region) p.set('region', region)
  return `/api/v1/export/${type}?${p.toString()}`
}

export function formatSalary(from?: number, to?: number, currency?: string): string {
  const curr = currency === 'RUR' || currency === 'RUB' ? '₽' : currency ?? ''
  if (from && to) return `${from.toLocaleString('ru')} – ${to.toLocaleString('ru')} ${curr}`
  if (from) return `от ${from.toLocaleString('ru')} ${curr}`
  if (to) return `до ${to.toLocaleString('ru')} ${curr}`
  return '—'
}
