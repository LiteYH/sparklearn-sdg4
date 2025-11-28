"""
Lesson service - Business logic for lesson operations
"""

from typing import List, Optional
from datetime import datetime
from app.schemas.lesson import Lesson, LessonCreate, LessonUpdate


class LessonService:
    """Service class for lesson-related business logic"""
    
    def __init__(self):
        # In-memory storage for demo purposes
        # Replace with actual database operations
        self.lessons: List[dict] = [
            {
                "id": 1,
                "title": "Introduction to Python",
                "description": "Learn the basics of Python programming",
                "content": "Python is a versatile programming language...",
                "difficulty": "beginner",
                "duration_minutes": 30,
                "language": "en",
                "created_at": datetime.now().isoformat(),
                "updated_at": None
            }
        ]
        self.next_id = 2
    
    async def get_all_lessons(self) -> List[Lesson]:
        """Get all lessons"""
        return [Lesson(**lesson) for lesson in self.lessons]
    
    async def get_lesson_by_id(self, lesson_id: int) -> Optional[Lesson]:
        """Get a specific lesson by ID"""
        lesson = next((l for l in self.lessons if l["id"] == lesson_id), None)
        return Lesson(**lesson) if lesson else None
    
    async def create_lesson(self, lesson: LessonCreate) -> Lesson:
        """Create a new lesson"""
        lesson_dict = lesson.model_dump()
        lesson_dict["id"] = self.next_id
        lesson_dict["created_at"] = datetime.now().isoformat()
        lesson_dict["updated_at"] = None
        
        self.lessons.append(lesson_dict)
        self.next_id += 1
        
        return Lesson(**lesson_dict)
    
    async def update_lesson(self, lesson_id: int, lesson: LessonUpdate) -> Optional[Lesson]:
        """Update an existing lesson"""
        existing = next((l for l in self.lessons if l["id"] == lesson_id), None)
        if not existing:
            return None
        
        update_data = lesson.model_dump(exclude_unset=True)
        existing.update(update_data)
        existing["updated_at"] = datetime.now().isoformat()
        
        return Lesson(**existing)
    
    async def delete_lesson(self, lesson_id: int) -> bool:
        """Delete a lesson"""
        lesson = next((l for l in self.lessons if l["id"] == lesson_id), None)
        if lesson:
            self.lessons.remove(lesson)
            return True
        return False
