"""
Lesson schemas for request/response validation
"""

from typing import Optional
from pydantic import BaseModel, Field


class LessonBase(BaseModel):
    """Base lesson schema with shared fields"""
    title: str = Field(..., min_length=1, max_length=200)
    description: Optional[str] = None
    content: str
    difficulty: str = Field(..., pattern="^(beginner|intermediate|advanced)$")
    duration_minutes: int = Field(..., gt=0)
    language: str = Field(default="en")


class LessonCreate(LessonBase):
    """Schema for creating a new lesson"""
    pass


class LessonUpdate(BaseModel):
    """Schema for updating a lesson (all fields optional)"""
    title: Optional[str] = Field(None, min_length=1, max_length=200)
    description: Optional[str] = None
    content: Optional[str] = None
    difficulty: Optional[str] = Field(None, pattern="^(beginner|intermediate|advanced)$")
    duration_minutes: Optional[int] = Field(None, gt=0)
    language: Optional[str] = None


class Lesson(LessonBase):
    """Schema for lesson response with database fields"""
    id: int
    created_at: Optional[str] = None
    updated_at: Optional[str] = None
    
    model_config = {"from_attributes": True}
