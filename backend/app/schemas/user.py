"""
User schemas for request/response validation
"""

from typing import Optional
from pydantic import BaseModel, EmailStr, Field


class UserBase(BaseModel):
    """Base user schema with shared fields"""
    username: str = Field(..., min_length=3, max_length=50)
    email: EmailStr
    full_name: Optional[str] = None


class UserCreate(UserBase):
    """Schema for creating a new user"""
    password: str = Field(..., min_length=8)


class UserUpdate(BaseModel):
    """Schema for updating a user (all fields optional)"""
    username: Optional[str] = Field(None, min_length=3, max_length=50)
    email: Optional[EmailStr] = None
    full_name: Optional[str] = None
    password: Optional[str] = Field(None, min_length=8)


class User(UserBase):
    """Schema for user response (excludes password)"""
    id: int
    is_active: bool = True
    created_at: Optional[str] = None
    
    model_config = {"from_attributes": True}


class UserInDB(User):
    """Schema for user in database (includes hashed password)"""
    hashed_password: str
