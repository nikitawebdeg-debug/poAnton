"""
Export: vacancy/resume data to CSV, JSON, XLSX.
"""
import io
import json
from typing import Literal
import pandas as pd
from fastapi.responses import StreamingResponse

from app.models.vacancy import Vacancy
from app.models.resume import Resume


def _vacancy_row(v: Vacancy) -> dict:
    return {
        "ID (HH)": v.hh_id,
        "Название": v.title,
        "Компания": v.company,
        "Зарплата от": v.salary_from,
        "Зарплата до": v.salary_to,
        "Валюта": v.salary_currency,
        "Регион": v.region,
        "Опыт": v.experience,
        "Занятость": v.employment,
        "График": v.schedule,
        "Навыки": ", ".join(v.skills) if v.skills else "",
        "Дата публикации": v.published_at,
        "Ссылка": v.url,
    }


def _resume_row(r: Resume) -> dict:
    return {
        "ID (HH)": r.hh_id,
        "Специализация": r.title,
        "Регион": r.region,
        "Зарплата": r.salary,
        "Валюта": r.salary_currency,
        "Опыт (лет)": r.experience_years,
        "Опыт (метка)": r.experience_label,
        "Занятость": r.employment,
        "График": r.schedule,
        "Возраст": r.age,
        "Пол": r.gender,
        "Дата обновления": r.updated_at,
        "Ссылка": r.url,
    }


def export_vacancies(
    vacancies: list[Vacancy],
    fmt: Literal["csv", "json", "xlsx"],
) -> StreamingResponse:
    rows = [_vacancy_row(v) for v in vacancies]
    return _make_response(rows, fmt, "vacancies")


def export_resumes(
    resumes: list[Resume],
    fmt: Literal["csv", "json", "xlsx"],
) -> StreamingResponse:
    rows = [_resume_row(r) for r in resumes]
    return _make_response(rows, fmt, "resumes")


def _make_response(rows: list[dict], fmt: str, name: str) -> StreamingResponse:
    if fmt == "json":
        content = json.dumps(rows, ensure_ascii=False, default=str, indent=2)
        return StreamingResponse(
            iter([content]),
            media_type="application/json",
            headers={"Content-Disposition": f'attachment; filename="{name}.json"'},
        )

    df = pd.DataFrame(rows)

    if fmt == "csv":
        buf = io.StringIO()
        df.to_csv(buf, index=False, encoding="utf-8-sig")
        return StreamingResponse(
            iter([buf.getvalue()]),
            media_type="text/csv",
            headers={"Content-Disposition": f'attachment; filename="{name}.csv"'},
        )

    if fmt == "xlsx":
        buf = io.BytesIO()
        with pd.ExcelWriter(buf, engine="openpyxl") as writer:
            df.to_excel(writer, index=False, sheet_name=name)
        buf.seek(0)
        return StreamingResponse(
            iter([buf.read()]),
            media_type="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
            headers={"Content-Disposition": f'attachment; filename="{name}.xlsx"'},
        )

    raise ValueError(f"Unknown format: {fmt}")
