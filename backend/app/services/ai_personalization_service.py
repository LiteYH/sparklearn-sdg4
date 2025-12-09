"""
AI personalization service for database operations.

This module handles storage and retrieval of AI-generated personalization data.
"""

from typing import Optional
from app.core.database import get_supabase_client
from app.schemas.ai_personalization import (
    AIPersonalizationCreate,
    AIPersonalizationUpdate,
    QuizGenerationContext
)


class AIPersonalizationService:
    """Service class for AI personalization database operations."""
    
    def __init__(self):
        """Initialize the AI personalization service with a Supabase client."""
        self.supabase = get_supabase_client()
    
    async def get_personalization(self, user_id: str) -> Optional[dict]:
        """
        Get AI personalization data for a user.
        
        Args:
            user_id: The user's internal ID
            
        Returns:
            Optional[dict]: Personalization data if exists
        """
        response = self.supabase.table("ai_personalization").select("*").eq("user_id", user_id).execute()
        return response.data[0] if response.data else None
    
    async def create_personalization(self, user_id: str, data: AIPersonalizationCreate) -> dict:
        """
        Create initial AI personalization record for a user.
        
        Args:
            user_id: The user's internal ID
            data: Personalization data from AI analysis
            
        Returns:
            dict: Created personalization data
        """
        personalization_dict = data.model_dump()
        personalization_dict["user_id"] = user_id
        
        response = self.supabase.table("ai_personalization").insert(personalization_dict).execute()
        
        if not response.data:
            raise Exception("Failed to create AI personalization")
        
        return response.data[0]
    
    async def update_personalization(self, user_id: str, data: AIPersonalizationUpdate) -> dict:
        """
        Update AI personalization data for a user.
        
        This is called after each quiz to update recommendations based on
        the latest performance analysis.
        
        Args:
            user_id: The user's internal ID
            data: Updated personalization data from AI analysis
            
        Returns:
            dict: Updated personalization data
        """
        update_dict = data.model_dump(exclude_unset=True)
        
        if not update_dict:
            existing = await self.get_personalization(user_id)
            if existing:
                return existing
            raise Exception("No data to update")
        
        response = self.supabase.table("ai_personalization").update(update_dict).eq("user_id", user_id).execute()
        
        if not response.data:
            raise Exception("Failed to update AI personalization")
        
        return response.data[0]
    
    async def upsert_personalization(self, user_id: str, data: AIPersonalizationCreate) -> dict:
        """
        Create or update AI personalization data.
        
        This combines create and update operations - if personalization exists,
        it updates it; otherwise, it creates a new record.
        
        Args:
            user_id: The user's internal ID
            data: Personalization data from AI analysis
            
        Returns:
            dict: Created or updated personalization data
        """
        existing = await self.get_personalization(user_id)
        
        if existing:
            # Update existing
            update_data = AIPersonalizationUpdate(**data.model_dump())
            return await self.update_personalization(user_id, update_data)
        else:
            # Create new
            return await self.create_personalization(user_id, data)
    
    async def get_quiz_generation_context(self, user_id: str, quiz_type: str) -> QuizGenerationContext:
        """
        Get context data for AI quiz generation.
        
        This aggregates user preferences and personalization data into a
        single context object that can be sent to the AI for quiz generation.
        
        Args:
            user_id: The user's internal ID
            quiz_type: Type of quiz (daily or regular)
            
        Returns:
            QuizGenerationContext: Context data for quiz generation
        """
        # Get user preferences
        prefs_response = self.supabase.table("user_preferences").select("*").eq("user_id", user_id).execute()
        prefs = prefs_response.data[0] if prefs_response.data else {}
        
        # Get AI personalization
        personalization = await self.get_personalization(user_id)
        
        return QuizGenerationContext(
            user_id=user_id,
            quiz_type=quiz_type,
            preferred_difficulty=prefs.get("preferred_difficulty", "medium"),
            preferred_questions_count=prefs.get("preferred_questions_count", 10),
            weak_areas=personalization.get("weak_areas", []) if personalization else [],
            strong_areas=personalization.get("strong_areas", []) if personalization else [],
            last_summary=personalization.get("summary") if personalization else None,
            specific_recommendations=personalization.get("specific_recommendations") if personalization else None
        )
