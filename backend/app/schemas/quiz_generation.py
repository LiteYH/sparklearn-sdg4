"""
Quiz generation-related Pydantic schemas for request/response validation.

This module defines schemas for AI-generated custom quizzes with multiple questions
for Malaysian secondary school students.
"""

from pydantic import BaseModel, Field
from typing import Optional, List, Literal
from datetime import datetime
from enum import Enum


class QuestionType(str, Enum):
    """Types of questions that can be generated."""
    MULTIPLE_CHOICE = "multiple_choice"
    OPEN_ENDED = "open_ended"
    TRUE_FALSE = "true_false"


class DifficultyLevel(str, Enum):
    """Difficulty levels for questions (AI-determined)."""
    EASY = "easy"
    MEDIUM = "medium"
    HARD = "hard"


class MultipleChoiceOption(BaseModel):
    """Schema for multiple choice options."""
    option_id: str = Field(..., description="A, B, C, or D")
    option_text: str = Field(..., description="The text of the option")


class QuestionGenerationOutput(BaseModel):
    """Simplified structured output for quiz generation (without detailed fields)."""
    question_id: int = Field(..., description="Sequential ID starting from 1")
    question_type: QuestionType = Field(..., description="Type of question")
    question_text: str = Field(..., description="The problem statement with LaTeX math notation")
    
    # For multiple choice questions
    options: Optional[List[MultipleChoiceOption]] = Field(
        None, 
        description="Options for multiple choice questions (A, B, C, D)"
    )
    
    correct_answer: str = Field(..., description="The correct answer or correct option ID for marking")
    topic: str = Field(..., description="Malaysian secondary school math topic")
    difficulty: DifficultyLevel = Field(..., description="AI-determined difficulty level")
    marks: int = Field(..., description="Marks allocated based on difficulty (easy=2, medium=4, hard=6)")


class QuestionOutput(BaseModel):
    """Complete question output including detailed fields for display after marking."""
    question_id: int = Field(..., description="Sequential ID starting from 1")
    question_type: QuestionType = Field(..., description="Type of question")
    question_text: str = Field(..., description="The problem statement with LaTeX math notation")
    
    # For multiple choice questions
    options: Optional[List[MultipleChoiceOption]] = Field(
        None, 
        description="Options for multiple choice questions (A, B, C, D)"
    )
    
    correct_answer: str = Field(..., description="The correct answer or correct option ID")
    solution_steps: List[str] = Field(default_factory=list, description="Step-by-step solution")
    topic: str = Field(..., description="Malaysian secondary school math topic")
    difficulty: DifficultyLevel = Field(..., description="AI-determined difficulty level")
    marks: int = Field(..., description="Marks allocated based on difficulty (easy=2, medium=4, hard=6)")
    explanation: str = Field(..., description="Why this question is appropriate")
    latex_expressions: List[str] = Field(default_factory=list, description="LaTeX expressions used")
    common_mistakes: List[str] = Field(default_factory=list, description="Common student errors")


class QuizGenerationOutput(BaseModel):
    """Simplified structured output for quiz generation."""
    quiz_title: str = Field(..., description="Title of the quiz")
    total_questions: int = Field(..., description="Total number of questions")
    total_marks: int = Field(..., description="Total marks for the quiz")
    estimated_duration_minutes: int = Field(..., description="Estimated completion time")
    topics_covered: List[str] = Field(..., description="List of topics covered")
    difficulty_distribution: dict = Field(
        ..., 
        description="Distribution of questions by difficulty {easy: count, medium: count, hard: count}"
    )
    questions: List[QuestionGenerationOutput] = Field(..., description="List of generated questions")


class QuizOutput(BaseModel):
    """Complete quiz output including detailed fields for display after marking."""
    quiz_title: str = Field(..., description="Title of the quiz")
    total_questions: int = Field(..., description="Total number of questions")
    total_marks: int = Field(..., description="Total marks for the quiz")
    estimated_duration_minutes: int = Field(..., description="Estimated completion time")
    topics_covered: List[str] = Field(..., description="List of topics covered")
    difficulty_distribution: dict = Field(
        ..., 
        description="Distribution of questions by difficulty {easy: count, medium: count, hard: count}"
    )
    questions: List[QuestionOutput] = Field(..., description="List of generated questions")
    personalization_note: str = Field(
        ..., 
        description="How this quiz addresses user's learning needs"
    )


class QuizGenerationRequest(BaseModel):
    """Request schema for generating a custom quiz."""
    user_id: str = Field(..., description="User's internal ID")
    num_questions: int = Field(
        default=10, 
        ge=5, 
        le=30, 
        description="Number of questions to generate (5-30)"
    )
    topics: Optional[List[str]] = Field(
        None, 
        description="Specific topics to focus on (if None, based on weak areas)"
    )
    difficulty_preference: Optional[DifficultyLevel] = Field(
        None, 
        description="Preferred difficulty (if None, AI determines based on performance)"
    )
    include_open_ended: bool = Field(
        default=True, 
        description="Whether to include open-ended questions"
    )
    question_types: Optional[List[QuestionType]] = Field(
        None,
        description="Specific question types to include (if None, mixed types)"
    )


class QuizGenerationResponse(BaseModel):
    """Response schema for generated quiz."""
    quiz_id: str = Field(..., description="Generated quiz ID")
    quiz_data: QuizOutput = Field(..., description="The complete quiz data")
    created_at: datetime = Field(default_factory=datetime.now, description="When quiz was generated")


class FileUpload(BaseModel):
    """Schema for file upload in open-ended questions."""
    file_name: str = Field(..., description="Original file name")
    file_type: str = Field(..., description="File MIME type (image/jpeg, image/png, application/pdf)")
    file_size: int = Field(..., description="File size in bytes")
    file_data: str = Field(..., description="Base64 encoded file data")


class QuizAnswerSubmission(BaseModel):
    """Request schema for submitting answers to a quiz."""
    user_id: str = Field(..., description="User's internal ID")
    quiz_id: str = Field(..., description="Quiz ID")
    answers: List[dict] = Field(
        ..., 
        description="List of answers with question_id, user_answer, and optional file_upload"
    )


class QuestionResult(BaseModel):
    """Result for a single question."""
    question_id: int = Field(..., description="Question ID")
    is_correct: bool = Field(..., description="Whether answer is correct")
    user_answer: str = Field(..., description="User's submitted answer")
    correct_answer: str = Field(..., description="The correct answer")
    marks_earned: int = Field(..., description="Marks earned for this question")
    marks_possible: int = Field(..., description="Total marks possible")
    ai_feedback: str = Field(..., description="AI-generated feedback on the answer")
    solution_steps: List[str] = Field(default_factory=list, description="Solution steps")


class QuizResult(BaseModel):
    """Response schema for quiz result."""
    quiz_id: str = Field(..., description="Quiz ID")
    user_id: str = Field(..., description="User's internal ID")
    total_questions: int = Field(..., description="Total questions in quiz")
    correct_answers: int = Field(..., description="Number of correct answers")
    total_marks_earned: int = Field(..., description="Total marks earned")
    total_marks_possible: int = Field(..., description="Total marks possible")
    percentage_score: float = Field(..., description="Percentage score")
    time_taken_minutes: Optional[int] = Field(None, description="Time taken to complete")
    question_results: List[QuestionResult] = Field(..., description="Results for each question")
    overall_feedback: str = Field(..., description="Overall AI-generated feedback")
    areas_to_improve: List[str] = Field(default_factory=list, description="Topics to work on")
    areas_of_strength: List[str] = Field(default_factory=list, description="Topics mastered")
    completed_at: datetime = Field(default_factory=datetime.now, description="Completion timestamp")
