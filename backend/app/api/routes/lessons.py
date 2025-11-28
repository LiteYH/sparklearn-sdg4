"""
Lesson-related API endpoints
"""

from typing import List
from fastapi import APIRouter, HTTPException, status
from app.schemas.lesson import Lesson, LessonCreate, LessonUpdate
from app.services.lesson_service import LessonService

router = APIRouter()
lesson_service = LessonService()


@router.get("/", response_model=List[Lesson])
async def get_lessons():
    """Get all lessons"""
    return await lesson_service.get_all_lessons()


@router.get("/{lesson_id}", response_model=Lesson)
async def get_lesson(lesson_id: int):
    """Get a specific lesson by ID"""
    lesson = await lesson_service.get_lesson_by_id(lesson_id)
    if not lesson:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"Lesson with id {lesson_id} not found"
        )
    return lesson


@router.post("/", response_model=Lesson, status_code=status.HTTP_201_CREATED)
async def create_lesson(lesson: LessonCreate):
    """Create a new lesson"""
    return await lesson_service.create_lesson(lesson)


@router.put("/{lesson_id}", response_model=Lesson)
async def update_lesson(lesson_id: int, lesson: LessonUpdate):
    """Update an existing lesson"""
    updated_lesson = await lesson_service.update_lesson(lesson_id, lesson)
    if not updated_lesson:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"Lesson with id {lesson_id} not found"
        )
    return updated_lesson


@router.delete("/{lesson_id}", status_code=status.HTTP_204_NO_CONTENT)
async def delete_lesson(lesson_id: int):
    """Delete a lesson"""
    success = await lesson_service.delete_lesson(lesson_id)
    if not success:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"Lesson with id {lesson_id} not found"
        )
