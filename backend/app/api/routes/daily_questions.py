"""
Daily Question API endpoints.

This module provides REST API endpoints for AI-generated daily math integration
questions personalized for Malaysian secondary school students.
"""

from fastapi import APIRouter, HTTPException, status, Depends
from app.schemas.daily_question import (
    DailyQuestionResponse,
    DailyQuestionAnswer,
    DailyQuestionResult
)
from app.services.daily_question_service import DailyQuestionService
from app.services.user_service import UserService
from app.services.badge_service import BadgeService
from app.core.auth import get_current_user
from datetime import date

router = APIRouter()
daily_question_service = DailyQuestionService()
user_service = UserService()
badge_service = BadgeService()


@router.get("/today", response_model=DailyQuestionResponse)
async def get_today_daily_question(
    clerk_user_id: str = Depends(get_current_user)
):
    """
    Get today's personalized daily math integration question.
    
    This endpoint generates a new daily question based on the user's
    learning history, weak areas, and personalization data. If the user
    has already completed today's question, it returns a completion message.
    
    Args:
        clerk_user_id: Authenticated user's Clerk ID from JWT
        
    Returns:
        DailyQuestionResponse: Today's daily question or completion status
        
    Raises:
        HTTPException: If question generation fails
    """
    try:
        # Get user's internal ID
        user = await user_service.get_user_by_clerk_id(clerk_user_id)
        if not user:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="User not found"
            )
        
        user_id = user["id"]
        
        # Get or generate today's daily question
        result = await daily_question_service.get_daily_question_for_user(user_id)
        
        if result.get("completed"):
            return DailyQuestionResponse(
                question_text="You've already completed today's daily question! Come back tomorrow for a new challenge.",
                topic="",
                difficulty="",
                solution_steps=[],
                explanation="Great job on maintaining your daily learning streak!",
                latex_expressions=[],
                common_mistakes=[],
                date=str(date.today()),
                completed=True
            )
        
        question = result.get("question", {})
        return DailyQuestionResponse(
            question_text=question.get("question_text", ""),
            topic=question.get("topic", ""),
            difficulty=question.get("difficulty", "medium"),
            solution_steps=question.get("solution_steps", []),
            explanation=question.get("explanation", ""),
            latex_expressions=question.get("latex_expressions", []),
            common_mistakes=question.get("common_mistakes", []),
            date=result.get("date", str(date.today())),
            completed=False,
            correct_answer=question.get("correct_answer", "")
        )
        
    except Exception as e:
        print(f"Error getting daily question: {e}")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Failed to generate daily question: {str(e)}"
        )


@router.post("/submit", response_model=DailyQuestionResult)
async def submit_daily_question_answer(
    answer_data: DailyQuestionAnswer,
    clerk_user_id: str = Depends(get_current_user)
):
    """
    Submit an answer to today's daily question.
    
    This validates the user's answer, updates their streak, awards points,
    and provides detailed feedback with solution steps.
    
    Args:
        answer_data: User's answer and question data
        clerk_user_id: Authenticated user's Clerk ID from JWT
        
    Returns:
        DailyQuestionResult: Result with correctness, points, and feedback
        
    Raises:
        HTTPException: If answer submission fails
    """
    try:
        # Get user's internal ID
        user = await user_service.get_user_by_clerk_id(clerk_user_id)
        if not user:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="User not found"
            )
        
        user_id = user["id"]
        
        # Validate and score the answer (using internal user_id, not answer_data.user_id)
        result = await daily_question_service.validate_and_score_answer(
            user_id,
            answer_data.question_data,
            answer_data.user_answer
        )
        
        # Save daily question result to database
        try:
            from app.services.quiz_result_service import QuizResultService
            from app.schemas.quiz_result import QuizResultCreate, QuizType, DifficultyLevel
            
            # Determine difficulty from question data
            question_difficulty = answer_data.question_data.get("difficulty", "medium")
            if question_difficulty not in ["easy", "medium", "hard"]:
                question_difficulty = "medium"
            
            # Create quiz result for daily question
            quiz_result_data = QuizResultCreate(
                quiz_type=QuizType.DAILY,
                difficulty=DifficultyLevel(question_difficulty),
                total_questions=1,
                correct_answers=1 if result["is_correct"] else 0,
                score=10 if result["is_correct"] else 0,
                accuracy=100.0 if result["is_correct"] else 0.0,
                time_taken=None  # Can be tracked on frontend if needed
            )
            
            quiz_result_service = QuizResultService()
            saved_result = await quiz_result_service.create_quiz_result(user_id, quiz_result_data)
            print(f"Daily question result saved to database with ID: {saved_result['id']}")
        except Exception as save_error:
            print(f"Warning: Failed to save daily question result: {save_error}")
            # Don't fail the submission if database save fails
        
        # Update daily quiz date regardless of correctness (one attempt per day)
        today = date.today()
        points_earned = 0
        streak_updated = False
        
        # Always update the last daily quiz date to prevent multiple attempts
        # Pass is_correct to properly handle streak logic
        await user_service.update_daily_quiz_date(user_id, today, result["is_correct"])
        
        if result["is_correct"]:
            # Award points (10 points for daily question)
            points_earned = 10
            updated_user = await user_service.update_user_points(
                user_id,
                points_earned
            )
            
            # Mark that streak was updated (update_daily_quiz_date handles the streak logic)
            streak_updated = True
            
            # Check and award badges after daily question completion
            newly_awarded = await badge_service.check_and_award_badges(user_id)
            
            # Add badge info to result if any were awarded
            if newly_awarded:
                print(f"Newly awarded badges for user {user_id}: {[b['name'] for b in newly_awarded]}")
        else:
            # Even if incorrect, date is updated (prevents retries) but streak is broken
            print(f"User {user_id} answered incorrectly, date updated, streak broken, no points awarded")
        
        return DailyQuestionResult(
            is_correct=result["is_correct"],
            correct_answer=result["correct_answer"],
            user_answer=result["user_answer"],
            solution_steps=result.get("solution_steps", []),
            explanation=result.get("explanation", ""),
            points_earned=points_earned,
            streak_updated=streak_updated,
            ai_feedback=result.get("ai_feedback", "")
        )
        
    except Exception as e:
        print(f"Error submitting daily question answer: {e}")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Failed to submit answer: {str(e)}"
        )
