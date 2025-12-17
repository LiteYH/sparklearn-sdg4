"""
Chatbot API routes.

Provides endpoints for interacting with the Malaysian math tutor chatbot,
including streaming and non-streaming responses.
"""

from fastapi import APIRouter, HTTPException, Depends
from fastapi.responses import StreamingResponse
from app.schemas.chatbot import ChatRequest, ChatResponse
from app.services.chatbot_service import get_chatbot, MathTutorChatbot
from typing import AsyncGenerator
import json

router = APIRouter()


async def format_sse_message(content: str) -> str:
    """
    Format content as Server-Sent Events (SSE) message.
    
    Args:
        content: The content to send
        
    Returns:
        Formatted SSE message string
    """
    return f"data: {json.dumps({'content': content})}\n\n"


async def stream_chatbot_response(
    message: str,
    chat_history: list,
    chatbot: MathTutorChatbot
) -> AsyncGenerator[str, None]:
    """
    Generate streaming response in SSE format.
    
    Args:
        message: User's message
        chat_history: Conversation history
        chatbot: Chatbot instance
        
    Yields:
        SSE formatted message chunks
    """
    try:
        async for chunk in chatbot.stream_response(message, chat_history):
            yield await format_sse_message(chunk)
        
        # Send completion signal
        yield await format_sse_message("[DONE]")
        
    except Exception as e:
        error_msg = f"Error: {str(e)}"
        yield await format_sse_message(error_msg)


@router.post("/chat/stream")
async def chat_stream(
    request: ChatRequest,
    chatbot: MathTutorChatbot = Depends(get_chatbot)
):
    """
    Stream chatbot responses in real-time using Server-Sent Events (SSE).
    
    This endpoint streams the AI tutor's response token by token, allowing
    for progressive rendering in the frontend. Mathematical expressions in
    LaTeX format (e.g., $x^2$ or $$\\frac{a}{b}$$) are included in the stream
    and should be rendered using KaTeX on the frontend.
    
    **Usage Example:**
    ```javascript
    const response = await fetch('/api/v1/chatbot/chat/stream', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
            message: "What is the derivative of x^2?",
            chat_history: []
        })
    });
    
    const reader = response.body.getReader();
    const decoder = new TextDecoder();
    
    while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        
        const chunk = decoder.decode(value);
        const lines = chunk.split('\\n');
        
        for (const line of lines) {
            if (line.startsWith('data: ')) {
                const data = JSON.parse(line.slice(6));
                if (data.content === '[DONE]') break;
                console.log(data.content); // Render with KaTeX
            }
        }
    }
    ```
    
    Args:
        request: Chat request containing message and optional history
        chatbot: Injected chatbot service instance
        
    Returns:
        StreamingResponse with Server-Sent Events
        
    Raises:
        HTTPException: If an error occurs during streaming
    """
    try:
        # Convert Pydantic models to dict for service
        chat_history = []
        if request.chat_history:
            chat_history = [msg.model_dump() for msg in request.chat_history]
        
        return StreamingResponse(
            stream_chatbot_response(request.message, chat_history, chatbot),
            media_type="text/event-stream",
            headers={
                "Cache-Control": "no-cache",
                "Connection": "keep-alive",
                "X-Accel-Buffering": "no",  # Disable nginx buffering
            }
        )
        
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@router.post("/chat", response_model=ChatResponse)
async def chat(
    request: ChatRequest,
    chatbot: MathTutorChatbot = Depends(get_chatbot)
):
    """
    Get a complete chatbot response (non-streaming).
    
    This endpoint waits for the complete response before returning.
    Use the `/chat/stream` endpoint for better user experience with
    progressive rendering.
    
    **Note:** Mathematical expressions are returned in LaTeX format
    and should be rendered using KaTeX on the frontend.
    
    Args:
        request: Chat request containing message and optional history
        chatbot: Injected chatbot service instance
        
    Returns:
        ChatResponse with complete assistant response
        
    Raises:
        HTTPException: If an error occurs during processing
    """
    try:
        # Convert Pydantic models to dict for service
        chat_history = []
        if request.chat_history:
            chat_history = [msg.model_dump() for msg in request.chat_history]
        
        response = await chatbot.get_response(request.message, chat_history)
        
        return ChatResponse(response=response, success=True)
        
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@router.get("/chat/health")
async def health_check():
    """
    Health check endpoint for chatbot service.
    
    Returns:
        Dict indicating service status
    """
    return {
        "status": "healthy",
        "service": "math_tutor_chatbot",
        "streaming_enabled": True
    }
