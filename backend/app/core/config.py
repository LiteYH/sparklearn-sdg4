"""
Application configuration settings.

This module contains all configuration settings for the Learn4All API,
including Supabase database credentials, Clerk authentication settings,
and application-level configurations.

Environment variables are loaded from .env file in production.
"""

from typing import List
from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    """
    Application settings loaded from environment variables.
    
    Attributes:
        PROJECT_NAME: Name of the application
        VERSION: Current API version
        API_V1_STR: API version prefix for routes
        ALLOWED_ORIGINS: List of allowed CORS origins
        SUPABASE_URL: Supabase project URL
        SUPABASE_KEY: Supabase service role key for backend operations
        CLERK_PUBLISHABLE_KEY: Clerk publishable key for JWT verification
        CLERK_SECRET_KEY: Clerk secret key for backend operations
        DEBUG: Enable debug mode for development
    """
    
    # Project information
    PROJECT_NAME: str = "Learn4All SDG4 API"
    VERSION: str = "0.1.0"
    API_V1_STR: str = "/api/v1"
    
    # CORS settings
    ALLOWED_ORIGINS: List[str] = [
        "http://localhost:3000",
        "http://localhost:5173",
        "http://localhost:8080",
        "https://sparklearn-sdg4.vercel.app",
        "https://sparklearn-sdg4-fawn.vercel.app"
    ]
    
    # Supabase settings
    SUPABASE_URL: str = ""
    SUPABASE_KEY: str = ""
    
    # Supabase S3 Storage settings
    SUPABASE_S3_ENDPOINT: str = ""
    SUPABASE_S3_BUCKET: str = ""
    SUPABASE_S3_REGION: str = ""

    # Clerk authentication settings
    CLERK_PUBLISHABLE_KEY: str = ""
    CLERK_SECRET_KEY: str = ""
    
    # Google Gemini AI settings
    GOOGLE_API_KEY: str = ""
    GEMINI_MODEL_NAME: str = "gemini-2.5-flash-lite"
    
    # Application settings
    DEBUG: bool = True
    
    model_config = SettingsConfigDict(
        env_file=".env",
        case_sensitive=True,
    )


# Create settings instance
settings = Settings()
