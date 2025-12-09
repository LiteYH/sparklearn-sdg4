"""
Leaderboard API endpoints.

This module provides REST API endpoints for leaderboard rankings
and user comparisons.
"""

from fastapi import APIRouter, HTTPException, Query, Depends, Request
from typing import Optional
from app.schemas.leaderboard import LeaderboardResponse, LeaderboardEntry
from app.services.leaderboard_service import LeaderboardService
from app.services.user_service import UserService
from app.core.auth import get_optional_user

router = APIRouter()
leaderboard_service = LeaderboardService()
user_service = UserService()


@router.get("/", response_model=LeaderboardResponse)
async def get_leaderboard(
    request: Request,
    limit: int = Query(50, ge=1, le=100, description="Number of entries to return"),
    offset: int = Query(0, ge=0, description="Number of entries to skip"),
    timeframe: str = Query("all_time", regex="^(all_time|this_month|this_week)$"),
    clerk_user_id: Optional[str] = Depends(get_optional_user)
):
    """
    Get leaderboard rankings.
    
    Returns top users ranked by total points. If authenticated,
    includes the current user's rank.
    
    Args:
        limit: Number of entries to return (max 100)
        offset: Pagination offset
        timeframe: Time period for rankings (all_time, this_month, this_week)
        
    Returns:
        LeaderboardResponse: Leaderboard data with rankings
    """
    # Get user_id if authenticated
    current_user_id = None
    if clerk_user_id:
        user = await user_service.get_user_by_clerk_id(clerk_user_id)
        if user:
            current_user_id = user["id"]
    
    leaderboard = await leaderboard_service.get_leaderboard(
        limit=limit,
        offset=offset,
        timeframe=timeframe,
        current_user_id=current_user_id
    )
    
    return leaderboard


@router.get("/me/rank", response_model=dict)
async def get_my_rank(
    request: Request,
    clerk_user_id: str = Depends(get_optional_user)
):
    """
    Get the current user's leaderboard rank.
    
    Returns:
        dict: User's rank and percentile
        
    Raises:
        HTTPException: If user not authenticated or not found
    """
    if not clerk_user_id:
        raise HTTPException(status_code=401, detail="Authentication required")
    
    user = await user_service.get_user_by_clerk_id(clerk_user_id)
    if not user:
        raise HTTPException(status_code=404, detail="User not found")
    
    rank = await leaderboard_service.get_user_rank(user["id"])
    
    if rank is None:
        return {
            "rank": None,
            "message": "User not yet ranked. Complete a quiz to appear on the leaderboard!"
        }
    
    # Get total users for percentile calculation
    all_users = await leaderboard_service.get_leaderboard(limit=1, offset=0)
    total_users = all_users.total_users
    
    percentile = ((total_users - rank) / total_users * 100) if total_users > 0 else 0
    
    return {
        "rank": rank,
        "total_users": total_users,
        "percentile": round(percentile, 2),
        "message": f"You're in the top {round(100 - percentile, 2)}% of users!"
    }


@router.get("/me/nearby", response_model=list[LeaderboardEntry])
async def get_nearby_users(
    request: Request,
    range_size: int = Query(5, ge=1, le=20, description="Number of users above and below"),
    clerk_user_id: str = Depends(get_optional_user)
):
    """
    Get users near the current user on the leaderboard.
    
    Useful for showing immediate competition and nearby players.
    
    Args:
        range_size: Number of users to show above and below (max 20)
        
    Returns:
        list[LeaderboardEntry]: Users near the current user
        
    Raises:
        HTTPException: If user not authenticated or not found
    """
    if not clerk_user_id:
        raise HTTPException(status_code=401, detail="Authentication required")
    
    user = await user_service.get_user_by_clerk_id(clerk_user_id)
    if not user:
        raise HTTPException(status_code=404, detail="User not found")
    
    nearby_users = await leaderboard_service.get_nearby_users(user["id"], range_size)
    
    return nearby_users
