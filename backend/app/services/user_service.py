"""
User service for database operations.

This module handles all user-related database operations including
CRUD operations, user statistics, and profile management using Supabase.
"""

from typing import Optional
from datetime import date, datetime
from app.core.database import get_supabase_client
from app.schemas.user import (
    UserCreate, UserUpdate, UserStats,
    UserPreferencesCreate, UserPreferencesUpdate
)


class UserService:
    """
    Service class for user-related database operations.
    
    Handles user profile management, preferences, and statistics
    using Supabase as the database backend.
    """
    
    def __init__(self):
        """Initialize the user service with a Supabase client."""
        self.supabase = get_supabase_client()
    
    async def get_user_by_clerk_id(self, clerk_id: str) -> Optional[dict]:
        """
        Retrieve a user by their Clerk ID.
        
        Args:
            clerk_id: The Clerk authentication user ID
            
        Returns:
            Optional[dict]: User data if found, None otherwise
        """
        response = self.supabase.table("users").select("*").eq("clerk_id", clerk_id).execute()
        return response.data[0] if response.data else None
    
    async def get_user_by_id(self, user_id: str) -> Optional[dict]:
        """
        Retrieve a user by their internal user ID.
        
        Args:
            user_id: The internal user ID (UUID)
            
        Returns:
            Optional[dict]: User data if found, None otherwise
        """
        response = self.supabase.table("users").select("*").eq("id", user_id).execute()
        return response.data[0] if response.data else None
    
    async def create_user(self, user_data: UserCreate) -> dict:
        """
        Create a new user in the database.
        
        This is typically called after a user signs up through Clerk.
        
        Args:
            user_data: User creation data including clerk_id, username, email
            
        Returns:
            dict: Created user data
        """
        user_dict = user_data.model_dump()
        response = self.supabase.table("users").insert(user_dict).execute()
        
        if not response.data:
            raise Exception("Failed to create user")
        
        return response.data[0]
    
    async def update_user(self, user_id: str, user_data: UserUpdate) -> dict:
        """
        Update user information.
        
        Args:
            user_id: The user's internal ID
            user_data: Updated user data
            
        Returns:
            dict: Updated user data
        """
        update_dict = user_data.model_dump(exclude_unset=True)
        if not update_dict:
            return await self.get_user_by_id(user_id)
        
        response = self.supabase.table("users").update(update_dict).eq("id", user_id).execute()
        
        if not response.data:
            raise Exception("Failed to update user")
        
        return response.data[0]
    
    async def get_user_stats(self, user_id: str) -> UserStats:
        """
        Get comprehensive statistics for a user.
        
        Args:
            user_id: The user's internal ID
            
        Returns:
            UserStats: User's statistics
        """
        user = await self.get_user_by_id(user_id)
        if not user:
            raise Exception("User not found")
        
        # Get quiz results
        quiz_response = self.supabase.table("quiz_results").select("*").eq("user_id", user_id).execute()
        quiz_results = quiz_response.data
        
        total_quizzes = len(quiz_results)
        total_daily = sum(1 for q in quiz_results if q.get("quiz_type") == "daily")
        
        avg_accuracy = 0
        if quiz_results:
            avg_accuracy = sum(q.get("accuracy", 0) for q in quiz_results) / len(quiz_results)
        
        # Get badge count
        badge_response = self.supabase.table("user_badges").select("id", count="exact").eq("user_id", user_id).execute()
        total_badges = badge_response.count or 0
        
        # Get user's rank
        rank = await self._get_user_rank(user_id)
        
        return UserStats(
            total_points=user.get("total_points", 0),
            current_streak=user.get("current_streak", 0),
            longest_streak=user.get("longest_streak", 0),
            total_quizzes=total_quizzes,
            total_daily_quizzes=total_daily,
            average_accuracy=round(avg_accuracy, 2),
            total_badges=total_badges,
            rank=rank
        )
    
    async def _get_user_rank(self, user_id: str) -> Optional[int]:
        """Calculate user's rank on the leaderboard."""
        response = self.supabase.table("users").select("id, total_points").order("total_points", desc=True).execute()
        
        for idx, user in enumerate(response.data, start=1):
            if user["id"] == user_id:
                return idx
        return None
    
    async def update_user_points(self, user_id: str, points_to_add: int) -> dict:
        """Add points to a user's total."""
        user = await self.get_user_by_id(user_id)
        if not user:
            raise Exception("User not found")
        
        new_total = user.get("total_points", 0) + points_to_add
        response = self.supabase.table("users").update({"total_points": new_total}).eq("id", user_id).execute()
        return response.data[0]
    
    async def update_streak(self, user_id: str, quiz_date: date) -> dict:
        """Update user's streak based on quiz completion date."""
        user = await self.get_user_by_id(user_id)
        if not user:
            raise Exception("User not found")
        
        last_quiz_date = user.get("last_daily_quiz_date")
        current_streak = user.get("current_streak", 0)
        longest_streak = user.get("longest_streak", 0)
        
        if last_quiz_date:
            if isinstance(last_quiz_date, str):
                last_quiz_date = datetime.fromisoformat(last_quiz_date).date()
            
            days_diff = (quiz_date - last_quiz_date).days
            
            if days_diff == 1:
                current_streak += 1
            elif days_diff > 1:
                current_streak = 1
        else:
            current_streak = 1
        
        if current_streak > longest_streak:
            longest_streak = current_streak
        
        response = self.supabase.table("users").update({
            "current_streak": current_streak,
            "longest_streak": longest_streak,
            "last_daily_quiz_date": quiz_date.isoformat()
        }).eq("id", user_id).execute()
        
        return response.data[0]
    
    async def get_user_preferences(self, user_id: str) -> Optional[dict]:
        """Get user's preferences."""
        response = self.supabase.table("user_preferences").select("*").eq("user_id", user_id).execute()
        return response.data[0] if response.data else None
    
    async def create_user_preferences(self, user_id: str, preferences: UserPreferencesCreate) -> dict:
        """Create user preferences."""
        pref_dict = preferences.model_dump()
        pref_dict["user_id"] = user_id
        response = self.supabase.table("user_preferences").insert(pref_dict).execute()
        
        if not response.data:
            raise Exception("Failed to create user preferences")
        return response.data[0]
    
    async def update_user_preferences(self, user_id: str, preferences: UserPreferencesUpdate) -> dict:
        """Update user preferences."""
        update_dict = preferences.model_dump(exclude_unset=True)
        if not update_dict:
            return await self.get_user_preferences(user_id)
        
        response = self.supabase.table("user_preferences").update(update_dict).eq("user_id", user_id).execute()
        
        if not response.data:
            raise Exception("Failed to update user preferences")
        return response.data[0]
    
    async def get_or_create_user_preferences(self, user_id: str) -> dict:
        """Get user preferences or create default ones if they don't exist."""
        prefs = await self.get_user_preferences(user_id)
        if not prefs:
            default_prefs = UserPreferencesCreate()
            prefs = await self.create_user_preferences(user_id, default_prefs)
        return prefs
