"""
Tests for user endpoints
"""

import pytest
from fastapi import status


def test_get_users(client):
    """Test GET /api/v1/users/"""
    response = client.get("/api/v1/users/")
    assert response.status_code == status.HTTP_200_OK
    assert isinstance(response.json(), list)


def test_create_user(client, test_user_data):
    """Test POST /api/v1/users/"""
    response = client.post("/api/v1/users/", json=test_user_data)
    assert response.status_code == status.HTTP_201_CREATED
    data = response.json()
    assert data["username"] == test_user_data["username"]
    assert data["email"] == test_user_data["email"]
    assert "password" not in data  # Password should not be returned


def test_get_user_by_id(client):
    """Test GET /api/v1/users/{user_id}"""
    response = client.get("/api/v1/users/1")
    assert response.status_code == status.HTTP_200_OK
    data = response.json()
    assert "id" in data
    assert data["id"] == 1
