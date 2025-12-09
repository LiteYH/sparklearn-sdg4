"""
Quiz result service for database operations.

This module handles quiz result storage, retrieval, and statistics calculations.
"""

from typing import Optional
from datetime import datetime, date
from app.core.database import get_supabase_client
from app.schemas.quiz_result import QuizResultCreate, QuizStats


class QuizResultService:
    """Service class for quiz result database operations."""
    
    def __init__(self):
        """Initialize the quiz result service with a Supabase client."""
        self.supabase = get_supabase_client()
    
    async def create_quiz_result(self, user_id: str, quiz_data: QuizResultCreate) -> dict:
        """
        Store a completed quiz result.
        
        Args:
            user_id: The user's internal ID
            quiz_data: Quiz result data
            
        Returns:
            dict: Created quiz result data
        """
        result_dict = quiz_data.model_dump()
        result_dict["user_id"] = user_id
        
        response = self.supabase.table("quiz_results").insert(result_dict).execute()
        
        if not response.data:
            raise Exception("Failed to create quiz result")
        
        return response.data[0]
    
    async def get_quiz_result(self, result_id: str) -> Optional[dict]:
        """
        Get a specific quiz result by ID.
        
        Args:
            result_id: The quiz result ID
            
        Returns:
            Optional[dict]: Quiz result data if found
        """
        response = self.supabase.table("quiz_results").select("*").eq("id", result_id).execute()
        return response.data[0] if response.data else None
    
    async def get_user_quiz_history(
        self, 
        user_id: str, 
        limit: int = 20, 
        offset: int = 0,
        quiz_type: Optional[str] = None
    ) -> tuple[list[dict], int]:
        """
        Get quiz history for a user with pagination.
        
        Args:
            user_id: The user's internal ID
            limit: Number of results to return
            offset: Number of results to skip
            quiz_type: Filter by quiz type (daily/regular), None for all
            
        Returns:
            tuple: (list of quiz results, total count)
        """
        query = self.supabase.table("quiz_results").select("*", count="exact").eq("user_id", user_id)
        
        if quiz_type:
            query = query.eq("quiz_type", quiz_type)
        
        response = query.order("completed_at", desc=True).range(offset, offset + limit - 1).execute()
        
        return response.data, response.count or 0
    
    async def get_quiz_stats(self, user_id: str) -> QuizStats:
        """
        Calculate quiz statistics for a user.
        
        Args:
            user_id: The user's internal ID
            
        Returns:
            QuizStats: Aggregated quiz statistics
        """
        # Get all quiz results for the user
        response = self.supabase.table("quiz_results").select("*").eq("user_id", user_id).execute()
        results = response.data
        
        if not results:
            return QuizStats(
                total_quizzes=0,
                total_daily_quizzes=0,
                total_regular_quizzes=0,
                average_accuracy=0.0,
                total_points=0,
                best_streak=0,
                current_streak=0,
                accuracy_by_difficulty={}
            )
        
        total_quizzes = len(results)
        total_daily = sum(1 for r in results if r.get("quiz_type") == "daily")
        total_regular = total_quizzes - total_daily
        
        # Calculate average accuracy
        total_accuracy = sum(r.get("accuracy", 0) for r in results)
        avg_accuracy = total_accuracy / total_quizzes if total_quizzes > 0 else 0
        
        # Calculate total points
        total_points = sum(r.get("score", 0) for r in results)
        
        # Calculate accuracy by difficulty
        accuracy_by_difficulty = {}
        for difficulty in ["easy", "medium", "hard"]:
            diff_results = [r for r in results if r.get("difficulty") == difficulty]
            if diff_results:
                avg = sum(r.get("accuracy", 0) for r in diff_results) / len(diff_results)
                accuracy_by_difficulty[difficulty] = round(avg, 2)
            else:
                accuracy_by_difficulty[difficulty] = 0.0
        
        # Get user data for streaks
        user_response = self.supabase.table("users").select("current_streak, longest_streak").eq("id", user_id).execute()
        user_data = user_response.data[0] if user_response.data else {}
        
        return QuizStats(
            total_quizzes=total_quizzes,
            total_daily_quizzes=total_daily,
            total_regular_quizzes=total_regular,
            average_accuracy=round(avg_accuracy, 2),
            total_points=total_points,
            best_streak=user_data.get("longest_streak", 0),
            current_streak=user_data.get("current_streak", 0),
            accuracy_by_difficulty=accuracy_by_difficulty
        )
    
    async def can_take_daily_quiz(self, user_id: str) -> bool:
        """
        Check if user can take the daily quiz today.
        
        Args:
            user_id: The user's internal ID
            
        Returns:
            bool: True if user hasn't taken today's daily quiz
        """
        user_response = self.supabase.table("users").select("last_daily_quiz_date").eq("id", user_id).execute()
        
        if not user_response.data:
            return True
        
        last_quiz_date = user_response.data[0].get("last_daily_quiz_date")
        
        if not last_quiz_date:
            return True
        
        # Parse date
        if isinstance(last_quiz_date, str):
            last_quiz_date = datetime.fromisoformat(last_quiz_date).date()
        
        today = date.today()
        return last_quiz_date < today
