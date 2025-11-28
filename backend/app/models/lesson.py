"""
Lesson database model
"""

# Placeholder for SQLAlchemy or other ORM models
# Example structure:
#
# from sqlalchemy import Column, Integer, String, Text, DateTime
# from sqlalchemy.sql import func
# from app.core.database import Base
#
# class Lesson(Base):
#     __tablename__ = "lessons"
#     
#     id = Column(Integer, primary_key=True, index=True)
#     title = Column(String(200), nullable=False)
#     description = Column(Text)
#     content = Column(Text, nullable=False)
#     difficulty = Column(String(20), nullable=False)
#     duration_minutes = Column(Integer, nullable=False)
#     language = Column(String(10), default="en")
#     created_at = Column(DateTime(timezone=True), server_default=func.now())
#     updated_at = Column(DateTime(timezone=True), onupdate=func.now())
