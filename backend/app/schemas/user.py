"""
User-related Pydantic schemas for request/response validation.

This module defines all schemas related to users, including profile data,
preferences, and statistics. These schemas are used for API request
validation and response serialization.
"""

from pydantic import BaseModel, EmailStr, Field, ConfigDict
from typing import Optional
from datetime import datetime, date
from enum import Enum


class DifficultyLevel(str, Enum):
    """Quiz difficulty levels."""
    EASY = "easy"
    MEDIUM = "medium"
    HARD = "hard"


class UserBase(BaseModel):
    """
    Base user schema with common fields.
    
    Attributes:
        username: User's display name
        email: User's email address
    """
    username: str = Field(..., min_length=3, max_length=50, description="User's display name")
    email: EmailStr = Field(..., description="User's email address")


class UserCreate(UserBase):
    """
    Schema for creating a new user.
    
    Used when a new user signs up through Clerk and we create
    their profile in our database.
    
    Attributes:
        clerk_id: Unique identifier from Clerk authentication
    """
    clerk_id: str = Field(..., description="Clerk authentication user ID")


class UserUpdate(BaseModel):
    """
    Schema for updating user information.
    
    All fields are optional to allow partial updates.
    """
    username: Optional[str] = Field(None, min_length=3, max_length=50)
    email: Optional[EmailStr] = None


class UserResponse(UserBase):
    """
    Schema for user responses returned by the API.
    
    Includes all user data plus computed statistics.
    """
    id: str
    clerk_id: str
    total_points: int = 0
    current_streak: int = 0
    longest_streak: int = 0
    last_daily_quiz_date: Optional[date] = None
    created_at: datetime
    updated_at: datetime
    
    model_config = ConfigDict(from_attributes=True)


class UserStats(BaseModel):
    """
    User statistics summary.
    
    Provides an overview of user performance and progress.
    """
    total_points: int
    current_streak: int
    longest_streak: int
    total_quizzes: int
    total_daily_quizzes: int
    average_accuracy: float
    total_badges: int
    rank: Optional[int] = None


class UserPreferencesBase(BaseModel):
    """
    Base schema for user preferences.
    
    Attributes:
        preferred_difficulty: User's preferred quiz difficulty
        preferred_questions_count: Preferred number of questions per quiz
        daily_reminder_enabled: Whether to send daily quiz reminders
    """
    preferred_difficulty: DifficultyLevel = Field(
        default=DifficultyLevel.MEDIUM,
        description="Preferred quiz difficulty level"
    )
    preferred_questions_count: int = Field(
        default=10,
        ge=5,
        le=30,
        description="Preferred number of questions per quiz"
    )
    daily_reminder_enabled: bool = Field(
        default=True,
        description="Enable daily quiz reminders"
    )


class UserPreferencesCreate(UserPreferencesBase):
    """Schema for creating user preferences."""
    pass


class UserPreferencesUpdate(BaseModel):
    """Schema for updating user preferences (all optional)."""
    preferred_difficulty: Optional[DifficultyLevel] = None
    preferred_questions_count: Optional[int] = Field(None, ge=5, le=30)
    daily_reminder_enabled: Optional[bool] = None


class UserPreferencesResponse(UserPreferencesBase):
    """Schema for user preferences responses."""
    id: str
    user_id: str
    created_at: datetime
    updated_at: datetime
    
    model_config = ConfigDict(from_attributes=True)


class DashboardBadge(BaseModel):
    """Badge information for dashboard display."""
    id: str
    name: str
    description: str
    badge_type: str
    icon_url: Optional[str] = None
    earned_at: Optional[datetime] = None
    progress: Optional[float] = None  # Progress percentage for unearned badges
    
    model_config = ConfigDict(from_attributes=True)


class RecentQuiz(BaseModel):
    """Recent quiz result for dashboard."""
    id: str
    quiz_type: str
    difficulty: str
    score: int
    accuracy: float
    completed_at: datetime
    
    model_config = ConfigDict(from_attributes=True)


class DashboardStats(BaseModel):
    """Comprehensive statistics for dashboard."""
    total_quizzes: int
    total_daily_quizzes: int
    total_regular_quizzes: int
    average_accuracy: float
    total_correct_answers: int
    best_streak: int
    current_level: int
    points_to_next_level: int
    total_study_time: int  # in seconds
    accuracy_by_difficulty: dict


class AIRecommendations(BaseModel):
    """AI personalization recommendations."""
    recommended_difficulty: str
    weak_areas: list[str]
    strong_areas: list[str]
    specific_recommendations: Optional[str] = None
    
    model_config = ConfigDict(from_attributes=True)


class DashboardData(BaseModel):
    """Complete dashboard data aggregation."""
    user: UserResponse
    stats: DashboardStats
    badges: dict  # Contains total_earned, total_available, earned_badges, available_badges
    recent_quizzes: list[RecentQuiz]
    recommendations: Optional[AIRecommendations] = None

