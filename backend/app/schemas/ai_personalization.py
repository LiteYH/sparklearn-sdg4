"""
AI personalization-related Pydantic schemas for request/response validation.

This module defines schemas for AI-generated personalization data,
including recommendations, weak/strong areas, and learning insights.
"""

from pydantic import BaseModel, Field, ConfigDict
from typing import Optional
from datetime import datetime
from enum import Enum


class DifficultyLevel(str, Enum):
    """Quiz difficulty levels."""
    EASY = "easy"
    MEDIUM = "medium"
    HARD = "hard"


class AIPersonalizationBase(BaseModel):
    """
    Base schema for AI personalization data.
    
    Attributes:
        summary: Full AI-generated analysis and recommendations
        weak_areas: List of integration topics the user struggles with
        strong_areas: List of integration topics the user excels at
        recommended_difficulty: AI-recommended difficulty for next quiz
        specific_recommendations: Detailed improvement recommendations
    """
    summary: str = Field(..., description="Full AI-generated personalization summary")
    weak_areas: list[str] = Field(
        default_factory=list,
        description="Topics user needs to improve on"
    )
    strong_areas: list[str] = Field(
        default_factory=list,
        description="Topics user has mastered"
    )
    recommended_difficulty: DifficultyLevel = Field(
        ...,
        description="AI-recommended difficulty level"
    )
    specific_recommendations: Optional[str] = Field(
        None,
        description="Specific study recommendations from AI"
    )


class AIPersonalizationCreate(AIPersonalizationBase):
    """
    Schema for creating or updating AI personalization data.
    
    Used when AI analyzes a quiz and generates new recommendations.
    """
    last_quiz_result_id: Optional[str] = Field(
        None,
        description="Reference to the quiz that generated this analysis"
    )


class AIPersonalizationUpdate(BaseModel):
    """
    Schema for updating AI personalization data.
    
    All fields are optional to allow incremental updates.
    """
    summary: Optional[str] = None
    weak_areas: Optional[list[str]] = None
    strong_areas: Optional[list[str]] = None
    recommended_difficulty: Optional[DifficultyLevel] = None
    specific_recommendations: Optional[str] = None
    last_quiz_result_id: Optional[str] = None


class AIPersonalizationResponse(AIPersonalizationBase):
    """
    Schema for AI personalization responses returned by the API.
    
    Includes all personalization data plus metadata.
    """
    id: str
    user_id: str
    last_quiz_result_id: Optional[str] = None
    updated_at: datetime
    
    model_config = ConfigDict(from_attributes=True)


class QuizGenerationContext(BaseModel):
    """
    Schema for quiz generation context sent to AI.
    
    This is used to provide the AI with user's personalization data
    when generating new quiz questions.
    """
    user_id: str
    quiz_type: str = Field(..., description="daily or regular")
    preferred_difficulty: DifficultyLevel
    preferred_questions_count: int = Field(..., ge=5, le=30)
    weak_areas: list[str] = Field(default_factory=list)
    strong_areas: list[str] = Field(default_factory=list)
    last_summary: Optional[str] = None
    specific_recommendations: Optional[str] = None
