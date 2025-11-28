"""
Progress tracking API endpoints
"""

from typing import List
from fastapi import APIRouter, HTTPException, status
from app.schemas.progress import Progress, ProgressCreate, ProgressUpdate
from app.services.progress_service import ProgressService

router = APIRouter()
progress_service = ProgressService()


@router.get("/user/{user_id}", response_model=List[Progress])
async def get_user_progress(user_id: int):
    """Get all progress records for a user"""
    return await progress_service.get_user_progress(user_id)


@router.get("/{progress_id}", response_model=Progress)
async def get_progress(progress_id: int):
    """Get a specific progress record"""
    progress = await progress_service.get_progress_by_id(progress_id)
    if not progress:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"Progress record with id {progress_id} not found"
        )
    return progress


@router.post("/", response_model=Progress, status_code=status.HTTP_201_CREATED)
async def create_progress(progress: ProgressCreate):
    """Create a new progress record"""
    return await progress_service.create_progress(progress)


@router.put("/{progress_id}", response_model=Progress)
async def update_progress(progress_id: int, progress: ProgressUpdate):
    """Update a progress record"""
    updated_progress = await progress_service.update_progress(progress_id, progress)
    if not updated_progress:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"Progress record with id {progress_id} not found"
        )
    return updated_progress
