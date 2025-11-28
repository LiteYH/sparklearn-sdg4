"""
API routes and endpoints
"""

from fastapi import APIRouter
from app.api.routes import lessons, users, quizzes, progress

api_router = APIRouter()

# Include route modules
api_router.include_router(lessons.router, prefix="/lessons", tags=["lessons"])
api_router.include_router(users.router, prefix="/users", tags=["users"])
api_router.include_router(quizzes.router, prefix="/quizzes", tags=["quizzes"])
api_router.include_router(progress.router, prefix="/progress", tags=["progress"])
