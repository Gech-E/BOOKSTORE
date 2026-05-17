# Fullstack Reusable Architecture Blueprint

## Tech Stack

### Frontend
- React
- Next.js (App Router)
- Tailwind CSS
- shadcn/ui
- Zod
- TanStack Query
- Zustand
- Axios
- React Hook Form

### Backend
- FastAPI
- SQLAlchemy
- PostgreSQL
- Redis
- JWT Authentication
- Alembic
- Pydantic

---

# 1. High-Level System Architecture

```text
┌──────────────────────────────────────────┐
│                 CLIENT                   │
│------------------------------------------│
│ Next.js + React                          │
│ Tailwind CSS + shadcn/ui                 │
│ Zustand (Global State)                   │
│ TanStack Query (Server State)            │
│ Zod Validation                           │
└──────────────────────────────────────────┘
                    │
                    ▼
┌──────────────────────────────────────────┐
│               API LAYER                  │
│------------------------------------------│
│ Axios API Client                         │
│ JWT Token Handling                       │
│ Request Interceptors                     │
│ Error Handling                           │
└──────────────────────────────────────────┘
                    │
                    ▼
┌──────────────────────────────────────────┐
│                FASTAPI                   │
│------------------------------------------│
│ Routers                                  │
│ Services                                 │
│ Authentication                           │
│ Business Logic                           │
│ Validation                               │
└──────────────────────────────────────────┘
                    │
                    ▼
┌──────────────────────────────────────────┐
│              DATA LAYER                  │
│------------------------------------------│
│ SQLAlchemy ORM                           │
│ PostgreSQL                               │
│ Redis Cache                              │
│ Alembic Migrations                       │
└──────────────────────────────────────────┘
```

---

# 2. Recommended Folder Structure

# Frontend Structure (Next.js)

```bash
frontend/
│
├── app/
│   ├── (auth)/
│   ├── dashboard/
│   ├── api/
│   ├── layout.tsx
│   └── page.tsx
│
├── components/
│   ├── ui/
│   ├── forms/
│   ├── tables/
│   ├── charts/
│   └── layouts/
│
├── features/
│   ├── auth/
│   ├── users/
│   ├── products/
│   └── analytics/
│
├── hooks/
│
├── lib/
│   ├── api.ts
│   ├── axios.ts
│   ├── query-client.ts
│   └── utils.ts
│
├── services/
│
├── store/
│   ├── auth-store.ts
│   └── app-store.ts
│
├── schemas/
│
├── types/
│
├── middleware.ts
│
└── styles/
```

---

# Backend Structure (FastAPI)

```bash
backend/
│
├── app/
│   ├── api/
│   │   ├── routes/
│   │   └── deps/
│   │
│   ├── core/
│   │   ├── config.py
│   │   ├── security.py
│   │   └── database.py
│   │
│   ├── models/
│   ├── schemas/
│   ├── services/
│   ├── repositories/
│   ├── middleware/
│   ├── cache/
│   ├── utils/
│   └── main.py
│
├── alembic/
│
├── tests/
│
├── requirements.txt
│
└── .env
```

---

# 3. Architecture Principles

## A. Feature-Based Modular Architecture

Each feature should contain:

```bash
feature/
├── components/
├── hooks/
├── services/
├── schemas/
├── types/
└── store/
```

Benefits:
- Scalability
- Easier maintenance
- Separation of concerns
- Team collaboration

---

# 4. Frontend Core Architecture

## A. Zustand for Global State

Use Zustand for:
- Authentication state
- Theme state
- User preferences
- Global UI state

Example:

```ts
import { create } from 'zustand'

interface AuthState {
  user: any
  token: string | null
  setUser: (user: any) => void
  logout: () => void
}

export const useAuthStore = create<AuthState>((set) => ({
  user: null,
  token: null,

  setUser: (user) => set({ user }),

  logout: () => set({
    user: null,
    token: null
  })
}))
```

---

## B. TanStack Query for Server State

Use TanStack Query for:
- API fetching
- Caching
- Pagination
- Optimistic updates
- Background syncing

Example:

```ts
import { useQuery } from '@tanstack/react-query'

export const useUsers = () => {
  return useQuery({
    queryKey: ['users'],
    queryFn: async () => {
      const res = await api.get('/users')
      return res.data
    }
  })
}
```

---

## C. Zod Validation Architecture

```ts
import { z } from 'zod'

export const loginSchema = z.object({
  email: z.string().email(),
  password: z.string().min(6)
})
```

Use with React Hook Form.

---

# 5. Backend Core Architecture

## A. Clean Architecture Pattern

```text
Router → Service → Repository → Database
```

### Responsibilities

| Layer | Responsibility |
|---|---|
| Router | HTTP endpoints |
| Service | Business logic |
| Repository | Database operations |
| Model | Database schema |
| Schema | Validation |

---

## B. SQLAlchemy Model Example

```python
from sqlalchemy import Column, Integer, String
from app.core.database import Base

class User(Base):
    __tablename__ = 'users'

    id = Column(Integer, primary_key=True)
    email = Column(String, unique=True)
    password = Column(String)
```

---

## C. Repository Pattern

```python
class UserRepository:
    def __init__(self, db):
        self.db = db

    def get_user_by_email(self, email: str):
        return self.db.query(User).filter(User.email == email).first()
```

---

## D. Service Layer

```python
class AuthService:
    def __init__(self, repo):
        self.repo = repo

    def login(self, email: str, password: str):
        user = self.repo.get_user_by_email(email)
        return user
```

---

# 6. JWT Authentication Architecture

## Authentication Flow

```text
Login
  ↓
Validate Credentials
  ↓
Generate JWT Access Token
  ↓
Store in HTTP-only Cookie
  ↓
Frontend Middleware Validation
  ↓
Protected Routes
```

---

## FastAPI JWT Utility

```python
from jose import jwt
from datetime import datetime, timedelta

SECRET_KEY = 'secret'
ALGORITHM = 'HS256'


def create_access_token(data: dict):
    to_encode = data.copy()

    expire = datetime.utcnow() + timedelta(hours=1)

    to_encode.update({"exp": expire})

    return jwt.encode(to_encode, SECRET_KEY, algorithm=ALGORITHM)
```

---

# 7. Redis Caching Strategy

## Use Redis For

- API caching
- Rate limiting
- Session management
- Background jobs
- Frequently accessed data

---

## Example Cache Flow

```text
Request
  ↓
Check Redis Cache
  ↓
If Exists → Return Cached Data
  ↓
Else → Query PostgreSQL
  ↓
Store in Redis
  ↓
Return Response
```

---

## FastAPI Redis Example

```python
import redis

redis_client = redis.Redis(
    host='localhost',
    port=6379,
    decode_responses=True
)
```

---

# 8. API Standardization

## Standard API Response Format

```json
{
  "success": true,
  "message": "Users fetched successfully",
  "data": [],
  "meta": {}
}
```

---

# 9. Error Handling Strategy

## Backend

Use centralized exception handlers.

```python
from fastapi.responses import JSONResponse

@app.exception_handler(Exception)
async def global_exception_handler(request, exc):
    return JSONResponse(
        status_code=500,
        content={"message": str(exc)}
    )
```

---

## Frontend

Use:
- Axios interceptors
- Toast notifications
- Error boundaries

---

# 10. Security Best Practices

## Frontend

- Store JWT in HTTP-only cookies
- Use CSP headers
- Validate forms with Zod
- Sanitize inputs

## Backend

- Hash passwords using bcrypt
- Rate limiting
- Input validation
- SQL injection prevention
- CORS configuration
- Redis-based throttling

---

# 11. Environment Variables

## Frontend

```env
NEXT_PUBLIC_API_URL=http://localhost:8000
```

## Backend

```env
DATABASE_URL=postgresql://postgres:password@localhost/db
REDIS_URL=redis://localhost:6379
JWT_SECRET=supersecret
```

---

# 12. Docker Architecture

## Recommended Services

```yaml
services:
  frontend:
  backend:
  postgres:
  redis:
```

---

# 13. Recommended Development Workflow

## Frontend

```bash
npm install
npm run dev
```

## Backend

```bash
uvicorn app.main:app --reload
```

---

# 14. Recommended Production Stack

## Deployment

| Layer | Technology |
|---|---|
| Frontend | Vercel |
| Backend | Railway / Render / AWS |
| Database | PostgreSQL |
| Cache | Redis |
| CDN | Cloudflare |
| Storage | S3 |

---

# 15. Recommended Reusable Boilerplate Features

## Authentication
- JWT login/register
- OAuth
- Role-based access
- Permissions

## Dashboard
- Tables
- Charts
- Analytics
- Notifications

## Developer Experience
- ESLint
- Prettier
- Husky
- Type safety
- API abstraction

## Performance
- Lazy loading
- Pagination
- Redis cache
- Query optimization

---

# 16. Ultimate Reusable Architecture Pattern

```text
Frontend
  ├── Feature Modules
  ├── Shared UI
  ├── Global State
  ├── API Services
  └── Validation

Backend
  ├── Routers
  ├── Services
  ├── Repositories
  ├── Models
  ├── Authentication
  ├── Redis Cache
  └── PostgreSQL
```

---

# 17. Recommended Additional Technologies

## Strongly Recommended

| Purpose | Technology |
|---|---|
| Forms | React Hook Form |
| API Client | Axios |
| ORM Migration | Alembic |
| Testing | Pytest + Vitest |
| Background Jobs | Celery |
| Logging | Loguru |
| Monitoring | Sentry |
| Documentation | Swagger |
| CI/CD | GitHub Actions |

---

# 18. Enterprise-Level Enhancements

## Advanced Features

- Multi-tenancy
- RBAC
- WebSockets
- AI integrations
- Event-driven architecture
- Queue systems
- File storage abstraction
- Audit logs
- Soft delete system
- Feature flags

---

# 19. Recommended Starter Commands

## Create Frontend

```bash
npx create-next-app@latest frontend
```

## Install Frontend Packages

```bash
npm install axios zod zustand react-hook-form @hookform/resolvers @tanstack/react-query
```

## Install Tailwind

```bash
npm install -D tailwindcss postcss autoprefixer
```

## Install shadcn/ui

```bash
npx shadcn@latest init
```

---

## Create Backend

```bash
mkdir backend
cd backend
python -m venv venv
```

## Install Backend Packages

```bash
pip install fastapi uvicorn sqlalchemy psycopg2-binary alembic python-jose passlib redis
```

---

# 20. Golden Rules For Scalability

1. Separate business logic from routes.
2. Never access DB directly inside routes.
3. Use repositories for DB abstraction.
4. Use DTO/schema validation everywhere.
5. Cache expensive queries.
6. Keep components reusable.
7. Organize by feature not by file type.
8. Centralize configurations.
9. Use typed APIs.
10. Build every module independently.

---

# 21. Final Recommended Architecture Philosophy

This stack is ideal for:

- SaaS platforms
- AI applications
- EdTech systems
- Startup MVPs
- Enterprise dashboards
- Healthcare systems
- FinTech applications
- Marketplace platforms

The architecture prioritizes:

- Scalability
- Maintainability
- Reusability
- Security
- Performance
- Developer experience
- Enterprise readiness

