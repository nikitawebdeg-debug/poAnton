from fastapi import APIRouter, Depends, Query
from fastapi.responses import StreamingResponse
from sqlalchemy.ext.asyncio import AsyncSession
from typing import Optional, Literal

from app.core.database import get_db
from app.services.search_service import get_vacancies, get_resumes
from app.services.export_service import export_vacancies, export_resumes

router = APIRouter(prefix="/export", tags=["export"])


@router.get("/vacancies", summary="Export vacancies to CSV/JSON/XLSX")
async def export_v(
    fmt: Literal["csv", "json", "xlsx"] = Query("csv"),
    query: Optional[str] = None,
    region: Optional[str] = None,
    limit: int = 1000,
    db: AsyncSession = Depends(get_db),
) -> StreamingResponse:
    items, _ = await get_vacancies(db, query=query, region=region, limit=limit)
    return export_vacancies(items, fmt)


@router.get("/resumes", summary="Export resumes to CSV/JSON/XLSX")
async def export_r(
    fmt: Literal["csv", "json", "xlsx"] = Query("csv"),
    query: Optional[str] = None,
    region: Optional[str] = None,
    limit: int = 1000,
    db: AsyncSession = Depends(get_db),
) -> StreamingResponse:
    items, _ = await get_resumes(db, query=query, region=region, limit=limit)
    return export_resumes(items, fmt)
