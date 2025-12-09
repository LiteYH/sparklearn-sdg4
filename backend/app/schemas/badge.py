"""
Badge-related Pydantic schemas for request/response validation.

This module defines schemas for badges, user badge awards, and
badge-related operations in the gamification system.
"""

from pydantic import BaseModel, Field, ConfigDict
from typing import Optional
from datetime import datetime
from enum import Enum


class BadgeType(str, Enum):
    """Types of badges available in the system."""
    STREAK = "streak"
    ACCURACY = "accuracy"
    COMPLETION = "completion"
    MILESTONE = "milestone"


class BadgeBase(BaseModel):
    """
    Base schema for badges with common fields.
    
    Attributes:
        name: Display name of the badge
        description: Description of what the badge represents
        badge_type: Category of the badge
        requirement: JSON structure defining earning criteria
        icon_url: URL to the badge icon image
    """
    name: str = Field(..., min_length=3, max_length=100, description="Badge name")
    description: str = Field(..., min_length=10, max_length=500, description="Badge description")
    badge_type: BadgeType = Field(..., description="Type/category of badge")
    requirement: dict = Field(..., description="Requirements to earn this badge")
    icon_url: Optional[str] = Field(None, description="URL to badge icon")


class BadgeCreate(BadgeBase):
    """Schema for creating a new badge (admin only)."""
    pass


class BadgeUpdate(BaseModel):
    """
    Schema for updating badge information (admin only).
    
    All fields are optional for partial updates.
    """
    name: Optional[str] = Field(None, min_length=3, max_length=100)
    description: Optional[str] = Field(None, min_length=10, max_length=500)
    requirement: Optional[dict] = None
    icon_url: Optional[str] = None


class BadgeResponse(BadgeBase):
    """
    Schema for badge responses returned by the API.
    
    Includes badge data plus metadata.
    """
    id: str
    created_at: datetime
    
    model_config = ConfigDict(from_attributes=True)


class UserBadgeResponse(BaseModel):
    """
    Schema for user badge awards.
    
    Represents a badge that has been earned by a user.
    """
    id: str
    user_id: str
    badge: BadgeResponse
    earned_at: datetime
    
    model_config = ConfigDict(from_attributes=True)


class UserBadgesCollection(BaseModel):
    """
    Schema for a collection of user's badges.
    
    Used to return all badges earned by a user, organized by type.
    """
    total_badges: int
    badges: list[UserBadgeResponse]
    badges_by_type: dict[str, list[UserBadgeResponse]] = Field(
        default_factory=dict,
        description="Badges grouped by type"
    )


class BadgeProgress(BaseModel):
    """
    Schema for tracking progress toward earning a badge.
    
    Shows how close a user is to earning unearned badges.
    """
    badge: BadgeResponse
    current_value: float | int
    required_value: float | int
    percentage: float = Field(..., ge=0, le=100, description="Progress percentage")
    is_earned: bool = False


class BadgeProgressCollection(BaseModel):
    """Collection of badge progress for all badges a user hasn't earned yet."""
    progress_items: list[BadgeProgress]
