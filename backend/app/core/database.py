"""
Database client setup for Supabase.

This module initializes the Supabase client used throughout the application
for all database operations. The client is configured using environment
variables defined in config.py.

Example:
    >>> from app.core.database import get_supabase_client
    >>> supabase = get_supabase_client()
    >>> result = supabase.table("users").select("*").execute()
"""

from supabase import create_client, Client
from app.core.config import settings


def get_supabase_client() -> Client:
    """
    Create and return a Supabase client instance.
    
    This function initializes a Supabase client with credentials from
    the application settings. The client is used for all database operations
    throughout the application.
    
    Returns:
        Client: Configured Supabase client instance
        
    Raises:
        ValueError: If SUPABASE_URL or SUPABASE_KEY are not configured
        
    Example:
        >>> supabase = get_supabase_client()
        >>> users = supabase.table("users").select("*").execute()
    """
    if not settings.SUPABASE_URL or not settings.SUPABASE_KEY:
        raise ValueError(
            "SUPABASE_URL and SUPABASE_KEY must be configured in environment variables"
        )
    
    return create_client(settings.SUPABASE_URL, settings.SUPABASE_KEY)


# Global client instance for dependency injection
supabase_client: Client = get_supabase_client()
