"""
Progress tracking schemas for request/response validation
"""

from typing import Optional
from pydantic import BaseModel, Field


class ProgressBase(BaseModel):
    """Base progress schema with shared fields"""
    user_id: int
    lesson_id: int
    status: str = Field(..., pattern="^(not_started|in_progress|completed)$")
    completion_percentage: int = Field(default=0, ge=0, le=100)
    time_spent_minutes: int = Field(default=0, ge=0)


class ProgressCreate(ProgressBase):
    """Schema for creating a new progress record"""
    pass


class ProgressUpdate(BaseModel):
    """Schema for updating progress (all fields optional)"""
    status: Optional[str] = Field(None, pattern="^(not_started|in_progress|completed)$")
    completion_percentage: Optional[int] = Field(None, ge=0, le=100)
    time_spent_minutes: Optional[int] = Field(None, ge=0)


class Progress(ProgressBase):
    """Schema for progress response"""
    id: int
    started_at: Optional[str] = None
    completed_at: Optional[str] = None
    last_accessed: Optional[str] = None
    
    model_config = {"from_attributes": True}
