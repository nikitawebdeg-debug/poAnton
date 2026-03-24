"""
Analytics: aggregates vacancy and resume data into statistics.
"""
from typing import Optional
from collections import Counter
import statistics

from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select

from app.models.vacancy import Vacancy
from app.models.resume import Resume
from app.schemas.analytics import (
    AnalyticsReport,
    SalaryStats,
    DistributionItem,
    SkillItem,
    CompareStats,
)


def _salary_stats(values: list[float], currency: str = "RUR") -> Optional[SalaryStats]:
    clean = [v for v in values if v and v > 0]
    if not clean:
        return SalaryStats(mean=None, median=None, min=None, max=None, count=0, currency=currency)
    return SalaryStats(
        mean=round(statistics.mean(clean), 0),
        median=round(statistics.median(clean), 0),
        min=round(min(clean), 0),
        max=round(max(clean), 0),
        count=len(clean),
        currency=currency,
    )


def _distribution(values: list[str], top_n: int = 10) -> list[DistributionItem]:
    counter = Counter(v for v in values if v)
    total = sum(counter.values())
    return [
        DistributionItem(label=label, count=count, percent=round(count / total * 100, 1))
        for label, count in counter.most_common(top_n)
    ]


def _mid_salary(v: Vacancy | None = None, r: Resume | None = None) -> Optional[float]:
    if v is not None:
        if v.salary_from and v.salary_to:
            return (v.salary_from + v.salary_to) / 2
        return v.salary_from or v.salary_to
    if r is not None:
        return r.salary
    return None


async def build_analytics(
    db: AsyncSession,
    query: str,
    mode: str,
    region: Optional[str] = None,
) -> AnalyticsReport:
    vacancies: list[Vacancy] = []
    resumes: list[Resume] = []

    if mode in ("vacancies", "both"):
        stmt = select(Vacancy)
        if query:
            stmt = stmt.where(Vacancy.title.ilike(f"%{query}%"))
        if region:
            stmt = stmt.where(Vacancy.region.ilike(f"%{region}%"))
        vacancies = list(await db.scalars(stmt))

    if mode in ("resumes", "both"):
        stmt = select(Resume)
        if query:
            stmt = stmt.where(Resume.title.ilike(f"%{query}%"))
        if region:
            stmt = stmt.where(Resume.region.ilike(f"%{region}%"))
        resumes = list(await db.scalars(stmt))

    # Salary arrays
    v_salaries = [s for v in vacancies if (s := _mid_salary(v=v)) is not None]
    r_salaries = [r.salary for r in resumes if r.salary]

    # Top skills
    all_skills: list[str] = []
    for v in vacancies:
        if v.skills:
            all_skills.extend(v.skills)
    skill_counter = Counter(all_skills)
    total_v = len(vacancies) or 1
    top_skills = [
        SkillItem(skill=s, count=c, percent=round(c / total_v * 100, 1))
        for s, c in skill_counter.most_common(20)
    ]

    # Compare
    compare = None
    if mode == "both":
        demand_ratio = len(vacancies) / max(len(resumes), 1)
        compare = CompareStats(
            vacancies_count=len(vacancies),
            resumes_count=len(resumes),
            demand_ratio=round(demand_ratio, 2),
            vacancy_salary=_salary_stats(v_salaries),
            resume_salary=_salary_stats(r_salaries),
        )

    return AnalyticsReport(
        query=query,
        mode=mode,
        total_vacancies=len(vacancies),
        total_resumes=len(resumes),
        vacancy_salary=_salary_stats(v_salaries) if vacancies else None,
        resume_salary=_salary_stats(r_salaries) if resumes else None,
        by_region=_distribution([v.region for v in vacancies] + [r.region for r in resumes]),
        by_company=_distribution([v.company for v in vacancies], top_n=15),
        by_employment=_distribution(
            [v.employment for v in vacancies] + [r.employment for r in resumes]
        ),
        by_schedule=_distribution(
            [v.schedule for v in vacancies] + [r.schedule for r in resumes]
        ),
        by_experience=_distribution(
            [v.experience for v in vacancies] + [r.experience_label for r in resumes]
        ),
        top_skills=top_skills,
        compare=compare,
    )
