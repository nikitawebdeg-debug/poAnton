from fastapi import APIRouter, Depends, BackgroundTasks
from sqlalchemy.ext.asyncio import AsyncSession

from app.core.database import get_db
from app.schemas.vacancy import SearchParams
from app.services.search_service import run_search, get_vacancies, get_resumes
from app.schemas.vacancy import VacancyOut
from app.schemas.resume import ResumeOut
from typing import Optional
from pydantic import BaseModel

router = APIRouter(prefix="/search", tags=["search"])


class SearchResponse(BaseModel):
    vacancies: list[VacancyOut]
    resumes: list[ResumeOut]
    total_vacancies: int
    total_resumes: int


@router.post("/", response_model=SearchResponse, summary="Search and collect data from HH.ru")
async def search(params: SearchParams, db: AsyncSession = Depends(get_db)):
    """
    Triggers HH.ru data collection and stores results in DB.
    Returns collected items immediately.
    """
    data = await run_search(params, db)
    return SearchResponse(
        vacancies=data["vacancies"],
        resumes=data["resumes"],
        total_vacancies=len(data["vacancies"]),
        total_resumes=len(data["resumes"]),
    )


@router.get("/vacancies", response_model=dict, summary="Query stored vacancies")
async def list_vacancies(
    query: Optional[str] = None,
    region: Optional[str] = None,
    company: Optional[str] = None,
    experience: Optional[str] = None,
    employment: Optional[str] = None,
    salary_from: Optional[float] = None,
    salary_to: Optional[float] = None,
    limit: int = 50,
    offset: int = 0,
    db: AsyncSession = Depends(get_db),
):
    items, total = await get_vacancies(
        db, query, region, company, experience, employment, salary_from, salary_to, limit, offset
    )
    return {"items": [VacancyOut.model_validate(i) for i in items], "total": total}


@router.get("/resumes", response_model=dict, summary="Query stored resumes")
async def list_resumes(
    query: Optional[str] = None,
    region: Optional[str] = None,
    experience: Optional[str] = None,
    employment: Optional[str] = None,
    salary_from: Optional[float] = None,
    salary_to: Optional[float] = None,
    limit: int = 50,
    offset: int = 0,
    db: AsyncSession = Depends(get_db),
):
    items, total = await get_resumes(
        db, query, region, experience, employment, salary_from, salary_to, limit, offset
    )
    return {"items": [ResumeOut.model_validate(i) for i in items], "total": total}
