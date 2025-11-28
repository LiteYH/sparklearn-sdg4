"""
Quiz schemas for request/response validation
"""

from typing import List, Optional
from pydantic import BaseModel, Field


class QuestionOption(BaseModel):
    """Schema for a quiz question option"""
    id: str
    text: str
    is_correct: Optional[bool] = None  # Only included in responses for grading


class QuestionBase(BaseModel):
    """Base question schema"""
    question_text: str
    options: List[QuestionOption]
    explanation: Optional[str] = None


class Question(QuestionBase):
    """Schema for question response"""
    id: int


class QuizBase(BaseModel):
    """Base quiz schema with shared fields"""
    title: str = Field(..., min_length=1, max_length=200)
    description: Optional[str] = None
    lesson_id: int
    passing_score: int = Field(default=70, ge=0, le=100)


class QuizCreate(QuizBase):
    """Schema for creating a new quiz"""
    questions: List[QuestionBase]


class Quiz(QuizBase):
    """Schema for quiz response"""
    id: int
    questions: List[Question]
    created_at: Optional[str] = None
    
    model_config = {"from_attributes": True}


class QuizAnswer(BaseModel):
    """Schema for a single quiz answer"""
    question_id: int
    selected_option_id: str


class QuizSubmission(BaseModel):
    """Schema for quiz submission"""
    user_id: int
    answers: List[QuizAnswer]


class QuizResult(BaseModel):
    """Schema for quiz grading result"""
    quiz_id: int
    user_id: int
    score: int
    passed: bool
    total_questions: int
    correct_answers: int
    feedback: List[dict]  # Feedback for each question
