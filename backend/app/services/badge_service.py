"""
Badge service for gamification system.

This module handles badge management, award checking, and progress tracking.
"""

from typing import Optional
from app.core.database import get_supabase_client
from app.schemas.badge import BadgeProgress


class BadgeService:
    """Service class for badge-related database operations."""
    
    def __init__(self):
        """Initialize the badge service with a Supabase client."""
        self.supabase = get_supabase_client()
    
    async def get_all_badges(self) -> list[dict]:
        """
        Get all available badges.
        
        Returns:
            list[dict]: List of all badge definitions
        """
        response = self.supabase.table("badges").select("*").order("badge_type").execute()
        return response.data
    
    async def get_badge(self, badge_id: str) -> Optional[dict]:
        """
        Get a specific badge by ID.
        
        Args:
            badge_id: The badge ID
            
        Returns:
            Optional[dict]: Badge data if found
        """
        response = self.supabase.table("badges").select("*").eq("id", badge_id).execute()
        return response.data[0] if response.data else None
    
    async def get_user_badges(self, user_id: str) -> list[dict]:
        """
        Get all badges earned by a user.
        
        Args:
            user_id: The user's internal ID
            
        Returns:
            list[dict]: List of user's badges with badge details
        """
        response = self.supabase.table("user_badges").select(
            "*, badges(*)"
        ).eq("user_id", user_id).order("earned_at", desc=True).execute()
        
        return response.data
    
    async def award_badge(self, user_id: str, badge_id: str) -> dict:
        """
        Award a badge to a user.
        
        Args:
            user_id: The user's internal ID
            badge_id: The badge ID to award
            
        Returns:
            dict: Created user_badge record
            
        Raises:
            Exception: If badge already earned or award fails
        """
        # Check if already earned
        existing = self.supabase.table("user_badges").select("*").eq(
            "user_id", user_id
        ).eq("badge_id", badge_id).execute()
        
        if existing.data:
            raise Exception("Badge already earned")
        
        # Award the badge
        response = self.supabase.table("user_badges").insert({
            "user_id": user_id,
            "badge_id": badge_id
        }).execute()
        
        if not response.data:
            raise Exception("Failed to award badge")
        
        return response.data[0]
    
    async def check_and_award_badges(self, user_id: str) -> list[dict]:
        """
        Check all badge requirements and award eligible badges.
        
        This should be called after significant user actions (completing quiz, etc.)
        to check if any new badges should be awarded.
        
        Args:
            user_id: The user's internal ID
            
        Returns:
            list[dict]: List of newly awarded badges
        """
        # Get user data
        user_response = self.supabase.table("users").select("*").eq("id", user_id).execute()
        if not user_response.data:
            return []
        
        user = user_response.data[0]
        
        # Get quiz stats
        quiz_response = self.supabase.table("quiz_results").select("*").eq("user_id", user_id).execute()
        quizzes = quiz_response.data
        
        # Get currently earned badges
        earned_response = self.supabase.table("user_badges").select("badge_id").eq("user_id", user_id).execute()
        earned_badge_ids = {b["badge_id"] for b in earned_response.data}
        
        # Get all badges
        all_badges = await self.get_all_badges()
        
        newly_awarded = []
        
        for badge in all_badges:
            # Skip if already earned
            if badge["id"] in earned_badge_ids:
                continue
            
            # Check if requirements are met
            if self._check_badge_requirements(badge, user, quizzes):
                try:
                    awarded = await self.award_badge(user_id, badge["id"])
                    newly_awarded.append(badge)
                except Exception:
                    pass  # Badge may have been awarded by another process
        
        return newly_awarded
    
    def _check_badge_requirements(self, badge: dict, user: dict, quizzes: list[dict]) -> bool:
        """
        Check if badge requirements are met.
        
        Args:
            badge: Badge definition with requirements
            user: User data
            quizzes: User's quiz results
            
        Returns:
            bool: True if requirements are met
        """
        requirement = badge.get("requirement", {})
        badge_type = badge.get("badge_type")
        
        if badge_type == "streak":
            return user.get("current_streak", 0) >= requirement.get("streak_days", 0)
        
        elif badge_type == "completion":
            return len(quizzes) >= requirement.get("total_quizzes", 0)
        
        elif badge_type == "milestone":
            return user.get("total_points", 0) >= requirement.get("total_points", 0)
        
        elif badge_type == "accuracy":
            min_accuracy = requirement.get("min_accuracy", 0)
            min_quizzes = requirement.get("min_quizzes", 1)
            
            if len(quizzes) < min_quizzes:
                return False
            
            # Check recent quizzes
            recent_quizzes = sorted(quizzes, key=lambda x: x.get("completed_at", ""), reverse=True)[:min_quizzes]
            
            if min_accuracy == 100:
                # Perfect score - check if any quiz has 100% accuracy
                return any(q.get("accuracy", 0) == 100 for q in recent_quizzes)
            else:
                # Average accuracy check
                avg_accuracy = sum(q.get("accuracy", 0) for q in recent_quizzes) / len(recent_quizzes)
                return avg_accuracy >= min_accuracy
        
        return False
    
    async def get_badge_progress(self, user_id: str) -> list[BadgeProgress]:
        """
        Get progress toward unearned badges.
        
        Args:
            user_id: The user's internal ID
            
        Returns:
            list[BadgeProgress]: Progress for each unearned badge
        """
        # Get user data
        user_response = self.supabase.table("users").select("*").eq("id", user_id).execute()
        if not user_response.data:
            return []
        
        user = user_response.data[0]
        
        # Get quiz stats
        quiz_response = self.supabase.table("quiz_results").select("*").eq("user_id", user_id).execute()
        quizzes = quiz_response.data
        
        # Get earned badges
        earned_response = self.supabase.table("user_badges").select("badge_id").eq("user_id", user_id).execute()
        earned_badge_ids = {b["badge_id"] for b in earned_response.data}
        
        # Get all badges
        all_badges = await self.get_all_badges()
        
        progress_list = []
        
        for badge in all_badges:
            if badge["id"] in earned_badge_ids:
                continue
            
            progress = self._calculate_badge_progress(badge, user, quizzes)
            progress_list.append(progress)
        
        return progress_list
    
    def _calculate_badge_progress(self, badge: dict, user: dict, quizzes: list[dict]) -> BadgeProgress:
        """Calculate progress toward a specific badge."""
        from app.schemas.badge import BadgeResponse
        
        requirement = badge.get("requirement", {})
        badge_type = badge.get("badge_type")
        
        badge_response = BadgeResponse(**badge)
        
        if badge_type == "streak":
            required = requirement.get("streak_days", 0)
            current = user.get("current_streak", 0)
            percentage = min((current / required * 100) if required > 0 else 0, 100)
            
            return BadgeProgress(
                badge=badge_response,
                current_value=current,
                required_value=required,
                percentage=round(percentage, 2),
                is_earned=False
            )
        
        elif badge_type == "completion":
            required = requirement.get("total_quizzes", 0)
            current = len(quizzes)
            percentage = min((current / required * 100) if required > 0 else 0, 100)
            
            return BadgeProgress(
                badge=badge_response,
                current_value=current,
                required_value=required,
                percentage=round(percentage, 2),
                is_earned=False
            )
        
        elif badge_type == "milestone":
            required = requirement.get("total_points", 0)
            current = user.get("total_points", 0)
            percentage = min((current / required * 100) if required > 0 else 0, 100)
            
            return BadgeProgress(
                badge=badge_response,
                current_value=current,
                required_value=required,
                percentage=round(percentage, 2),
                is_earned=False
            )
        
        elif badge_type == "accuracy":
            min_quizzes = requirement.get("min_quizzes", 1)
            current_quizzes = len(quizzes)
            
            if current_quizzes >= min_quizzes:
                recent_quizzes = sorted(quizzes, key=lambda x: x.get("completed_at", ""), reverse=True)[:min_quizzes]
                avg_accuracy = sum(q.get("accuracy", 0) for q in recent_quizzes) / len(recent_quizzes)
            else:
                avg_accuracy = 0
            
            required_accuracy = requirement.get("min_accuracy", 0)
            percentage = min((avg_accuracy / required_accuracy * 100) if required_accuracy > 0 else 0, 100)
            
            return BadgeProgress(
                badge=badge_response,
                current_value=round(avg_accuracy, 2),
                required_value=required_accuracy,
                percentage=round(percentage, 2),
                is_earned=False
            )
        
        return BadgeProgress(
            badge=badge_response,
            current_value=0,
            required_value=0,
            percentage=0,
            is_earned=False
        )
