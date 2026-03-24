from fastapi import APIRouter
from app.api.v1 import search, analytics, export, meta

router = APIRouter(prefix="/api/v1")
router.include_router(search.router)
router.include_router(analytics.router)
router.include_router(export.router)
router.include_router(meta.router)
