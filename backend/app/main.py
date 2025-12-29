"""
Main FastAPI application entry point.

This module initializes the FastAPI application with CORS middleware,
API routes, and health check endpoints.
"""

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.core.config import settings
from app.api import api_router

# Initialize FastAPI application
app = FastAPI(
    title=settings.PROJECT_NAME,
    version=settings.VERSION,
    description="Learn4All SDG4 - Math Integration Quiz Platform API with AI-powered personalization",
    openapi_url=f"{settings.API_V1_STR}/openapi.json",
    docs_url=f"{settings.API_V1_STR}/docs",
    redoc_url=f"{settings.API_V1_STR}/redoc",
)

# Configure CORS
app.add_middleware(
    CORSMiddleware,
    allow_origins=["https://sparklearn-sdg4.vercel.app","https://sparklearn-sdg4-fawn.vercel.app","http://localhost:3000","http://localhost:8080",'https://sparklearn-sdg4-fawn.vercel.com'],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Include API router
app.include_router(api_router, prefix=settings.API_V1_STR)


@app.on_event("startup")
async def startup_event():
    """
    Application startup event handler.
    
    Performs initialization tasks when the application starts.
    """
    print(f"🚀 {settings.PROJECT_NAME} v{settings.VERSION} starting up...")
    print(f"📚 API Documentation: {settings.API_V1_STR}/docs")
    print(f"🔒 CORS enabled for origins: {', '.join(settings.ALLOWED_ORIGINS)}")


@app.get("/")
async def root():
    """
    Root endpoint.
    
    Returns basic API information and links to documentation.
    """
    return {
        "message": "Welcome to Learn4All SDG4 API",
        "description": "Math Integration Quiz Platform with AI-powered personalization",
        "version": settings.VERSION,
        "docs": f"{settings.API_V1_STR}/docs",
        "redoc": f"{settings.API_V1_STR}/redoc"
    }


@app.get("/health")
async def health_check():
    """
    Health check endpoint.
    
    Returns the API health status. Used for monitoring and load balancers.
    """
    return {
        "status": "healthy",
        "version": settings.VERSION
    }
