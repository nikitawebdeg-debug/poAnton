from fastapi import APIRouter, Depends, Query
from sqlalchemy.ext.asyncio import AsyncSession
from typing import Optional

from app.core.database import get_db
from app.services.analytics_service import build_analytics
from app.schemas.analytics import AnalyticsReport

router = APIRouter(prefix="/analytics", tags=["analytics"])


@router.get("/", response_model=AnalyticsReport, summary="Get analytics report")
async def analytics(
    query: str = Query(..., description="Search query for filtering stored data"),
    mode: str = Query("both", pattern="^(vacancies|resumes|both)$"),
    region: Optional[str] = Query(None),
    db: AsyncSession = Depends(get_db),
):
    return await build_analytics(db, query=query, mode=mode, region=region)
