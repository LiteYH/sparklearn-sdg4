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
    UserPreferencesCreate, UserPreferencesUpdate,
    DashboardData, DashboardStats, DashboardBadge, 
    RecentQuiz, AIRecommendations, UserResponse
)


def calculate_level(total_points: int) -> int:
    """
    Calculate user level based on total points.
    
    Args:
        total_points: User's total points
        
    Returns:
        int: User's current level (1-based)
    """
    return (total_points // 100) + 1


def calculate_points_to_next_level(total_points: int) -> int:
    """
    Calculate points needed to reach next level.
    
    Args:
        total_points: User's total points
        
    Returns:
        int: Points remaining to next level
    """
    current_level = calculate_level(total_points)
    next_level_points = current_level * 100
    return next_level_points - total_points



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
    
    async def update_streak(self, user_id: str, quiz_date: date, is_correct: bool = True) -> dict:
        """
        Update user's streak based on quiz completion date.
        Streak continues as long as user completes ANY quiz daily, regardless of correctness.
        
        Args:
            user_id: User's internal ID
            quiz_date: Date of quiz completion
            is_correct: Whether the answer was correct (no longer affects streak)
        """
        user = await self.get_user_by_id(user_id)
        if not user:
            raise Exception("User not found")
        
        last_quiz_date = user.get("last_daily_quiz_date")
        current_streak = user.get("current_streak", 0)
        longest_streak = user.get("longest_streak", 0)
        
        # Update streak for ANY quiz completion (correctness no longer matters)
        if last_quiz_date:
            if isinstance(last_quiz_date, str):
                last_quiz_date = datetime.fromisoformat(last_quiz_date).date()
            
            days_diff = (quiz_date - last_quiz_date).days
            
            if days_diff == 1:
                # Consecutive day - increment streak
                current_streak += 1
            elif days_diff > 1:
                # Missed days - reset streak to 1 (starting fresh)
                current_streak = 1
            # days_diff == 0 means same day - keep current streak
        else:
            # First daily quiz or no previous date
            current_streak = 1
        
        # Update longest streak if current streak is higher
        if current_streak > longest_streak:
            longest_streak = current_streak
        
        response = self.supabase.table("users").update({
            "current_streak": current_streak,
            "longest_streak": longest_streak,
            "last_daily_quiz_date": quiz_date.isoformat()
        }).eq("id", user_id).execute()
        
        return response.data[0]
    
    async def update_daily_quiz_date(self, user_id: str, quiz_date: date, is_correct: bool = True) -> dict:
        """
        Update user's last daily quiz date and streak.
        
        Args:
            user_id: User's internal ID
            quiz_date: Date of quiz completion
            is_correct: Whether the answer was correct
        """
        return await self.update_streak(user_id, quiz_date, is_correct)
    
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
    
    async def get_dashboard_data(self, user_id: str) -> DashboardData:
        """
        Aggregate all dashboard data for a user.
        
        This method fetches and combines data from multiple tables
        to provide a complete dashboard view in a single API call.
        
        Args:
            user_id: The user's internal ID
            
        Returns:
            DashboardData: Complete dashboard data
        """
        # Get user profile
        user = await self.get_user_by_id(user_id)
        if not user:
            raise Exception("User not found")
        
        # Get all quiz results
        quiz_response = self.supabase.table("quiz_results").select("*").eq(
            "user_id", user_id
        ).order("completed_at", desc=True).execute()
        quiz_results = quiz_response.data
        
        # Calculate quiz statistics
        total_quizzes = len(quiz_results)
        total_daily = sum(1 for q in quiz_results if q.get("quiz_type") == "daily")
        total_regular = total_quizzes - total_daily
        
        avg_accuracy = 0.0
        total_correct = 0
        total_study_time = 0
        
        if quiz_results:
            avg_accuracy = sum(q.get("accuracy", 0) for q in quiz_results) / total_quizzes
            total_correct = sum(q.get("correct_answers", 0) for q in quiz_results)
            total_study_time = sum(q.get("time_taken", 0) or 0 for q in quiz_results)
        
        # Calculate accuracy by difficulty
        accuracy_by_difficulty = {}
        for difficulty in ["easy", "medium", "hard"]:
            diff_results = [q for q in quiz_results if q.get("difficulty") == difficulty]
            if diff_results:
                avg = sum(q.get("accuracy", 0) for q in diff_results) / len(diff_results)
                accuracy_by_difficulty[difficulty] = round(avg, 2)
            else:
                accuracy_by_difficulty[difficulty] = 0.0
        
        # Calculate level and progress
        total_points = user.get("total_points", 0)
        current_level = calculate_level(total_points)
        points_to_next = calculate_points_to_next_level(total_points)
        
        # Create stats object
        stats = DashboardStats(
            total_quizzes=total_quizzes,
            total_daily_quizzes=total_daily,
            total_regular_quizzes=total_regular,
            average_accuracy=round(avg_accuracy, 2),
            total_correct_answers=total_correct,
            best_streak=user.get("longest_streak", 0),
            current_level=current_level,
            points_to_next_level=points_to_next,
            total_study_time=total_study_time,
            accuracy_by_difficulty=accuracy_by_difficulty
        )
        
        # Get badges data
        all_badges_response = self.supabase.table("badges").select("*").execute()
        all_badges = all_badges_response.data
        
        earned_badges_response = self.supabase.table("user_badges").select(
            "*, badges(*)"
        ).eq("user_id", user_id).order("earned_at", desc=True).execute()
        earned_badges_data = earned_badges_response.data
        
        earned_badge_ids = {eb.get("badge_id") for eb in earned_badges_data}
        
        # Format earned badges
        earned_badges = []
        for eb in earned_badges_data:
            badge_info = eb.get("badges", {})
            earned_badges.append(DashboardBadge(
                id=badge_info.get("id"),
                name=badge_info.get("name"),
                description=badge_info.get("description"),
                badge_type=badge_info.get("badge_type"),
                icon_url=badge_info.get("icon_url"),
                earned_at=eb.get("earned_at")
            ))
        
        # Format available (unearned) badges
        available_badges = []
        for badge in all_badges:
            if badge.get("id") not in earned_badge_ids:
                # Calculate progress for unearned badges
                progress = self._calculate_badge_progress(badge, user, quiz_results)
                available_badges.append(DashboardBadge(
                    id=badge.get("id"),
                    name=badge.get("name"),
                    description=badge.get("description"),
                    badge_type=badge.get("badge_type"),
                    icon_url=badge.get("icon_url"),
                    progress=progress
                ))
        
        badges_data = {
            "total_earned": len(earned_badges),
            "total_available": len(all_badges),
            "earned_badges": earned_badges,
            "available_badges": available_badges
        }
        
        # Get recent quizzes (last 20 to cover weekly activity chart)
        recent_quizzes = [
            RecentQuiz(
                id=q.get("id"),
                quiz_type=q.get("quiz_type"),
                difficulty=q.get("difficulty"),
                score=q.get("score"),
                accuracy=q.get("accuracy"),
                completed_at=q.get("completed_at")
            )
            for q in quiz_results[:20]
        ]
        
        # Get AI recommendations if available
        recommendations = None
        ai_response = self.supabase.table("ai_personalization").select("*").eq(
            "user_id", user_id
        ).execute()
        
        if ai_response.data:
            ai_data = ai_response.data[0]
            recommendations = AIRecommendations(
                recommended_difficulty=ai_data.get("recommended_difficulty"),
                weak_areas=ai_data.get("weak_areas", []),
                strong_areas=ai_data.get("strong_areas", []),
                specific_recommendations=ai_data.get("specific_recommendations")
            )
        
        # Create dashboard response
        return DashboardData(
            user=UserResponse(**user),
            stats=stats,
            badges=badges_data,
            recent_quizzes=recent_quizzes,
            recommendations=recommendations
        )
    
    def _calculate_badge_progress(self, badge: dict, user: dict, quizzes: list[dict]) -> float:
        """
        Calculate progress percentage toward earning a badge.
        
        Args:
            badge: Badge definition
            user: User data
            quizzes: User's quiz results
            
        Returns:
            float: Progress percentage (0-100)
        """
        requirement = badge.get("requirement", {})
        badge_type = badge.get("badge_type")
        
        if badge_type == "streak":
            required = requirement.get("streak_days", 1)
            current = user.get("current_streak", 0)
            return min(100.0, (current / required) * 100)
        
        elif badge_type == "completion":
            required = requirement.get("total_quizzes", 1)
            current = len(quizzes)
            return min(100.0, (current / required) * 100)
        
        elif badge_type == "milestone":
            required = requirement.get("total_points", 1)
            current = user.get("total_points", 0)
            return min(100.0, (current / required) * 100)
        
        elif badge_type == "accuracy":
            min_quizzes = requirement.get("min_quizzes", 1)
            min_accuracy = requirement.get("min_accuracy", 100)
            
            if len(quizzes) < min_quizzes:
                # Progress based on quiz count
                return (len(quizzes) / min_quizzes) * 50  # 50% for having enough quizzes
            
            # Progress based on accuracy
            recent = sorted(quizzes, key=lambda x: x.get("completed_at", ""), reverse=True)[:min_quizzes]
            avg_accuracy = sum(q.get("accuracy", 0) for q in recent) / len(recent)
            return min(100.0, (avg_accuracy / min_accuracy) * 100)
        
        return 0.0
