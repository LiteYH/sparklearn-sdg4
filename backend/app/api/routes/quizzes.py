"""
Quiz-related API endpoints
"""

from typing import List
from fastapi import APIRouter, HTTPException, status
from app.schemas.quiz import Quiz, QuizCreate, QuizSubmission, QuizResult
from app.services.quiz_service import QuizService

router = APIRouter()
quiz_service = QuizService()


@router.get("/", response_model=List[Quiz])
async def get_quizzes():
    """Get all quizzes"""
    return await quiz_service.get_all_quizzes()


@router.get("/{quiz_id}", response_model=Quiz)
async def get_quiz(quiz_id: int):
    """Get a specific quiz by ID"""
    quiz = await quiz_service.get_quiz_by_id(quiz_id)
    if not quiz:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"Quiz with id {quiz_id} not found"
        )
    return quiz


@router.get("/lesson/{lesson_id}", response_model=List[Quiz])
async def get_quizzes_by_lesson(lesson_id: int):
    """Get all quizzes for a specific lesson"""
    return await quiz_service.get_quizzes_by_lesson(lesson_id)


@router.post("/", response_model=Quiz, status_code=status.HTTP_201_CREATED)
async def create_quiz(quiz: QuizCreate):
    """Create a new quiz"""
    return await quiz_service.create_quiz(quiz)


@router.post("/{quiz_id}/submit", response_model=QuizResult)
async def submit_quiz(quiz_id: int, submission: QuizSubmission):
    """Submit quiz answers and get results"""
    result = await quiz_service.grade_quiz(quiz_id, submission)
    if not result:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"Quiz with id {quiz_id} not found"
        )
    return result
