"""
Authentication dependencies for Clerk integration.

This module provides FastAPI dependencies for authenticating requests
using Clerk's session tokens. It leverages the official Clerk Python SDK
to verify JWT tokens and extract user information for protected routes.

Based on Clerk's official Python SDK documentation:
https://github.com/clerk/clerk-sdk-python

Example:
    >>> from fastapi import Depends
    >>> from app.core.auth import get_current_user
    >>> 
    >>> @app.get("/protected")
    >>> async def protected_route(clerk_user_id: str = Depends(get_current_user)):
    >>>     return {"user_id": clerk_user_id}
"""

from fastapi import Depends, HTTPException, status, Request
from fastapi.security import HTTPBearer, HTTPAuthorizationCredentials
from clerk_backend_api import Clerk
from clerk_backend_api.security.types import AuthenticateRequestOptions
from typing import Optional
from app.core.config import settings
import httpx


security = HTTPBearer()


def get_clerk_client() -> Clerk:
    """
    Get a configured Clerk client instance.
    
    Returns:
        Clerk: Configured Clerk client for authentication operations
        
    Raises:
        ValueError: If CLERK_SECRET_KEY is not configured
    """
    if not settings.CLERK_SECRET_KEY:
        raise ValueError("CLERK_SECRET_KEY must be configured in environment variables")
    
    return Clerk(bearer_auth=settings.CLERK_SECRET_KEY)


async def verify_clerk_session(request: Request) -> Optional[str]:
    """
    Verify a Clerk session token using the official Clerk Python SDK.
    
    This function uses Clerk's `authenticate_request` method to verify
    the JWT token from the request. It supports tokens from the Authorization
    header (Bearer token) for API requests.
    
    Args:
        request: FastAPI Request object containing authentication headers
        
    Returns:
        Optional[str]: Clerk user ID if authenticated, None otherwise
        
    Example:
        >>> user_id = await verify_clerk_session(request)
        >>> if user_id:
        >>>     print(f"Authenticated as: {user_id}")
    """
    try:
        clerk = get_clerk_client()
        
        # Convert FastAPI Request to httpx.Request for Clerk SDK
        httpx_request = httpx.Request(
            method=request.method,
            url=str(request.url),
            headers=dict(request.headers),
        )
        
        # Authenticate the request using Clerk SDK
        request_state = clerk.authenticate_request(
            httpx_request,
            AuthenticateRequestOptions(
                authorized_parties=[str(request.base_url).rstrip('/')]
            )
        )
        
        if request_state.is_signed_in:
            # Extract user ID from the authenticated request state
            return request_state.user_id
        
        return None
        
    except Exception as e:
        # Log the error but don't expose details to client
        print(f"Clerk authentication error: {str(e)}")
        return None


async def get_current_user(
    request: Request,
    credentials: HTTPAuthorizationCredentials = Depends(security)
) -> str:
    """
    FastAPI dependency to get the current authenticated user's Clerk ID.
    
    This dependency verifies the JWT token from the Authorization header
    using Clerk's official Python SDK, then returns the user's Clerk ID.
    Use this dependency in route handlers that require authentication.
    
    Args:
        request: FastAPI Request object
        credentials: HTTP Bearer credentials from Authorization header
        
    Returns:
        str: Clerk user ID (from the verified session token)
        
    Raises:
        HTTPException: If authentication fails or token is invalid
        
    Example:
        >>> @router.get("/me")
        >>> async def get_me(clerk_user_id: str = Depends(get_current_user)):
        >>>     return {"user_id": clerk_user_id}
    """
    user_id = await verify_clerk_session(request)
    
    if user_id is None:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Could not validate credentials",
            headers={"WWW-Authenticate": "Bearer"},
        )
    
    return user_id


async def get_optional_user(request: Request) -> Optional[str]:
    """
    FastAPI dependency for optional authentication.
    
    Similar to get_current_user but returns None if no credentials are provided
    or authentication fails, instead of raising an exception. Useful for routes
    that work differently for authenticated vs. anonymous users.
    
    Args:
        request: FastAPI Request object
        
    Returns:
        Optional[str]: Clerk user ID if authenticated, None otherwise
        
    Example:
        >>> @router.get("/content")
        >>> async def get_content(
        >>>     request: Request,
        >>>     user_id: Optional[str] = Depends(get_optional_user)
        >>> ):
        >>>     if user_id:
        >>>         return personalized_content(user_id)
        >>>     return default_content()
    """
    return await verify_clerk_session(request)
