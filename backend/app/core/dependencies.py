"""
Shared dependencies for dependency injection
"""

from typing import Annotated
from fastapi import Header, HTTPException, status


async def get_token_header(x_token: Annotated[str | None, Header()] = None):
    """
    Validate token header (placeholder for authentication)
    """
    # This is a placeholder - implement actual authentication logic
    if x_token is None:
        return None
    
    # Example token validation
    if x_token != "fake-super-secret-token":
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="X-Token header invalid"
        )
    return x_token


async def get_current_user(token: Annotated[str | None, Header(alias="Authorization")] = None):
    """
    Get current authenticated user (placeholder)
    """
    # This is a placeholder - implement actual user authentication
    if token is None:
        return None
    
    # Parse token and get user
    # For now, return a mock user
    return {"username": "demo_user", "email": "demo@example.com"}
