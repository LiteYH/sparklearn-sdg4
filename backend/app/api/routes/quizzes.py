"""
Quiz-related API endpoints.

This module provides REST API endpoints for quiz operations including
quiz generation, submission, and history.
"""

from typing import Optional
from datetime import date
from fastapi import APIRouter, HTTPException, status, Depends, Request, Query
from app.schemas.quiz_result import (
    QuizResultCreate, QuizResultResponse, QuizHistory, QuizStats
)
from app.schemas.ai_personalization import AIPersonalizationCreate, QuizGenerationContext
from app.services.quiz_result_service import QuizResultService
from app.services.user_service import UserService
from app.services.ai_personalization_service import AIPersonalizationService
from app.services.badge_service import BadgeService
from app.core.auth import get_current_user

router = APIRouter()
quiz_service = QuizResultService()
user_service = UserService()
ai_service = AIPersonalizationService()
badge_service = BadgeService()


@router.get("/can-take-daily", response_model=dict)
async def check_daily_quiz_availability(
    request: Request,
    clerk_user_id: str = Depends(get_current_user)
):
    """
    Check if the user can take today's daily quiz.
    
    Returns:
        dict: {"can_take": bool, "message": str}
    """
    user = await user_service.get_user_by_clerk_id(clerk_user_id)
    if not user:
        raise HTTPException(status_code=404, detail="User not found")
    
    can_take = await quiz_service.can_take_daily_quiz(user["id"])
    
    return {
        "can_take": can_take,
        "message": "You can take today's daily quiz" if can_take else "You've already completed today's daily quiz"
    }


@router.get("/generate-context", response_model=QuizGenerationContext)
async def get_quiz_generation_context(
    request: Request,
    quiz_type: str = Query(..., regex="^(daily|regular)$"),
    clerk_user_id: str = Depends(get_current_user)
):
    """
    Get context data for AI quiz generation.
    
    This endpoint provides personalization data that should be sent
    to your AI service for generating customized quiz questions.
    
    Args:
        quiz_type: Type of quiz (daily or regular)
        
    Returns:
        QuizGenerationContext: Context including preferences and personalization
    """
    user = await user_service.get_user_by_clerk_id(clerk_user_id)
    if not user:
        raise HTTPException(status_code=404, detail="User not found")
    
    # Check if daily quiz is allowed
    if quiz_type == "daily":
        can_take = await quiz_service.can_take_daily_quiz(user["id"])
        if not can_take:
            raise HTTPException(
                status_code=400,
                detail="Daily quiz already completed today"
            )
    
    context = await ai_service.get_quiz_generation_context(user["id"], quiz_type)
    return context


@router.post("/submit", response_model=dict, status_code=status.HTTP_201_CREATED)
async def submit_quiz_result(
    quiz_data: QuizResultCreate,
    request: Request,
    clerk_user_id: str = Depends(get_current_user)
):
    """
    Submit a completed quiz result.
    
    This endpoint stores the quiz result, updates user points and streaks,
    checks for new badges, and returns a response indicating that AI
    analysis should be performed.
    
    Args:
        quiz_data: Quiz result data including scores and answers
        
    Returns:
        dict: Success message with quiz_result_id for AI analysis
    """
    user = await user_service.get_user_by_clerk_id(clerk_user_id)
    if not user:
        raise HTTPException(status_code=404, detail="User not found")
    
    user_id = user["id"]
    
    # Verify daily quiz constraint
    if quiz_data.quiz_type == "daily":
        can_take = await quiz_service.can_take_daily_quiz(user_id)
        if not can_take:
            raise HTTPException(
                status_code=400,
                detail="Daily quiz already completed today"
            )
    
    # Store quiz result
    result = await quiz_service.create_quiz_result(user_id, quiz_data)
    
    # Update user points
    await user_service.update_user_points(user_id, quiz_data.score)
    
    # Update streak if daily quiz
    if quiz_data.quiz_type == "daily":
        await user_service.update_streak(user_id, date.today())
    
    # Check and award new badges
    newly_awarded = await badge_service.check_and_award_badges(user_id)
    
    return {
        "message": "Quiz submitted successfully",
        "quiz_result_id": result["id"],
        "points_earned": quiz_data.score,
        "newly_awarded_badges": [
            {"id": badge["id"], "name": badge["name"]}
            for badge in newly_awarded
        ],
        "ai_analysis_pending": True,
        "note": "Send quiz_result_id to your AI service for personalization analysis"
    }


@router.post("/ai-analysis/{quiz_result_id}", response_model=dict)
async def store_ai_analysis(
    quiz_result_id: str,
    ai_data: AIPersonalizationCreate,
    request: Request,
    clerk_user_id: str = Depends(get_current_user)
):
    """
    Store AI-generated personalization analysis after quiz completion.
    
    This endpoint should be called after your AI service analyzes
    the quiz results and generates personalized recommendations.
    
    Args:
        quiz_result_id: ID of the quiz that was analyzed
        ai_data: AI-generated personalization data
        
    Returns:
        dict: Success message
    """
    user = await user_service.get_user_by_clerk_id(clerk_user_id)
    if not user:
        raise HTTPException(status_code=404, detail="User not found")
    
    user_id = user["id"]
    
    # Verify quiz result belongs to user
    quiz_result = await quiz_service.get_quiz_result(quiz_result_id)
    if not quiz_result or quiz_result["user_id"] != user_id:
        raise HTTPException(status_code=404, detail="Quiz result not found")
    
    # Update AI personalization
    await ai_service.upsert_personalization(user_id, ai_data)
    
    return {
        "message": "AI personalization updated successfully",
        "quiz_result_id": quiz_result_id
    }


@router.get("/history", response_model=QuizHistory)
async def get_quiz_history(
    request: Request,
    limit: int = Query(20, ge=1, le=100),
    offset: int = Query(0, ge=0),
    quiz_type: Optional[str] = Query(None, regex="^(daily|regular)$"),
    clerk_user_id: str = Depends(get_current_user)
):
    """
    Get quiz history for the current user.
    
    Args:
        limit: Number of results per page (max 100)
        offset: Number of results to skip
        quiz_type: Filter by quiz type (optional)
        
    Returns:
        QuizHistory: Paginated quiz results with statistics
    """
    user = await user_service.get_user_by_clerk_id(clerk_user_id)
    if not user:
        raise HTTPException(status_code=404, detail="User not found")
    
    results, total_count = await quiz_service.get_user_quiz_history(
        user["id"], limit, offset, quiz_type
    )
    
    # Calculate aggregate stats
    avg_accuracy = sum(r.get("accuracy", 0) for r in results) / len(results) if results else 0
    total_points = sum(r.get("score", 0) for r in results)
    
    return QuizHistory(
        results=[QuizResultResponse(**r) for r in results],
        total_count=total_count,
        average_accuracy=round(avg_accuracy, 2),
        total_points=total_points
    )


@router.get("/stats", response_model=QuizStats)
async def get_quiz_stats(
    request: Request,
    clerk_user_id: str = Depends(get_current_user)
):
    """
    Get comprehensive quiz statistics for the current user.
    
    Returns aggregated stats including total quizzes, accuracy by difficulty,
    streaks, and points.
    
    Returns:
        QuizStats: Comprehensive quiz statistics
    """
    user = await user_service.get_user_by_clerk_id(clerk_user_id)
    if not user:
        raise HTTPException(status_code=404, detail="User not found")
    
    stats = await quiz_service.get_quiz_stats(user["id"])
    return stats


@router.get("/{result_id}", response_model=QuizResultResponse)
async def get_quiz_result(
    result_id: str,
    request: Request,
    clerk_user_id: str = Depends(get_current_user)
):
    """
    Get a specific quiz result by ID.
    
    Args:
        result_id: The quiz result ID
        
    Returns:
        QuizResultResponse: Quiz result details
        
    Raises:
        HTTPException: If result not found or doesn't belong to user
    """
    user = await user_service.get_user_by_clerk_id(clerk_user_id)
    if not user:
        raise HTTPException(status_code=404, detail="User not found")
    
    result = await quiz_service.get_quiz_result(result_id)
    
    if not result:
        raise HTTPException(status_code=404, detail="Quiz result not found")
    
    # Verify ownership
    if result["user_id"] != user["id"]:
        raise HTTPException(status_code=403, detail="Access denied")
    
    return QuizResultResponse(**result)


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
