"""
Badge-related API endpoints.

This module provides REST API endpoints for badge operations including
viewing earned badges, checking progress, and badge information.
"""

from fastapi import APIRouter, HTTPException, status, Depends, Request
from app.schemas.badge import (
    BadgeResponse, UserBadgesCollection, BadgeProgressCollection
)
from app.services.badge_service import BadgeService
from app.services.user_service import UserService
from app.core.auth import get_current_user

router = APIRouter()
badge_service = BadgeService()
user_service = UserService()


@router.get("/", response_model=list[BadgeResponse])
async def get_all_badges():
    """
    Get all available badges in the system.
    
    This endpoint is public and shows all badges that users can earn.
    
    Returns:
        list[BadgeResponse]: List of all badge definitions
    """
    badges = await badge_service.get_all_badges()
    return [BadgeResponse(**badge) for badge in badges]


@router.get("/{badge_id}", response_model=BadgeResponse)
async def get_badge(badge_id: str):
    """
    Get details of a specific badge.
    
    Args:
        badge_id: The badge ID
        
    Returns:
        BadgeResponse: Badge details
        
    Raises:
        HTTPException: If badge not found
    """
    badge = await badge_service.get_badge(badge_id)
    
    if not badge:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"Badge with id {badge_id} not found"
        )
    
    return BadgeResponse(**badge)


@router.get("/me/earned", response_model=UserBadgesCollection)
async def get_my_badges(
    request: Request,
    clerk_user_id: str = Depends(get_current_user)
):
    """
    Get all badges earned by the current user.
    
    Returns badges organized by type with earned dates.
    
    Returns:
        UserBadgesCollection: User's earned badges grouped by type
        
    Raises:
        HTTPException: If user not found
    """
    user = await user_service.get_user_by_clerk_id(clerk_user_id)
    if not user:
        raise HTTPException(status_code=404, detail="User not found")
    
    user_badges = await badge_service.get_user_badges(user["id"])
    
    # Group badges by type
    badges_by_type = {}
    for ub in user_badges:
        badge_type = ub["badges"]["badge_type"]
        if badge_type not in badges_by_type:
            badges_by_type[badge_type] = []
        badges_by_type[badge_type].append(ub)
    
    from app.schemas.badge import UserBadgeResponse
    badge_responses = [
        UserBadgeResponse(
            id=ub["id"],
            user_id=ub["user_id"],
            badge=BadgeResponse(**ub["badges"]),
            earned_at=ub["earned_at"]
        )
        for ub in user_badges
    ]
    
    return UserBadgesCollection(
        total_badges=len(user_badges),
        badges=badge_responses,
        badges_by_type={
            badge_type: [
                UserBadgeResponse(
                    id=ub["id"],
                    user_id=ub["user_id"],
                    badge=BadgeResponse(**ub["badges"]),
                    earned_at=ub["earned_at"]
                )
                for ub in badges
            ]
            for badge_type, badges in badges_by_type.items()
        }
    )


@router.get("/me/progress", response_model=BadgeProgressCollection)
async def get_badge_progress(
    request: Request,
    clerk_user_id: str = Depends(get_current_user)
):
    """
    Get progress toward unearned badges.
    
    Shows how close the user is to earning each badge they haven't yet earned.
    
    Returns:
        BadgeProgressCollection: Progress for all unearned badges
        
    Raises:
        HTTPException: If user not found
    """
    user = await user_service.get_user_by_clerk_id(clerk_user_id)
    if not user:
        raise HTTPException(status_code=404, detail="User not found")
    
    progress = await badge_service.get_badge_progress(user["id"])
    
    return BadgeProgressCollection(progress_items=progress)


@router.post("/check-new", response_model=dict)
async def check_for_new_badges(
    request: Request,
    clerk_user_id: str = Depends(get_current_user)
):
    """
    Manually trigger badge eligibility check.
    
    Checks all badge requirements and awards any newly eligible badges.
    This is automatically called after quiz submission, but can be
    triggered manually if needed.
    
    Returns:
        dict: List of newly awarded badges
        
    Raises:
        HTTPException: If user not found
    """
    user = await user_service.get_user_by_clerk_id(clerk_user_id)
    if not user:
        raise HTTPException(status_code=404, detail="User not found")
    
    newly_awarded = await badge_service.check_and_award_badges(user["id"])
    
    return {
        "message": f"Found {len(newly_awarded)} new badge(s)",
        "newly_awarded_badges": [
            BadgeResponse(**badge) for badge in newly_awarded
        ]
    }
