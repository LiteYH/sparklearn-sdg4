"""
Leaderboard-related Pydantic schemas for request/response validation.

This module defines schemas for leaderboard entries and rankings.
"""

from pydantic import BaseModel, Field
from typing import Optional, List
from datetime import date


class BadgeInfo(BaseModel):
    """Schema for badge information in leaderboard."""
    id: str
    name: str
    badge_type: str
    icon_url: Optional[str] = None


class LeaderboardEntry(BaseModel):
    """
    Schema for a single leaderboard entry.
    
    Represents one user's ranking on the leaderboard.
    
    Attributes:
        rank: User's position on the leaderboard
        user_id: User's unique identifier
        username: User's display name
        total_points: Total points earned by the user
        current_streak: User's current daily streak
        total_quizzes: Number of quizzes completed
        average_accuracy: Average accuracy across all quizzes
        badges: List of badges earned by the user
    """
    rank: int = Field(..., ge=1, description="Position on leaderboard")
    user_id: str
    username: str
    total_points: int = Field(..., ge=0)
    current_streak: int = Field(..., ge=0)
    total_quizzes: int = Field(..., ge=0)
    average_accuracy: float = Field(..., ge=0, le=100, description="Average accuracy percentage")
    badges: List[BadgeInfo] = Field(default_factory=list, description="Badges earned by the user")


class LeaderboardResponse(BaseModel):
    """
    Schema for leaderboard responses.
    
    Returns a paginated list of leaderboard entries with metadata.
    """
    entries: list[LeaderboardEntry]
    total_users: int
    current_user_rank: Optional[int] = Field(
        None,
        description="Current user's rank if authenticated"
    )
    last_updated: date = Field(..., description="Last time leaderboard was calculated")


class LeaderboardTimeframe(str):
    """Time periods for leaderboard filtering."""
    ALL_TIME = "all_time"
    THIS_MONTH = "this_month"
    THIS_WEEK = "this_week"
