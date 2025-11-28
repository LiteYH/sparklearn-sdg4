"""
User service - Business logic for user operations
"""

from typing import List, Optional
from datetime import datetime
from app.schemas.user import User, UserCreate, UserUpdate


class UserService:
    """Service class for user-related business logic"""
    
    def __init__(self):
        # In-memory storage for demo purposes
        self.users: List[dict] = [
            {
                "id": 1,
                "username": "demo_user",
                "email": "demo@example.com",
                "full_name": "Demo User",
                "is_active": True,
                "created_at": datetime.now().isoformat()
            }
        ]
        self.next_id = 2
    
    async def get_all_users(self) -> List[User]:
        """Get all users"""
        return [User(**user) for user in self.users]
    
    async def get_user_by_id(self, user_id: int) -> Optional[User]:
        """Get a specific user by ID"""
        user = next((u for u in self.users if u["id"] == user_id), None)
        return User(**user) if user else None
    
    async def create_user(self, user: UserCreate) -> User:
        """Create a new user"""
        user_dict = user.model_dump(exclude={"password"})
        user_dict["id"] = self.next_id
        user_dict["is_active"] = True
        user_dict["created_at"] = datetime.now().isoformat()
        # In production, hash the password before storing
        # user_dict["hashed_password"] = hash_password(user.password)
        
        self.users.append(user_dict)
        self.next_id += 1
        
        return User(**user_dict)
    
    async def update_user(self, user_id: int, user: UserUpdate) -> Optional[User]:
        """Update an existing user"""
        existing = next((u for u in self.users if u["id"] == user_id), None)
        if not existing:
            return None
        
        update_data = user.model_dump(exclude_unset=True, exclude={"password"})
        existing.update(update_data)
        # If password is being updated, hash it
        # if user.password:
        #     existing["hashed_password"] = hash_password(user.password)
        
        return User(**existing)
    
    async def delete_user(self, user_id: int) -> bool:
        """Delete a user"""
        user = next((u for u in self.users if u["id"] == user_id), None)
        if user:
            self.users.remove(user)
            return True
        return False
