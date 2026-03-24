"""
Orchestrates search: fetches from HH API, upserts into DB, returns results.
"""
import logging
from typing import Optional
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select, or_

from app.parsers.hh_client import hh_client
from app.models.vacancy import Vacancy
from app.models.resume import Resume
from app.schemas.vacancy import SearchParams

logger = logging.getLogger(__name__)


async def run_search(params: SearchParams, db: AsyncSession) -> dict:
    result = {"vacancies": [], "resumes": []}

    if params.mode in ("vacancies", "both"):
        raw_vacancies = await hh_client.fetch_all_vacancies(
            query=params.query,
            region=params.region,
            salary_from=params.salary_from,
            salary_to=params.salary_to,
            experience=params.experience,
            employment=params.employment,
            schedule=params.schedule,
            date_from=params.date_from,
            date_to=params.date_to,
            per_page=params.per_page,
            max_pages=params.pages,
        )
        result["vacancies"] = await _upsert_vacancies(raw_vacancies, db)

    if params.mode in ("resumes", "both"):
        raw_resumes = await hh_client.fetch_all_resumes(
            query=params.query,
            region=params.region,
            salary_from=params.salary_from,
            experience=params.experience,
            employment=params.employment,
            schedule=params.schedule,
            per_page=params.per_page,
            max_pages=params.pages,
        )
        result["resumes"] = await _upsert_resumes(raw_resumes, db)

    return result


async def _upsert_vacancies(items: list[dict], db: AsyncSession) -> list[Vacancy]:
    saved = []
    for item in items:
        existing = await db.scalar(
            select(Vacancy).where(Vacancy.hh_id == item["hh_id"])
        )
        if existing:
            for k, v in item.items():
                setattr(existing, k, v)
            saved.append(existing)
        else:
            obj = Vacancy(**item)
            db.add(obj)
            saved.append(obj)
    await db.commit()
    for s in saved:
        await db.refresh(s)
    return saved


async def _upsert_resumes(items: list[dict], db: AsyncSession) -> list[Resume]:
    saved = []
    for item in items:
        existing = await db.scalar(
            select(Resume).where(Resume.hh_id == item["hh_id"])
        )
        if existing:
            for k, v in item.items():
                setattr(existing, k, v)
            saved.append(existing)
        else:
            obj = Resume(**item)
            db.add(obj)
            saved.append(obj)
    await db.commit()
    for s in saved:
        await db.refresh(s)
    return saved


async def get_vacancies(
    db: AsyncSession,
    query: Optional[str] = None,
    region: Optional[str] = None,
    company: Optional[str] = None,
    experience: Optional[str] = None,
    employment: Optional[str] = None,
    salary_from: Optional[float] = None,
    salary_to: Optional[float] = None,
    limit: int = 100,
    offset: int = 0,
) -> tuple[list[Vacancy], int]:
    stmt = select(Vacancy)
    if query:
        stmt = stmt.where(Vacancy.title.ilike(f"%{query}%"))
    if region:
        stmt = stmt.where(Vacancy.region.ilike(f"%{region}%"))
    if company:
        stmt = stmt.where(Vacancy.company.ilike(f"%{company}%"))
    if experience:
        stmt = stmt.where(Vacancy.experience == experience)
    if employment:
        stmt = stmt.where(Vacancy.employment == employment)
    if salary_from:
        stmt = stmt.where(
            or_(Vacancy.salary_from >= salary_from, Vacancy.salary_to >= salary_from)
        )
    if salary_to:
        stmt = stmt.where(
            or_(Vacancy.salary_from <= salary_to, Vacancy.salary_to <= salary_to)
        )

    from sqlalchemy import func, select as sel

    count_stmt = sel(func.count()).select_from(stmt.subquery())
    total = await db.scalar(count_stmt) or 0

    stmt = stmt.order_by(Vacancy.published_at.desc()).limit(limit).offset(offset)
    rows = await db.scalars(stmt)
    return list(rows), total


async def get_resumes(
    db: AsyncSession,
    query: Optional[str] = None,
    region: Optional[str] = None,
    experience: Optional[str] = None,
    employment: Optional[str] = None,
    salary_from: Optional[float] = None,
    salary_to: Optional[float] = None,
    limit: int = 100,
    offset: int = 0,
) -> tuple[list[Resume], int]:
    stmt = select(Resume)
    if query:
        stmt = stmt.where(Resume.title.ilike(f"%{query}%"))
    if region:
        stmt = stmt.where(Resume.region.ilike(f"%{region}%"))
    if experience:
        stmt = stmt.where(Resume.experience_label == experience)
    if employment:
        stmt = stmt.where(Resume.employment == employment)
    if salary_from:
        stmt = stmt.where(Resume.salary >= salary_from)
    if salary_to:
        stmt = stmt.where(Resume.salary <= salary_to)

    from sqlalchemy import func, select as sel

    count_stmt = sel(func.count()).select_from(stmt.subquery())
    total = await db.scalar(count_stmt) or 0

    stmt = stmt.order_by(Resume.updated_at.desc()).limit(limit).offset(offset)
    rows = await db.scalars(stmt)
    return list(rows), total
