"""
API routes for quiz generation functionality.

This module provides endpoints for:
- Generating custom quizzes with multiple questions
- Submitting quiz answers (including file uploads)
- Retrieving quiz results
- Getting quiz history
"""

from fastapi import APIRouter, HTTPException, Depends, UploadFile, File, Form
from typing import List, Optional
import json
from datetime import datetime

from app.schemas.quiz_generation import (
    QuizGenerationRequest,
    QuizGenerationResponse,
    QuizAnswerSubmission,
    QuizResult,
    FileUpload,
    QuizOutput
)
from app.services.quiz_generation_service import QuizGenerationService
from app.services.badge_service import BadgeService
from app.services.user_service import UserService
from app.core.auth import get_current_user

router = APIRouter(prefix="/quiz-generation", tags=["quiz-generation"])

# In-memory storage for generated quizzes (in production, use database)
quiz_storage = {}


@router.post("/generate", response_model=QuizGenerationResponse)
async def generate_quiz(
    request: QuizGenerationRequest,
    current_user: str = Depends(get_current_user)
):
    """
    Generate a personalized multi-question quiz for a user.
    
    The quiz generation uses AI to:
    - Select appropriate topics based on user's weak areas
    - Determine difficulty levels intelligently
    - Create various question types (multiple choice, open-ended, true/false)
    - Allocate marks based on difficulty (easy=2, medium=4, hard=6)
    - Provide comprehensive solutions and common mistakes
    
    Args:
        request: Quiz generation parameters
        current_user: Authenticated user from JWT token
        
    Returns:
        QuizGenerationResponse with complete quiz data
        
    Raises:
        HTTPException: If quiz generation fails
    """
    try:
        # Ensure user_id matches authenticated user
        if request.user_id != current_user:
            raise HTTPException(
                status_code=403,
                detail="Cannot generate quiz for another user"
            )
        
        service = QuizGenerationService()
        response = await service.generate_quiz(request)
        print ("Generated quiz response:", response)
        
        # Store quiz data for later retrieval
        quiz_storage[response.quiz_id] = {
            "quiz_data": response.quiz_data,
            "user_id": request.user_id,
            "created_at": response.created_at
        }
        
        return response
        
    except ValueError as e:
        raise HTTPException(status_code=400, detail=str(e))
    except Exception as e:
        print(f"Error generating quiz: {e}")
        raise HTTPException(
            status_code=500,
            detail=f"Failed to generate quiz: {str(e)}"
        )


@router.get("/quiz/{quiz_id}", response_model=QuizOutput)
async def get_quiz(
    quiz_id: str,
    current_user: str = Depends(get_current_user)
):
    """
    Retrieve a generated quiz by ID.
    
    Args:
        quiz_id: The quiz ID
        current_user: Authenticated user from JWT token
        
    Returns:
        QuizOutput with quiz data
        
    Raises:
        HTTPException: If quiz not found or unauthorized
    """
    if quiz_id not in quiz_storage:
        raise HTTPException(status_code=404, detail="Quiz not found")
    
    quiz_info = quiz_storage[quiz_id]
    
    # Check if user owns this quiz
    if quiz_info["user_id"] != current_user:
        raise HTTPException(
            status_code=403,
            detail="Cannot access another user's quiz"
        )
    
    return quiz_info["quiz_data"]


@router.post("/submit", response_model=QuizResult)
async def submit_quiz_answers(
    quiz_id: str = Form(...),
    user_id: str = Form(...),
    answers_json: str = Form(..., description="JSON string of answers"),
    files: Optional[List[UploadFile]] = File(None, description="Optional files for open-ended questions"),
    current_user: str = Depends(get_current_user)
):
    """
    Submit answers to a quiz and get evaluated results.
    
    This unified endpoint:
    - Evaluates multiple choice and true/false questions automatically
    - Uses AI to evaluate open-ended questions
    - Supports optional file uploads (PDF, JPG, PNG) for open-ended questions
    - Provides detailed feedback for each question
    - Calculates overall score and identifies strengths/weaknesses
    - Updates user's AI personalization based on performance
    
    Args:
        quiz_id: The quiz ID
        user_id: User's Clerk ID
        answers_json: JSON string containing answers array
        files: Optional uploaded files for open-ended questions
        current_user: Authenticated user from JWT token
        
    Returns:
        QuizResult with detailed evaluation and feedback
        
    Example answers_json format:
    ```json
    [
        {
            "question_id": 1,
            "user_answer": "A"
        },
        {
            "question_id": 2,
            "user_answer": "Working shown in uploaded file",
            "file_index": 0
        }
    ]
    ```
        
    Raises:
        HTTPException: If quiz not found or evaluation fails
    """
    try:
        print(f"=== Quiz Submission Debug ===")
        print(f"Quiz ID: {quiz_id}")
        print(f"User ID: {user_id}")
        print(f"Current User: {current_user}")
        print(f"Available quizzes in storage: {list(quiz_storage.keys())}")
        
        # Ensure user_id matches authenticated user
        if user_id != current_user:
            raise HTTPException(
                status_code=403,
                detail="Cannot submit answers for another user"
            )
        
        # Parse answers JSON
        try:
            answers = json.loads(answers_json)
            print(f"Parsed {len(answers)} answers")
        except json.JSONDecodeError as e:
            raise HTTPException(
                status_code=400,
                detail=f"Invalid answers_json format: {str(e)}"
            )
        
        # Process file uploads if provided
        file_uploads = []
        if files:
            print(f"Processing {len(files)} uploaded files")
            import base64
            for file in files:
                # Validate file type
                allowed_types = ["application/pdf", "image/jpeg", "image/png", "image/jpg"]
                if file.content_type not in allowed_types:
                    raise HTTPException(
                        status_code=400,
                        detail=f"File type {file.content_type} not allowed. "
                               f"Only PDF, JPG, and PNG files are accepted."
                    )
                
                # Validate file size (max 10MB)
                content = await file.read()
                if len(content) > 10 * 1024 * 1024:
                    raise HTTPException(
                        status_code=400,
                        detail=f"File {file.filename} is too large. Maximum size is 10MB."
                    )
                
                # Store file data
                file_upload = FileUpload(
                    file_name=file.filename,
                    file_type=file.content_type,
                    file_size=len(content),
                    file_data=base64.b64encode(content).decode('utf-8')
                )
                file_uploads.append(file_upload)
                print(f"Processed file: {file.filename} ({len(content)} bytes)")
        
        # Attach files to corresponding answers
        for answer in answers:
            file_index = answer.get("file_index")
            if file_index is not None and file_index < len(file_uploads):
                answer["file_upload"] = file_uploads[file_index].model_dump()
                print(f"Attached file to question {answer.get('question_id')}")
        
        # Retrieve quiz data
        if quiz_id not in quiz_storage:
            print(f"ERROR: Quiz {quiz_id} not found in storage")
            raise HTTPException(
                status_code=404, 
                detail=f"Quiz not found. Available quizzes: {list(quiz_storage.keys())}"
            )
        
        quiz_info = quiz_storage[quiz_id]
        quiz_data = quiz_info["quiz_data"]
        print(f"Retrieved quiz data: {quiz_data.quiz_title}")
        
        # Check if user owns this quiz (current_user is the Clerk ID string)
        if quiz_info["user_id"] != current_user:
            raise HTTPException(
                status_code=403,
                detail="Cannot submit answers to another user's quiz"
            )
        
        # Create submission
        submission = QuizAnswerSubmission(
            quiz_id=quiz_id,
            user_id=user_id,
            answers=answers
        )
        
        # Evaluate answers
        print("Starting quiz evaluation...")
        service = QuizGenerationService()
        result = await service.evaluate_quiz_answers(submission, quiz_data)
        print(f"Evaluation complete. Score: {result.percentage_score}%")
        
        # Save quiz result to database and update user stats
        try:
            # Get internal user ID from Clerk ID
            from app.services.user_service import UserService
            from app.services.quiz_result_service import QuizResultService
            from app.schemas.quiz_result import QuizResultCreate, QuizType, DifficultyLevel
            
            user_service = UserService()
            internal_user = await user_service.get_user_by_clerk_id(user_id)
            
            if internal_user:
                internal_user_id = internal_user["id"]
                
                # Determine quiz type and difficulty from quiz data or default values
                # For custom generated quizzes, we'll use 'regular' type
                quiz_type = QuizType.REGULAR
                
                # Determine difficulty based on quiz difficulty distribution or default to medium
                difficulty_dist = quiz_data.difficulty_distribution
                if difficulty_dist.get("hard", 0) > difficulty_dist.get("easy", 0) and difficulty_dist.get("hard", 0) > difficulty_dist.get("medium", 0):
                    difficulty = DifficultyLevel.HARD
                elif difficulty_dist.get("easy", 0) > difficulty_dist.get("medium", 0):
                    difficulty = DifficultyLevel.EASY
                else:
                    difficulty = DifficultyLevel.MEDIUM
                
                # Calculate accuracy percentage
                accuracy = (result.correct_answers / result.total_questions * 100) if result.total_questions > 0 else 0
                
                # Create quiz result for database
                quiz_result_data = QuizResultCreate(
                    quiz_type=quiz_type,
                    difficulty=difficulty,
                    total_questions=result.total_questions,
                    correct_answers=result.correct_answers,
                    score=result.total_marks_earned,
                    accuracy=round(accuracy, 2),
                    time_taken=result.time_taken_minutes * 60 if result.time_taken_minutes else None  # Convert to seconds
                )
                
                # Save to database
                quiz_result_service = QuizResultService()
                saved_result = await quiz_result_service.create_quiz_result(internal_user_id, quiz_result_data)
                print(f"Quiz result saved to database with ID: {saved_result['id']}")
                
                # Update user points and streak
                points_earned = result.total_marks_earned
                await user_service.update_user_points(internal_user_id, points_earned)
                print(f"Updated user points: +{points_earned}")
                
                # Check and award badges after quiz completion
                badge_service = BadgeService()
                newly_awarded = await badge_service.check_and_award_badges(internal_user_id)
                if newly_awarded:
                    print(f"Awarded {len(newly_awarded)} new badges: {[b['name'] for b in newly_awarded]}")
                else:
                    print(f"No new badges awarded")
            else:
                print(f"Warning: Could not find internal user ID for Clerk ID {user_id}")
        except Exception as save_error:
            print(f"Warning: Failed to save quiz result or update user stats: {save_error}")
            import traceback
            traceback.print_exc()
            # Don't fail the quiz submission if database save fails, but user should be notified
        
        return result
        
    except HTTPException:
        raise
    except Exception as e:
        import traceback
        print(f"Error submitting quiz answers: {e}")
        print(traceback.format_exc())
        raise HTTPException(
            status_code=500,
            detail=f"Failed to evaluate quiz: {str(e)}"
        )


@router.post("/submit-with-files", response_model=QuizResult)
async def submit_quiz_with_files(
    quiz_id: str = Form(...),
    user_id: str = Form(...),
    answers_json: str = Form(..., description="JSON string of answers"),
    files: Optional[List[UploadFile]] = File(None, description="Files for open-ended questions"),
    current_user: str = Depends(get_current_user)
):
    """
    Submit quiz answers with file uploads for open-ended questions.
    
    This endpoint supports file uploads (PDF, JPG, PNG) for open-ended questions
    where students need to show their working.
    
    Args:
        quiz_id: The quiz ID
        user_id: User's internal ID
        answers_json: JSON string containing answers array
        files: Uploaded files (optional)
        current_user: Authenticated user from JWT token
        
    Returns:
        QuizResult with detailed evaluation and feedback
        
    Example answers_json format:
    ```json
    [
        {
            "question_id": 1,
            "user_answer": "Option A"
        },
        {
            "question_id": 2,
            "user_answer": "Working shown in uploaded file",
            "file_index": 0
        }
    ]
    ```
        
    Raises:
        HTTPException: If validation or evaluation fails
    """
    try:
        # Ensure user_id matches authenticated user
        if user_id != current_user:
            raise HTTPException(
                status_code=403,
                detail="Cannot submit answers for another user"
            )
        
        # Parse answers JSON
        try:
            answers = json.loads(answers_json)
        except json.JSONDecodeError:
            raise HTTPException(
                status_code=400,
                detail="Invalid answers_json format"
            )
        
        # Process file uploads
        file_uploads = []
        if files:
            for file in files:
                # Validate file type
                allowed_types = ["application/pdf", "image/jpeg", "image/png", "image/jpg"]
                if file.content_type not in allowed_types:
                    raise HTTPException(
                        status_code=400,
                        detail=f"File type {file.content_type} not allowed. "
                               f"Only PDF, JPG, and PNG files are accepted."
                    )
                
                # Validate file size (max 10MB)
                content = await file.read()
                if len(content) > 10 * 1024 * 1024:
                    raise HTTPException(
                        status_code=400,
                        detail=f"File {file.filename} is too large. Maximum size is 10MB."
                    )
                
                # Store file data
                import base64
                file_upload = FileUpload(
                    file_name=file.filename,
                    file_type=file.content_type,
                    file_size=len(content),
                    file_data=base64.b64encode(content).decode('utf-8')
                )
                file_uploads.append(file_upload)
        
        # Attach files to corresponding answers
        for answer in answers:
            file_index = answer.get("file_index")
            if file_index is not None and file_index < len(file_uploads):
                answer["file_upload"] = file_uploads[file_index].model_dump()
        
        # Create submission
        submission = QuizAnswerSubmission(
            quiz_id=quiz_id,
            user_id=user_id,
            answers=answers
        )
        
        # Retrieve quiz data
        if quiz_id not in quiz_storage:
            raise HTTPException(status_code=404, detail="Quiz not found")
        
        quiz_info = quiz_storage[quiz_id]
        quiz_data = quiz_info["quiz_data"]
        
        # Check if user owns this quiz (current_user is the Clerk ID string)
        if quiz_info["user_id"] != current_user:
            raise HTTPException(
                status_code=403,
                detail="Cannot submit answers to another user's quiz"
            )
        
        # Evaluate answers
        service = QuizGenerationService()
        result = await service.evaluate_quiz_answers(submission, quiz_data)
        
        # Check and award badges after quiz completion
        try:
            # Get internal user ID from Clerk ID
            from app.services.user_service import UserService
            user_service = UserService()
            internal_user = await user_service.get_user_by_clerk_id(user_id)
            
            if internal_user:
                internal_user_id = internal_user["id"]
                badge_service = BadgeService()
                newly_awarded = await badge_service.check_and_award_badges(internal_user_id)
                if newly_awarded:
                    print(f"Awarded {len(newly_awarded)} new badges to user {internal_user_id}")
                else:
                    print(f"No new badges awarded to user {internal_user_id}")
            else:
                print(f"Warning: Could not find internal user ID for Clerk ID {user_id}")
        except Exception as badge_error:
            print(f"Warning: Failed to check/award badges: {badge_error}")
            # Don't fail the quiz submission if badge update fails
        
        return result
        
    except HTTPException:
        raise
    except Exception as e:
        print(f"Error submitting quiz with files: {e}")
        raise HTTPException(
            status_code=500,
            detail=f"Failed to evaluate quiz: {str(e)}"
        )


@router.get("/debug/storage")
async def debug_quiz_storage(
    current_user: str = Depends(get_current_user)
):
    """
    Debug endpoint to check quiz storage status.
    
    Returns information about stored quizzes for debugging purposes.
    """
    return {
        "total_quizzes": len(quiz_storage),
        "quiz_ids": list(quiz_storage.keys()),
        "quiz_details": [
            {
                "quiz_id": qid,
                "user_id": info["user_id"],
                "quiz_title": info["quiz_data"].quiz_title,
                "created_at": str(info["created_at"])
            }
            for qid, info in quiz_storage.items()
        ]
    }


@router.get("/history/{user_id}")
async def get_quiz_history(
    user_id: str,
    current_user: str = Depends(get_current_user)
):
    """
    Get user's quiz generation history.
    
    Args:
        user_id: User's internal ID
        current_user: Authenticated user from JWT token
        
    Returns:
        List of generated quizzes for the user
        
    Raises:
        HTTPException: If unauthorized
    """
    # Ensure user_id matches authenticated user
    if user_id != current_user:
        raise HTTPException(
            status_code=403,
            detail="Cannot access another user's quiz history"
        )
    
    # Filter quizzes for this user
    user_quizzes = []
    for quiz_id, quiz_info in quiz_storage.items():
        if quiz_info["user_id"] == user_id:
            user_quizzes.append({
                "quiz_id": quiz_id,
                "quiz_title": quiz_info["quiz_data"].quiz_title,
                "total_questions": quiz_info["quiz_data"].total_questions,
                "total_marks": quiz_info["quiz_data"].total_marks,
                "topics_covered": quiz_info["quiz_data"].topics_covered,
                "created_at": quiz_info["created_at"]
            })
    
    # Sort by created_at descending
    user_quizzes.sort(key=lambda x: x["created_at"], reverse=True)
    
    return user_quizzes


@router.delete("/quiz/{quiz_id}")
async def delete_quiz(
    quiz_id: str,
    current_user: str = Depends(get_current_user)
):
    """
    Delete a generated quiz.
    
    Args:
        quiz_id: The quiz ID
        current_user: Authenticated user from JWT token
        
    Returns:
        Success message
        
    Raises:
        HTTPException: If quiz not found or unauthorized
    """
    if quiz_id not in quiz_storage:
        raise HTTPException(status_code=404, detail="Quiz not found")
    
    quiz_info = quiz_storage[quiz_id]
    
    # Check if user owns this quiz
    if quiz_info["user_id"] != current_user:
        raise HTTPException(
            status_code=403,
            detail="Cannot delete another user's quiz"
        )
    
    del quiz_storage[quiz_id]
    
    return {"message": "Quiz deleted successfully", "quiz_id": quiz_id}
