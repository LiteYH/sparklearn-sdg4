"""
Daily question-related Pydantic schemas for request/response validation.

This module defines schemas for AI-generated daily math integration questions
for Malaysian secondary school students.
"""

from pydantic import BaseModel, Field
from typing import Optional, List
from datetime import date


class DailyQuestionGenerate(BaseModel):
    """Request schema for generating a daily question."""
    user_id: str = Field(..., description="User's internal ID")


class DailyQuestionResponse(BaseModel):
    """Response schema for a generated daily question."""
    question_text: str = Field(..., description="The math problem with LaTeX notation")
    topic: str = Field(..., description="Malaysian integration topic")
    difficulty: str = Field(..., description="Question difficulty level")
    solution_steps: List[str] = Field(default_factory=list, description="Step-by-step solution")
    explanation: str = Field(..., description="Why this question helps the user")
    latex_expressions: List[str] = Field(default_factory=list, description="LaTeX expressions used")
    common_mistakes: List[str] = Field(default_factory=list, description="Common student errors")
    date: str = Field(..., description="Date of the question")
    completed: bool = Field(default=False, description="Whether already completed today")
    correct_answer: Optional[str] = Field(None, description="The correct answer (only included for validation)")


class DailyQuestionAnswer(BaseModel):
    """Request schema for submitting an answer to daily question."""
    user_answer: str = Field(..., description="User's submitted answer")
    question_data: dict = Field(..., description="Original question data")


class DailyQuestionResult(BaseModel):
    """Response schema for daily question result."""
    is_correct: bool = Field(..., description="Whether answer is correct")
    correct_answer: str = Field(..., description="The correct answer")
    user_answer: str = Field(..., description="User's submitted answer")
    solution_steps: List[str] = Field(default_factory=list, description="Solution steps")
    explanation: str = Field(..., description="Explanation")
    points_earned: int = Field(default=0, description="Points earned")
    streak_updated: bool = Field(default=False, description="Whether streak was updated")
    ai_feedback: str = Field(default="", description="AI-generated feedback on the answer")
