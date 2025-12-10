"""
User-related API endpoints.

This module provides REST API endpoints for user management including
profile operations, preferences, and statistics.
"""

from fastapi import APIRouter, HTTPException, status, Depends, Request
from app.schemas.user import (
    UserCreate, UserUpdate, UserResponse, UserStats,
    UserPreferencesCreate, UserPreferencesUpdate, UserPreferencesResponse
)
from app.services.user_service import UserService
from app.core.auth import get_current_user

router = APIRouter()
user_service = UserService()


@router.post("/", response_model=UserResponse, status_code=status.HTTP_201_CREATED)
async def create_user_profile(
    user_data: UserCreate,
    request: Request,
    clerk_user_id: str = Depends(get_current_user)
):
    """
    Create a user profile after Clerk authentication.
    
    This endpoint should be called after a user successfully signs up
    through Clerk to create their profile in our database.
    
    Args:
        user_data: User profile data (username, email, clerk_id)
        clerk_user_id: Authenticated user's Clerk ID from JWT
        
    Returns:
        UserResponse: Created user profile
        
    Raises:
        HTTPException: If user already exists or creation fails
    """
    print(f"📝 Creating user profile for: {clerk_user_id}")
    print(f"📦 Received data: {user_data.model_dump()}")
    
    # Verify the clerk_id matches the authenticated user
    if user_data.clerk_id != clerk_user_id:
        print(f"⚠️ Clerk ID mismatch! Provided: {user_data.clerk_id}, Expected: {clerk_user_id}")
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Cannot create profile for another user"
        )
    
    # Check if user already exists
    existing = await user_service.get_user_by_clerk_id(clerk_user_id)
    if existing:
        print(f"✅ User already exists, returning existing profile")
        return UserResponse(**existing)
    
    try:
        user = await user_service.create_user(user_data)
        print(f"✅ User created successfully: {user.get('id')}")
        return UserResponse(**user)
    except Exception as e:
        print(f"❌ Error creating user: {str(e)}")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Failed to create user profile: {str(e)}"
        )


@router.get("/me", response_model=UserResponse)
async def get_current_user_profile(
    request: Request,
    clerk_user_id: str = Depends(get_current_user)
):
    """
    Get the current authenticated user's profile.
    
    Returns:
        UserResponse: Current user's profile data
        
    Raises:
        HTTPException: If user profile not found
    """
    user = await user_service.get_user_by_clerk_id(clerk_user_id)
    
    if not user:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="User profile not found. Please create your profile first."
        )
    
    return UserResponse(**user)


@router.put("/me", response_model=UserResponse)
async def update_current_user_profile(
    user_data: UserUpdate,
    request: Request,
    clerk_user_id: str = Depends(get_current_user)
):
    """
    Update the current authenticated user's profile.
    
    Args:
        user_data: Updated user data (partial updates allowed)
        
    Returns:
        UserResponse: Updated user profile
        
    Raises:
        HTTPException: If user not found or update fails
    """
    user = await user_service.get_user_by_clerk_id(clerk_user_id)
    
    if not user:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="User profile not found"
        )
    
    updated = await user_service.update_user(user["id"], user_data)
    return UserResponse(**updated)


@router.get("/me/stats", response_model=UserStats)
async def get_current_user_stats(
    request: Request,
    clerk_user_id: str = Depends(get_current_user)
):
    """
    Get comprehensive statistics for the current user.
    
    Returns user's points, streaks, quiz counts, accuracy, badges, and rank.
    
    Returns:
        UserStats: User's statistics and performance metrics
        
    Raises:
        HTTPException: If user not found
    """
    user = await user_service.get_user_by_clerk_id(clerk_user_id)
    
    if not user:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="User profile not found"
        )
    
    stats = await user_service.get_user_stats(user["id"])
    return stats


@router.get("/me/preferences", response_model=UserPreferencesResponse)
async def get_user_preferences(
    request: Request,
    clerk_user_id: str = Depends(get_current_user)
):
    """
    Get the current user's preferences.
    
    Creates default preferences if they don't exist.
    
    Returns:
        UserPreferencesResponse: User's preferences
        
    Raises:
        HTTPException: If user not found
    """
    user = await user_service.get_user_by_clerk_id(clerk_user_id)
    
    if not user:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="User profile not found"
        )
    
    prefs = await user_service.get_or_create_user_preferences(user["id"])
    return UserPreferencesResponse(**prefs)


@router.put("/me/preferences", response_model=UserPreferencesResponse)
async def update_user_preferences(
    preferences: UserPreferencesUpdate,
    request: Request,
    clerk_user_id: str = Depends(get_current_user)
):
    """
    Update the current user's preferences.
    
    Args:
        preferences: Updated preference data (partial updates allowed)
        
    Returns:
        UserPreferencesResponse: Updated preferences
        
    Raises:
        HTTPException: If user not found or update fails
    """
    user = await user_service.get_user_by_clerk_id(clerk_user_id)
    
    if not user:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="User profile not found"
        )
    
    # Ensure preferences exist
    await user_service.get_or_create_user_preferences(user["id"])
    
    # Update preferences
    updated = await user_service.update_user_preferences(user["id"], preferences)
    return UserPreferencesResponse(**updated)


@router.get("/{user_id}", response_model=UserResponse)
async def get_user_by_id(user_id: str):
    """
    Get a specific user's public profile by ID.
    
    This endpoint is public and returns basic user information
    for leaderboard and social features.
    
    Args:
        user_id: The user's internal ID
        
    Returns:
        UserResponse: User's public profile
        
    Raises:
        HTTPException: If user not found
    """
    user = await user_service.get_user_by_id(user_id)
    
    if not user:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"User with id {user_id} not found"
        )
    
    return UserResponse(**user)
async def update_user(user_id: int, user: UserUpdate):
    """Update an existing user"""
    updated_user = await user_service.update_user(user_id, user)
    if not updated_user:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"User with id {user_id} not found"
        )
    return updated_user


@router.delete("/{user_id}", status_code=status.HTTP_204_NO_CONTENT)
async def delete_user(user_id: int):
    """Delete a user"""
    success = await user_service.delete_user(user_id)
    if not success:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"User with id {user_id} not found"
        )
