"""
Test configuration and fixtures
"""

import pytest
from fastapi.testclient import TestClient
from app.main import app


@pytest.fixture
def client():
    """Create a test client"""
    return TestClient(app)


@pytest.fixture
def test_lesson_data():
    """Sample lesson data for testing"""
    return {
        "title": "Test Lesson",
        "description": "A test lesson",
        "content": "This is test content",
        "difficulty": "beginner",
        "duration_minutes": 20,
        "language": "en"
    }


@pytest.fixture
def test_user_data():
    """Sample user data for testing"""
    return {
        "username": "testuser",
        "email": "test@example.com",
        "full_name": "Test User",
        "password": "testpassword123"
    }
