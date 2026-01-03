"""
API routes and endpoints.

This module aggregates all API route modules and creates the main API router
that is included in the FastAPI application.
"""

from fastapi import APIRouter
from app.api.routes import users, quizzes, badges, leaderboard, daily_questions, quiz_generation, chatbot, files

api_router = APIRouter()

# Include route modules with appropriate prefixes and tags
api_router.include_router(users.router, prefix="/users", tags=["users"])
api_router.include_router(quizzes.router, prefix="/quizzes", tags=["quizzes"])
api_router.include_router(badges.router, prefix="/badges", tags=["badges"])
api_router.include_router(leaderboard.router, prefix="/leaderboard", tags=["leaderboard"])
api_router.include_router(daily_questions.router, prefix="/daily-questions", tags=["daily-questions"])
api_router.include_router(quiz_generation.router, tags=["quiz-generation"])
api_router.include_router(chatbot.router, prefix="/chatbot", tags=["chatbot"])
api_router.include_router(files.router, prefix="/storage", tags=["storage"])

