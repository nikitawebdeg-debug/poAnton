# HR Analytics Tool

Единый инструмент для анализа рынка труда: вакансии + резюме с HH.ru.

## Технологический стек

| Слой        | Технологии                                               |
|-------------|----------------------------------------------------------|
| Backend     | Python 3.12, FastAPI, SQLAlchemy 2 (async), SQLite/PostgreSQL |
| Парсинг     | httpx (async), tenacity (retry), официальный HH.ru API  |
| Аналитика   | pandas, stdlib statistics                               |
| Экспорт     | pandas → CSV / XLSX / JSON                              |
| Frontend    | React 18, TypeScript, Vite 5                            |
| UI          | Tailwind CSS 3, Framer Motion 11                        |
| Графики     | Recharts                                                |
| Стейт       | Zustand                                                 |
| Деплой      | Docker Compose                                          |

## Архитектура

```
┌────────────────────────────────────────────────────────────┐
│                        React SPA                           │
│  SearchForm → VacancyTable / ResumeTable / Charts          │
└───────────────────────┬────────────────────────────────────┘
                        │ HTTP /api/v1
┌───────────────────────▼────────────────────────────────────┐
│                     FastAPI                                │
│  /search  /analytics  /export  /meta                       │
└──────┬──────────────────────────┬──────────────────────────┘
       │                          │
┌──────▼──────┐          ┌────────▼────────┐
│  HH.ru API  │          │   SQLite DB     │
│  (httpx)    │          │  vacancies      │
│  rate limit │          │  resumes        │
└─────────────┘          └─────────────────┘
```

**Монолитный деплой** (MVP): один backend-процесс, один frontend, SQLite.  
На масштабировании: PostgreSQL, отдельный worker для фоновых задач (Celery / ARQ).

## Структура проекта

```
hr-analytics/
├── backend/
│   ├── app/
│   │   ├── api/v1/
│   │   │   ├── search.py      # POST /search/, GET /search/vacancies, /resumes
│   │   │   ├── analytics.py   # GET /analytics/
│   │   │   ├── export.py      # GET /export/vacancies, /export/resumes
│   │   │   └── meta.py        # GET /meta/areas
│   │   ├── core/
│   │   │   ├── config.py      # Pydantic Settings
│   │   │   └── database.py    # Async SQLAlchemy engine
│   │   ├── models/
│   │   │   ├── vacancy.py     # ORM модель вакансии
│   │   │   └── resume.py      # ORM модель резюме
│   │   ├── parsers/
│   │   │   └── hh_client.py   # HH.ru API client + нормализация
│   │   ├── schemas/           # Pydantic I/O схемы
│   │   └── services/
│   │       ├── search_service.py    # upsert + фильтрация
│   │       ├── analytics_service.py # агрегация, статистика
│   │       └── export_service.py    # CSV/XLSX/JSON экспорт
│   ├── requirements.txt
│   └── Dockerfile
├── frontend/
│   ├── src/
│   │   ├── components/        # Переиспользуемые UI-компоненты
│   │   ├── pages/             # SearchPage, AnalyticsPage, ComparePage
│   │   ├── stores/            # Zustand store
│   │   └── utils/api.ts       # Typed axios клиент
│   ├── tailwind.config.js
│   ├── vite.config.ts
│   └── Dockerfile
└── docker-compose.yml
```

## API

### POST /api/v1/search/
Запускает сбор данных с HH.ru и сохраняет в БД.

```json
{
  "query": "Python разработчик",
  "region": "Москва",
  "salary_from": 150000,
  "experience": "between3And6",
  "employment": "full",
  "mode": "both",
  "per_page": 50,
  "pages": 5
}
```

### GET /api/v1/analytics/?query=Python&mode=both
Возвращает агрегированную аналитику по сохранённым данным.

```json
{
  "total_vacancies": 230,
  "total_resumes": 180,
  "vacancy_salary": { "mean": 210000, "median": 200000, "min": 80000, "max": 500000, "count": 185 },
  "by_region": [{ "label": "Москва", "count": 120, "percent": 52.2 }],
  "top_skills": [{ "skill": "Python", "count": 180, "percent": 78.3 }],
  "compare": { "demand_ratio": 1.28, ... }
}
```

### GET /api/v1/export/vacancies?fmt=xlsx&query=Python
Экспорт данных (csv | json | xlsx).

### GET /api/v1/meta/areas
Список всех регионов HH.ru.

## Анти-блокировки

- Используется **официальный REST API** HH.ru (api.hh.ru), а не веб-скрейпинг
- `User-Agent` соответствует требованиям HH.ru (идентификатор приложения)
- `rate_limit_delay = 0.5s` + random jitter 0.1–0.4s между запросами
- HTTP 429 → читает `Retry-After` заголовок и ждёт
- `tenacity` retry: 5 попыток, exponential backoff 1–30s на сетевые ошибки
- Кэш регионов в памяти (избегаем повторных запросов /areas)

## Быстрый старт

### Docker (рекомендуется)
```bash
cp backend/.env.example backend/.env
# Укажите ваш email в HH_USER_AGENT
docker-compose up --build
# Откройте http://localhost
```

### Локально

**Backend:**
```bash
cd backend
pip install -r requirements.txt
cp .env.example .env
uvicorn app.main:app --reload --port 8000
# Swagger: http://localhost:8000/docs
```

**Frontend:**
```bash
cd frontend
npm install
npm run dev
# http://localhost:5173
```

## Права и ограничения

- Используется **публичный API** HH.ru. Ознакомьтесь с [условиями использования](https://dev.hh.ru/articles/Termsofuse).
- Доступ к данным резюме требует **авторизации OAuth2** от HH.ru (не включено в MVP — требует регистрации приложения).
- Не хранятся персональные данные пользователей системы.

## Риски

| Риск | Оценка | Митигация |
|------|--------|-----------|
| HH.ru изменит API | Средний | Версионированный API /v1, абстракция клиента |
| Блокировка по IP | Низкий | Используем официальный API с авторизацией |
| Качество данных | Средний | Нормализация + nullable поля в модели |
| OAuth для резюме | Высокий | Явная документация ограничения MVP |

## Масштабирование

1. **БД**: заменить SQLite → PostgreSQL (1 строка в DATABASE_URL)
2. **Фоновые задачи**: добавить ARQ/Celery для длинных сборов
3. **Кэш**: Redis для аналитических агрегатов (TTL 5 мин)
4. **Авторизация**: HH.ru OAuth2 для доступа к резюме
5. **Chunked build**: code-splitting фронтенда по маршрутам
