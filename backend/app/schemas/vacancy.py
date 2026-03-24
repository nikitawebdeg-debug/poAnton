from pydantic import BaseModel, Field
from typing import Optional, List
from datetime import datetime


class VacancyOut(BaseModel):
    id: int
    hh_id: str
    title: str
    company: Optional[str]
    salary_from: Optional[float]
    salary_to: Optional[float]
    salary_currency: Optional[str]
    salary_gross: Optional[bool]
    region: Optional[str]
    experience: Optional[str]
    employment: Optional[str]
    schedule: Optional[str]
    url: Optional[str]
    published_at: Optional[datetime]
    skills: Optional[List[str]]

    model_config = {"from_attributes": True}


class SearchParams(BaseModel):
    query: str = Field(..., min_length=1, description="Keywords / specialization")
    region: Optional[str] = None
    salary_from: Optional[int] = None
    salary_to: Optional[int] = None
    experience: Optional[str] = None
    employment: Optional[str] = None
    schedule: Optional[str] = None
    company: Optional[str] = None
    date_from: Optional[str] = None
    date_to: Optional[str] = None
    mode: str = Field("vacancies", pattern="^(vacancies|resumes|both)$")
    per_page: int = Field(50, ge=1, le=100)
    pages: int = Field(5, ge=1, le=20)
