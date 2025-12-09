"""
Quiz result-related Pydantic schemas for request/response validation.

This module defines schemas for quiz results, including creation,
responses, and statistics. These schemas are used for API request
validation and response serialization.
"""

from pydantic import BaseModel, Field, ConfigDict
from typing import Optional
from datetime import datetime
from enum import Enum


class QuizType(str, Enum):
    """Type of quiz taken by the user."""
    DAILY = "daily"
    REGULAR = "regular"


class DifficultyLevel(str, Enum):
    """Quiz difficulty levels."""
    EASY = "easy"
    MEDIUM = "medium"
    HARD = "hard"


class QuizResultBase(BaseModel):
    """
    Base schema for quiz results with common fields.
    
    Attributes:
        quiz_type: Whether this is a daily or regular quiz
        difficulty: The difficulty level of the quiz
        total_questions: Total number of questions in the quiz
        correct_answers: Number of correctly answered questions
        score: Points earned from the quiz
        accuracy: Percentage of correct answers (0-100)
        time_taken: Time taken to complete the quiz in seconds
    """
    quiz_type: QuizType = Field(..., description="Type of quiz (daily or regular)")
    difficulty: DifficultyLevel = Field(..., description="Quiz difficulty level")
    total_questions: int = Field(..., ge=1, le=50, description="Total questions in quiz")
    correct_answers: int = Field(..., ge=0, description="Number of correct answers")
    score: int = Field(..., ge=0, description="Points earned")
    accuracy: float = Field(..., ge=0, le=100, description="Accuracy percentage")
    time_taken: Optional[int] = Field(None, ge=0, description="Time taken in seconds")


class QuizResultCreate(QuizResultBase):
    """
    Schema for creating a new quiz result.
    
    Used when a user completes a quiz and we need to store the results.
    The user_id is typically extracted from the authentication token.
    """
    pass


class QuizResultResponse(QuizResultBase):
    """
    Schema for quiz result responses returned by the API.
    
    Includes all quiz data plus metadata like ID and timestamps.
    """
    id: str
    user_id: str
    completed_at: datetime
    
    model_config = ConfigDict(from_attributes=True)


class QuizHistory(BaseModel):
    """
    Schema for quiz history with pagination support.
    
    Used to return a user's quiz history with stats.
    """
    results: list[QuizResultResponse]
    total_count: int
    average_accuracy: float
    total_points: int


class QuizStats(BaseModel):
    """
    Aggregated quiz statistics for a user.
    
    Provides insights into user's performance across all quizzes.
    """
    total_quizzes: int
    total_daily_quizzes: int
    total_regular_quizzes: int
    average_accuracy: float
    total_points: int
    best_streak: int
    current_streak: int
    accuracy_by_difficulty: dict[str, float] = Field(
        default_factory=dict,
        description="Average accuracy per difficulty level"
    )
