"""
HH.ru Public API client with rate limiting, retry logic, and anti-block measures.
Uses the official public API (no scraping) — compliant with hh.ru terms.
"""
import asyncio
import random
import logging
from typing import Any, Optional
from datetime import datetime

import httpx
from tenacity import (
    retry,
    stop_after_attempt,
    wait_exponential,
    retry_if_exception_type,
    before_sleep_log,
)
from app.core.config import settings

logger = logging.getLogger(__name__)

EXPERIENCE_MAP = {
    "noExperience": "Без опыта",
    "between1And3": "1–3 года",
    "between3And6": "3–6 лет",
    "moreThan6": "Более 6 лет",
}

EMPLOYMENT_MAP = {
    "full": "Полная занятость",
    "part": "Частичная занятость",
    "project": "Проектная работа",
    "volunteer": "Волонтерство",
    "probation": "Стажировка",
}

SCHEDULE_MAP = {
    "fullDay": "Полный день",
    "shift": "Сменный график",
    "flexible": "Гибкий график",
    "remote": "Удалённая работа",
    "flyInFlyOut": "Вахтовый метод",
}


def _jitter(base: float) -> float:
    return base + random.uniform(0.1, 0.4)


class HHClient:
    def __init__(self):
        self._client: Optional[httpx.AsyncClient] = None

    async def _get_client(self) -> httpx.AsyncClient:
        if self._client is None or self._client.is_closed:
            self._client = httpx.AsyncClient(
                base_url=settings.HH_API_BASE,
                headers={
                    "User-Agent": settings.HH_USER_AGENT,
                    "Accept": "application/json",
                    "Accept-Language": "ru-RU,ru;q=0.9",
                    "HH-User-Agent": settings.HH_USER_AGENT,
                },
                timeout=30.0,
                follow_redirects=True,
            )
        return self._client

    async def close(self):
        if self._client and not self._client.is_closed:
            await self._client.aclose()

    @retry(
        stop=stop_after_attempt(5),
        wait=wait_exponential(multiplier=1, min=1, max=30),
        retry=retry_if_exception_type((httpx.TimeoutException, httpx.ConnectError)),
        before_sleep=before_sleep_log(logger, logging.WARNING),
        reraise=True,
    )
    async def _get(self, path: str, params: dict) -> dict:
        client = await self._get_client()
        await asyncio.sleep(_jitter(settings.RATE_LIMIT_DELAY))
        resp = await client.get(path, params=params)

        if resp.status_code == 429:
            retry_after = int(resp.headers.get("Retry-After", 10))
            logger.warning("Rate limited. Sleeping %ds", retry_after)
            await asyncio.sleep(retry_after)
            resp = await client.get(path, params=params)

        resp.raise_for_status()
        return resp.json()

    # ------------------------------------------------------------------
    # Vacancies
    # ------------------------------------------------------------------

    async def fetch_vacancies_page(self, params: dict, page: int) -> dict:
        p = {**params, "page": page, "per_page": params.get("per_page", 50)}
        return await self._get("/vacancies", p)

    async def fetch_all_vacancies(
        self,
        query: str,
        region: Optional[str] = None,
        salary_from: Optional[int] = None,
        salary_to: Optional[int] = None,
        experience: Optional[str] = None,
        employment: Optional[str] = None,
        schedule: Optional[str] = None,
        date_from: Optional[str] = None,
        date_to: Optional[str] = None,
        per_page: int = 50,
        max_pages: int = 5,
    ) -> list[dict]:
        params: dict[str, Any] = {"text": query, "per_page": per_page}
        if region:
            area_id = await self._resolve_area(region)
            if area_id:
                params["area"] = area_id
        if salary_from:
            params["salary"] = salary_from
        if experience:
            params["experience"] = experience
        if employment:
            params["employment"] = employment
        if schedule:
            params["schedule"] = schedule
        if date_from:
            params["date_from"] = date_from
        if date_to:
            params["date_to"] = date_to

        first = await self.fetch_vacancies_page(params, 0)
        total_pages = min(first.get("pages", 1), max_pages)
        items = first.get("items", [])

        for page in range(1, total_pages):
            try:
                data = await self.fetch_vacancies_page(params, page)
                items.extend(data.get("items", []))
            except Exception as e:
                logger.error("Failed page %d: %s", page, e)
                break

        return [self._normalize_vacancy(v) for v in items]

    def _normalize_vacancy(self, raw: dict) -> dict:
        salary = raw.get("salary") or {}
        return {
            "hh_id": str(raw.get("id", "")),
            "title": raw.get("name", ""),
            "company": (raw.get("employer") or {}).get("name"),
            "salary_from": salary.get("from"),
            "salary_to": salary.get("to"),
            "salary_currency": salary.get("currency"),
            "salary_gross": salary.get("gross"),
            "region": (raw.get("area") or {}).get("name"),
            "experience": EXPERIENCE_MAP.get(
                (raw.get("experience") or {}).get("id", ""), None
            ),
            "employment": EMPLOYMENT_MAP.get(
                (raw.get("employment") or {}).get("id", ""), None
            ),
            "schedule": SCHEDULE_MAP.get(
                (raw.get("schedule") or {}).get("id", ""), None
            ),
            "url": raw.get("alternate_url"),
            "published_at": _parse_dt(raw.get("published_at")),
            "skills": [s["name"] for s in raw.get("key_skills", [])],
        }

    # ------------------------------------------------------------------
    # Resumes
    # ------------------------------------------------------------------

    async def fetch_all_resumes(
        self,
        query: str,
        region: Optional[str] = None,
        salary_from: Optional[int] = None,
        experience: Optional[str] = None,
        employment: Optional[str] = None,
        schedule: Optional[str] = None,
        per_page: int = 50,
        max_pages: int = 5,
    ) -> list[dict]:
        params: dict[str, Any] = {"text": query, "per_page": per_page}
        if region:
            area_id = await self._resolve_area(region)
            if area_id:
                params["area"] = area_id
        if salary_from:
            params["salary_from"] = salary_from
        if experience:
            params["experience"] = experience
        if employment:
            params["employment"] = employment
        if schedule:
            params["schedule"] = schedule

        first = await self._get("/resumes", params)
        total_pages = min(first.get("pages", 1), max_pages)
        items = first.get("items", [])

        for page in range(1, total_pages):
            try:
                data = await self._get("/resumes", {**params, "page": page})
                items.extend(data.get("items", []))
            except Exception as e:
                logger.error("Resume page %d failed: %s", page, e)
                break

        return [self._normalize_resume(r) for r in items]

    def _normalize_resume(self, raw: dict) -> dict:
        salary = raw.get("salary") or {}
        exp = raw.get("total_experience") or {}
        exp_months = exp.get("months", 0) or 0
        exp_years = round(exp_months / 12, 1)

        exp_label = None
        if exp_months == 0:
            exp_label = "Без опыта"
        elif exp_months < 12:
            exp_label = "Менее года"
        elif exp_months < 36:
            exp_label = "1–3 года"
        elif exp_months < 72:
            exp_label = "3–6 лет"
        else:
            exp_label = "Более 6 лет"

        return {
            "hh_id": str(raw.get("id", "")),
            "title": raw.get("title", ""),
            "region": (raw.get("area") or {}).get("name"),
            "salary": salary.get("amount"),
            "salary_currency": salary.get("currency"),
            "experience_years": exp_years,
            "experience_label": exp_label,
            "employment": EMPLOYMENT_MAP.get(
                (raw.get("employment") or {}).get("id", ""), None
            ),
            "schedule": SCHEDULE_MAP.get(
                (raw.get("schedule") or {}).get("id", ""), None
            ),
            "url": raw.get("alternate_url"),
            "updated_at": _parse_dt(raw.get("updated_at")),
            "age": raw.get("age"),
            "gender": (raw.get("gender") or {}).get("name"),
        }

    # ------------------------------------------------------------------
    # Area (region) resolution
    # ------------------------------------------------------------------

    _area_cache: dict[str, Optional[str]] = {}

    async def _resolve_area(self, region_name: str) -> Optional[str]:
        key = region_name.lower()
        if key in self._area_cache:
            return self._area_cache[key]
        try:
            data = await self._get("/areas", {})
            area_id = _find_area_id(data, key)
            self._area_cache[key] = area_id
            return area_id
        except Exception as e:
            logger.error("Area resolution failed: %s", e)
            return None

    async def get_areas(self) -> list[dict]:
        data = await self._get("/areas", {})
        result = []
        _flatten_areas(data, result)
        return result


def _find_area_id(areas: list, name: str) -> Optional[str]:
    for area in areas:
        if area.get("name", "").lower() == name:
            return area["id"]
        found = _find_area_id(area.get("areas", []), name)
        if found:
            return found
    return None


def _flatten_areas(areas: list, result: list, parent: str = ""):
    for area in areas:
        result.append({"id": area["id"], "name": area["name"], "parent": parent})
        _flatten_areas(area.get("areas", []), result, area["name"])


def _parse_dt(value: Optional[str]) -> Optional[datetime]:
    if not value:
        return None
    try:
        return datetime.fromisoformat(value.replace("Z", "+00:00"))
    except Exception:
        return None


hh_client = HHClient()
