"""
Progress service - Business logic for progress tracking
"""

from typing import List, Optional
from datetime import datetime
from app.schemas.progress import Progress, ProgressCreate, ProgressUpdate


class ProgressService:
    """Service class for progress tracking business logic"""
    
    def __init__(self):
        # In-memory storage for demo purposes
        self.progress_records: List[dict] = []
        self.next_id = 1
    
    async def get_user_progress(self, user_id: int) -> List[Progress]:
        """Get all progress records for a user"""
        user_progress = [p for p in self.progress_records if p["user_id"] == user_id]
        return [Progress(**progress) for progress in user_progress]
    
    async def get_progress_by_id(self, progress_id: int) -> Optional[Progress]:
        """Get a specific progress record"""
        progress = next((p for p in self.progress_records if p["id"] == progress_id), None)
        return Progress(**progress) if progress else None
    
    async def create_progress(self, progress: ProgressCreate) -> Progress:
        """Create a new progress record"""
        progress_dict = progress.model_dump()
        progress_dict["id"] = self.next_id
        progress_dict["started_at"] = datetime.now().isoformat()
        progress_dict["completed_at"] = None
        progress_dict["last_accessed"] = datetime.now().isoformat()
        
        self.progress_records.append(progress_dict)
        self.next_id += 1
        
        return Progress(**progress_dict)
    
    async def update_progress(self, progress_id: int, progress: ProgressUpdate) -> Optional[Progress]:
        """Update a progress record"""
        existing = next((p for p in self.progress_records if p["id"] == progress_id), None)
        if not existing:
            return None
        
        update_data = progress.model_dump(exclude_unset=True)
        existing.update(update_data)
        existing["last_accessed"] = datetime.now().isoformat()
        
        # If status is completed, set completed_at
        if update_data.get("status") == "completed" and not existing.get("completed_at"):
            existing["completed_at"] = datetime.now().isoformat()
        
        return Progress(**existing)
