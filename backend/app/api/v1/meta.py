from fastapi import APIRouter
from app.parsers.hh_client import hh_client

router = APIRouter(prefix="/meta", tags=["meta"])


@router.get("/areas", summary="Get all regions from HH.ru")
async def get_areas():
    areas = await hh_client.get_areas()
    return {"items": areas}
