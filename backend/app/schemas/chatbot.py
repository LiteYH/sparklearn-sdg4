"""
Pydantic schemas for chatbot API.

Defines request and response models for the math tutor chatbot endpoints.
"""

from typing import List, Optional
from pydantic import BaseModel, Field


class ChatMessage(BaseModel):
    """
    A single message in a chat conversation.
    
    Attributes:
        role: The message sender ('user' or 'assistant')
        content: The message text content
    """
    role: str = Field(..., description="Message role: 'user' or 'assistant'")
    content: str = Field(..., description="Message content")
    
    model_config = {
        "json_schema_extra": {
            "examples": [
                {
                    "role": "user",
                    "content": "Can you help me solve this equation: 2x + 5 = 15?"
                }
            ]
        }
    }


class ChatRequest(BaseModel):
    """
    Request model for chat endpoint.
    
    Attributes:
        message: The user's current message
        chat_history: Previous conversation messages (optional)
    """
    message: str = Field(..., min_length=1, description="User's current message")
    chat_history: Optional[List[ChatMessage]] = Field(
        default=None, 
        description="Previous conversation messages"
    )
    
    model_config = {
        "json_schema_extra": {
            "examples": [
                {
                    "message": "What is the quadratic formula?",
                    "chat_history": [
                        {
                            "role": "user",
                            "content": "Hello! Can you help me with math?"
                        },
                        {
                            "role": "assistant",
                            "content": "Hello! Of course I can help you with math! What would you like to learn today?"
                        }
                    ]
                }
            ]
        }
    }


class ChatResponse(BaseModel):
    """
    Response model for non-streaming chat endpoint.
    
    Attributes:
        response: The complete assistant response
        success: Whether the request was successful
    """
    response: str = Field(..., description="Complete assistant response")
    success: bool = Field(default=True, description="Request success status")
    
    model_config = {
        "json_schema_extra": {
            "examples": [
                {
                    "response": "The quadratic formula is $$x = \\frac{-b \\pm \\sqrt{b^2 - 4ac}}{2a}$$",
                    "success": True
                }
            ]
        }
    }
