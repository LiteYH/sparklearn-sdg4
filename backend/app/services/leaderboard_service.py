"""
Leaderboard service for ranking and user comparisons.

This module handles leaderboard queries and ranking calculations.
"""

from datetime import date, timedelta
from typing import Optional
from app.core.database import get_supabase_client
from app.schemas.leaderboard import LeaderboardEntry, LeaderboardResponse, BadgeInfo


class LeaderboardService:
    """Service class for leaderboard database operations."""
    
    def __init__(self):
        """Initialize the leaderboard service with a Supabase client."""
        self.supabase = get_supabase_client()
    
    async def get_leaderboard(
        self,
        limit: int = 50,
        offset: int = 0,
        timeframe: str = "all_time",
        current_user_id: Optional[str] = None
    ) -> LeaderboardResponse:
        """
        Get leaderboard rankings.
        
        Args:
            limit: Number of entries to return
            offset: Number of entries to skip
            timeframe: Time period filter (all_time, this_month, this_week)
            current_user_id: Current user's ID to include their rank
            
        Returns:
            LeaderboardResponse: Leaderboard data with rankings
        """
        # Get users with their stats
        users_response = self.supabase.table("users").select(
            "id, username, total_points, current_streak"
        ).order("total_points", desc=True).execute()
        
        users = users_response.data
        
        # Calculate quiz stats for each user
        entries = []
        current_user_rank = None
        
        for idx, user in enumerate(users, start=1):
            # Get quiz count and average accuracy
            quiz_response = self.supabase.table("quiz_results").select("accuracy").eq(
                "user_id", user["id"]
            ).execute()
            
            quizzes = quiz_response.data
            total_quizzes = len(quizzes)
            avg_accuracy = sum(q.get("accuracy", 0) for q in quizzes) / total_quizzes if total_quizzes > 0 else 0
            
            # Get user's badges
            badges_response = self.supabase.table("user_badges").select(
                "badge_id, badges(id, name, badge_type, icon_url)"
            ).eq("user_id", user["id"]).execute()
            
            badges = []
            for badge_data in badges_response.data:
                if badge_data.get("badges"):
                    badge = badge_data["badges"]
                    badges.append(BadgeInfo(
                        id=badge["id"],
                        name=badge["name"],
                        badge_type=badge["badge_type"],
                        icon_url=badge.get("icon_url")
                    ))
            
            # Apply timeframe filter if needed
            if timeframe != "all_time":
                filtered_quizzes = self._filter_by_timeframe(quizzes, timeframe)
                if not filtered_quizzes:
                    continue
            
            # Check if this is within our pagination range
            if offset <= idx - 1 < offset + limit:
                entry = LeaderboardEntry(
                    rank=idx,
                    user_id=user["id"],
                    username=user["username"],
                    total_points=user["total_points"],
                    current_streak=user["current_streak"],
                    total_quizzes=total_quizzes,
                    average_accuracy=round(avg_accuracy, 2),
                    badges=badges
                )
                entries.append(entry)
            
            # Track current user's rank
            if current_user_id and user["id"] == current_user_id:
                current_user_rank = idx
        
        return LeaderboardResponse(
            entries=entries,
            total_users=len(users),
            current_user_rank=current_user_rank,
            last_updated=date.today()
        )
    
    def _filter_by_timeframe(self, quizzes: list[dict], timeframe: str) -> list[dict]:
        """
        Filter quizzes by timeframe.
        
        Args:
            quizzes: List of quiz results
            timeframe: Time period (this_month, this_week)
            
        Returns:
            list[dict]: Filtered quiz results
        """
        today = date.today()
        
        if timeframe == "this_week":
            start_of_week = today - timedelta(days=today.weekday())
            return [
                q for q in quizzes
                if self._parse_date(q.get("completed_at")) >= start_of_week
            ]
        
        elif timeframe == "this_month":
            start_of_month = today.replace(day=1)
            return [
                q for q in quizzes
                if self._parse_date(q.get("completed_at")) >= start_of_month
            ]
        
        return quizzes
    
    def _parse_date(self, date_str: Optional[str]) -> date:
        """Parse date string to date object."""
        if not date_str:
            return date.min
        
        from datetime import datetime
        try:
            return datetime.fromisoformat(date_str.replace('Z', '+00:00')).date()
        except:
            return date.min
    
    async def get_user_rank(self, user_id: str) -> Optional[int]:
        """
        Get a specific user's rank on the leaderboard.
        
        Args:
            user_id: The user's internal ID
            
        Returns:
            Optional[int]: User's rank (1-indexed) or None if not found
        """
        response = self.supabase.table("users").select("id, total_points").order(
            "total_points", desc=True
        ).execute()
        
        for idx, user in enumerate(response.data, start=1):
            if user["id"] == user_id:
                return idx
        
        return None
    
    async def get_nearby_users(self, user_id: str, range_size: int = 5) -> list[LeaderboardEntry]:
        """
        Get users near a specific user on the leaderboard.
        
        Useful for showing users their immediate competition.
        
        Args:
            user_id: The user's internal ID
            range_size: Number of users to show above and below
            
        Returns:
            list[LeaderboardEntry]: Users near the target user
        """
        user_rank = await self.get_user_rank(user_id)
        
        if not user_rank:
            return []
        
        # Calculate range
        start_rank = max(1, user_rank - range_size)
        end_rank = user_rank + range_size
        
        # Get leaderboard in that range
        leaderboard = await self.get_leaderboard(
            limit=end_rank - start_rank + 1,
            offset=start_rank - 1,
            current_user_id=user_id
        )
        
        return leaderboard.entries
