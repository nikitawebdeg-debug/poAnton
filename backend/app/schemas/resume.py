from pydantic import BaseModel
from typing import Optional
from datetime import datetime


class ResumeOut(BaseModel):
    id: int
    hh_id: str
    title: str
    region: Optional[str]
    salary: Optional[float]
    salary_currency: Optional[str]
    experience_years: Optional[float]
    experience_label: Optional[str]
    employment: Optional[str]
    schedule: Optional[str]
    url: Optional[str]
    updated_at: Optional[datetime]
    age: Optional[int]
    gender: Optional[str]

    model_config = {"from_attributes": True}
