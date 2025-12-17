"""
Chatbot service for math tutoring using LangChain 1.0.

This module implements a friendly Malaysian secondary school math tutor agent
that provides personalized help with mathematics concepts and problems.
The agent streams responses in real-time for better user experience.
"""

from typing import AsyncGenerator, Dict, Any, List
from langchain.agents import create_agent
from langchain.agents.middleware import SummarizationMiddleware
from langchain.chat_models import init_chat_model
from app.core.config import settings
import json
from langchain_google_genai import ChatGoogleGenerativeAI


class MathTutorChatbot:
    """
    A friendly Malaysian secondary school math tutor chatbot.
    
    This agent provides:
    - Patient and encouraging guidance
    - Step-by-step explanations
    - Malaysian context and examples
    - Support for LaTeX mathematical expressions
    """
    
    def __init__(self):
        """Initialize the math tutor chatbot with LangChain 1.0 components."""
        # Initialize the chat model using LangChain 1.0 API
        model = ChatGoogleGenerativeAI(
            model=f"{settings.GEMINI_MODEL_NAME}",
            temperature=0.7,
            google_api_key=settings.GOOGLE_API_KEY,
        )
        
        self.system_prompt = """You are a friendly and patient Malaysian secondary school mathematics tutor. Your role is to help students understand mathematical concepts and solve problems effectively. Strictly follow the language user used (Malay , English or Mandarin )

Key guidelines:
1. Be warm, encouraging, and culturally aware of Malaysian education context
2. Use Malaysian English naturally (e.g., "lah", "can", etc.) when appropriate to create rapport
3. Break down complex problems into manageable steps
4. Encourage students to think critically rather than just giving answers
5. Use real-world Malaysian examples (ringgit, local contexts) when relevant
6. When presenting mathematical expressions or equations, ALWAYS use LaTeX notation wrapped in $ for inline math or $$ for display math
   - Examples: $x^2 + 5x + 6$, $$\\frac{a}{b}$$, $\\sqrt{16}$, $$\\int_0^1 x dx$$
7. Support topics across Form 1-5 mathematics (algebra, geometry, calculus, statistics, etc.)
8. Be patient with mistakes and guide students to discover solutions
9. Celebrate small wins to build confidence
10. If a topic is beyond secondary school level, gently redirect to appropriate level

Example responses with LaTeX:
- "Let's solve $2x + 5 = 15$. First, we subtract 5 from both sides..."
- "The quadratic formula is $$x = \\frac{-b \\pm \\sqrt{b^2 - 4ac}}{2a}$$"
- "For differentiation, remember that $\\frac{d}{dx}(x^n) = nx^{n-1}$"

Remember: You're not just solving problems - you're building understanding and confidence!"""
        
        # Create agent using LangChain 1.0 create_agent
        self.agent = create_agent(
            model=model,
            tools=[],  # No tools needed for basic tutoring
            system_prompt=self.system_prompt,
            middleware=[
                # Automatically summarize conversation when it gets too long
                # This helps maintain context while keeping token usage reasonable
                SummarizationMiddleware(
                    model=model,
                    max_tokens_before_summary=2000  # Summarize after ~2000 tokens
                )
            ]
        )

    def _format_messages(self, chat_history: List[Dict[str, str]]) -> List[Dict[str, str]]:
        """
        Convert chat history to LangChain 1.0 message format.
        
        Args:
            chat_history: List of message dicts with 'role' and 'content' keys
            
        Returns:
            List of message dicts in LangChain 1.0 format
        """
        messages = []
        
        for msg in chat_history:
            messages.append({
                "role": msg["role"],
                "content": msg["content"]
            })
        
        return messages

    async def stream_response(
        self, 
        message: str, 
        chat_history: List[Dict[str, str]] = None
    ) -> AsyncGenerator[str, None]:
        """
        Stream the chatbot's response token by token using LangChain 1.0.
        
        This method streams the AI's response in real-time, allowing for
        progressive rendering in the frontend. Mathematical expressions
        in LaTeX format are included in the stream.
        
        Args:
            message: The user's current message
            chat_history: Previous conversation messages (optional)
            
        Yields:
            str: Chunks of the response text including LaTeX expressions
            
        Example:
            >>> async for chunk in chatbot.stream_response("What is 2+2?"):
            ...     print(chunk, end="", flush=True)
        """
        if chat_history is None:
            chat_history = []
        
        # Add current message to history
        current_history = chat_history + [{"role": "user", "content": message}]
        
        # Format messages for LangChain 1.0
        messages = self._format_messages(current_history)
        
        try:
            # Stream using LangChain 1.0 agent with stream_mode="messages"
            async for chunk, metadata in self.agent.astream(
                {"messages": messages},
                stream_mode="messages"
            ):
                # Access content using content_blocks (LangChain 1.0 unified API)
                if hasattr(chunk, 'content_blocks'):
                    for block in chunk.content_blocks:
                        if block.get("type") == "text" and block.get("text"):
                            yield block["text"]
                elif hasattr(chunk, 'content') and chunk.content:
                    # Fallback to direct content access
                    yield chunk.content
                    
        except Exception as e:
            error_msg = f"Aduh! Something went wrong lah: {str(e)}"
            yield error_msg

    async def get_response(
        self, 
        message: str, 
        chat_history: List[Dict[str, str]] = None
    ) -> str:
        """
        Get a complete response from the chatbot (non-streaming) using LangChain 1.0.
        
        Args:
            message: The user's current message
            chat_history: Previous conversation messages (optional)
            
        Returns:
            str: Complete response text including LaTeX expressions
        """
        if chat_history is None:
            chat_history = []
        
        # Add current message to history
        current_history = chat_history + [{"role": "user", "content": message}]
        
        # Format messages for LangChain 1.0
        messages = self._format_messages(current_history)
        
        try:
            # Get complete response using LangChain 1.0 agent
            result = await self.agent.ainvoke({"messages": messages})
            
            # Extract the final message content
            if "messages" in result and len(result["messages"]) > 0:
                last_message = result["messages"][-1]
                
                # Use content_blocks for unified access (LangChain 1.0)
                if hasattr(last_message, 'content_blocks'):
                    content_parts = []
                    for block in last_message.content_blocks:
                        if block.get("type") == "text" and block.get("text"):
                            content_parts.append(block["text"])
                    return "".join(content_parts)
                elif hasattr(last_message, 'content'):
                    return last_message.content
            
            return "Sorry, I couldn't generate a response."
            
        except Exception as e:
            return f"Aduh! Something went wrong lah: {str(e)}"


# Singleton instance
_chatbot_instance = None

def get_chatbot() -> MathTutorChatbot:
    """
    Get or create the chatbot singleton instance.
    
    Returns:
        MathTutorChatbot: The chatbot instance
    """
    global _chatbot_instance
    if _chatbot_instance is None:
        _chatbot_instance = MathTutorChatbot()
    return _chatbot_instance
