"""
Tests for lesson endpoints
"""

import pytest
from fastapi import status


def test_get_lessons(client):
    """Test GET /api/v1/lessons/"""
    response = client.get("/api/v1/lessons/")
    assert response.status_code == status.HTTP_200_OK
    assert isinstance(response.json(), list)


def test_create_lesson(client, test_lesson_data):
    """Test POST /api/v1/lessons/"""
    response = client.post("/api/v1/lessons/", json=test_lesson_data)
    assert response.status_code == status.HTTP_201_CREATED
    data = response.json()
    assert data["title"] == test_lesson_data["title"]
    assert "id" in data


def test_get_lesson_by_id(client):
    """Test GET /api/v1/lessons/{lesson_id}"""
    # Assuming lesson with ID 1 exists (from initial data)
    response = client.get("/api/v1/lessons/1")
    assert response.status_code == status.HTTP_200_OK
    data = response.json()
    assert "id" in data
    assert data["id"] == 1


def test_get_nonexistent_lesson(client):
    """Test GET /api/v1/lessons/{lesson_id} with invalid ID"""
    response = client.get("/api/v1/lessons/9999")
    assert response.status_code == status.HTTP_404_NOT_FOUND


def test_update_lesson(client, test_lesson_data):
    """Test PUT /api/v1/lessons/{lesson_id}"""
    # First create a lesson
    create_response = client.post("/api/v1/lessons/", json=test_lesson_data)
    lesson_id = create_response.json()["id"]
    
    # Update it
    update_data = {"title": "Updated Title"}
    response = client.put(f"/api/v1/lessons/{lesson_id}", json=update_data)
    assert response.status_code == status.HTTP_200_OK
    data = response.json()
    assert data["title"] == "Updated Title"
