from pydantic import BaseModel
from typing import List, Optional, Dict, Any


class SalaryStats(BaseModel):
    mean: Optional[float]
    median: Optional[float]
    min: Optional[float]
    max: Optional[float]
    count: int
    currency: str = "RUR"


class DistributionItem(BaseModel):
    label: str
    count: int
    percent: float


class SkillItem(BaseModel):
    skill: str
    count: int
    percent: float


class CompareStats(BaseModel):
    vacancies_count: int
    resumes_count: int
    demand_ratio: float
    vacancy_salary: SalaryStats
    resume_salary: SalaryStats


class AnalyticsReport(BaseModel):
    query: str
    mode: str
    total_vacancies: int
    total_resumes: int
    vacancy_salary: Optional[SalaryStats]
    resume_salary: Optional[SalaryStats]
    by_region: List[DistributionItem]
    by_company: List[DistributionItem]
    by_employment: List[DistributionItem]
    by_schedule: List[DistributionItem]
    by_experience: List[DistributionItem]
    top_skills: List[SkillItem]
    compare: Optional[CompareStats]
