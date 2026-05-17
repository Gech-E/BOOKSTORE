# NexusBooks - Fullstack E-Commerce Platform

A production-grade, enterprise-ready fullstack bookstore application built with Next.js 15, FastAPI, PostgreSQL, and Redis.

## Features

- **Modern Architecture**: Clean architecture on the backend, modular components on the frontend.
- **Role-Based Access Control**: Separate views and permissions for Users and Admins.
- **Robust Authentication**: JWT-based authentication using HTTP-only strategies and secure password hashing.
- **High Performance**: Redis caching for API rate limiting and fast search responses.
- **Beautiful UI**: Built with Tailwind CSS and shadcn/ui for a premium, accessible user experience.
- **Containerized**: Fully Dockerized with `docker-compose` for instant local setup.

## Technologies Used

- **Frontend**: Next.js 15 (App Router), React, TypeScript, Tailwind CSS, shadcn/ui, Zustand, TanStack Query, Zod.
- **Backend**: FastAPI, PostgreSQL, SQLAlchemy, Alembic, Redis, Pydantic.
- **DevOps**: Docker, Docker Compose, GitHub Actions.

## Quick Start (Docker)

1. Clone the repository.
2. Copy the `.env.example` file to `.env`:
   ```bash
   cp .env.example .env
   ```
3. Run the complete stack using Docker Compose:
   ```bash
   docker compose up -d
   ```
4. Access the applications:
   - Frontend: [http://localhost:3000](http://localhost:3000)
   - Backend API Docs: [http://localhost:8000/api/v1/openapi.json](http://localhost:8000/api/v1/openapi.json)

## Manual Development Setup

### Backend
1. Navigate to the backend directory: `cd backend`
2. Create a virtual environment: `python -m venv venv`
3. Activate the virtual environment.
4. Install dependencies: `pip install -r requirements.txt`
5. Run Alembic migrations: `alembic upgrade head`
6. Seed the database: `python seed.py`
7. Start the server: `uvicorn app.main:app --reload`

### Frontend
1. Navigate to the frontend directory: `cd frontend`
2. Install dependencies: `pnpm install`
3. Start the development server: `pnpm run dev`

## Deployment

The application includes `Dockerfile` for both frontend and backend.
It is configured with a GitHub Actions CI/CD pipeline for automated testing.
