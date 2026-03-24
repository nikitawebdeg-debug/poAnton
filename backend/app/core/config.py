from pydantic_settings import BaseSettings
from typing import List


class Settings(BaseSettings):
    DATABASE_URL: str = "sqlite+aiosqlite:///./hr_analytics.db"
    HH_API_BASE: str = "https://api.hh.ru"
    HH_USER_AGENT: str = "HRAnalyticsTool/1.0"
    RATE_LIMIT_DELAY: float = 0.5
    MAX_PAGES: int = 20
    CORS_ORIGINS: List[str] = ["http://localhost:5173", "http://localhost:3000"]

    class Config:
        env_file = ".env"


settings = Settings()
