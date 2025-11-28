"""
Quiz service - Business logic for quiz operations
"""

from typing import List, Optional
from datetime import datetime
from app.schemas.quiz import Quiz, QuizCreate, QuizSubmission, QuizResult


class QuizService:
    """Service class for quiz-related business logic"""
    
    def __init__(self):
        # In-memory storage for demo purposes
        self.quizzes: List[dict] = []
        self.next_id = 1
    
    async def get_all_quizzes(self) -> List[Quiz]:
        """Get all quizzes"""
        return [Quiz(**quiz) for quiz in self.quizzes]
    
    async def get_quiz_by_id(self, quiz_id: int) -> Optional[Quiz]:
        """Get a specific quiz by ID"""
        quiz = next((q for q in self.quizzes if q["id"] == quiz_id), None)
        return Quiz(**quiz) if quiz else None
    
    async def get_quizzes_by_lesson(self, lesson_id: int) -> List[Quiz]:
        """Get all quizzes for a specific lesson"""
        lesson_quizzes = [q for q in self.quizzes if q["lesson_id"] == lesson_id]
        return [Quiz(**quiz) for quiz in lesson_quizzes]
    
    async def create_quiz(self, quiz: QuizCreate) -> Quiz:
        """Create a new quiz"""
        quiz_dict = quiz.model_dump()
        
        # Add IDs to questions
        questions = []
        for idx, question in enumerate(quiz_dict["questions"], 1):
            question["id"] = idx
            questions.append(question)
        
        quiz_dict["id"] = self.next_id
        quiz_dict["questions"] = questions
        quiz_dict["created_at"] = datetime.now().isoformat()
        
        self.quizzes.append(quiz_dict)
        self.next_id += 1
        
        return Quiz(**quiz_dict)
    
    async def grade_quiz(self, quiz_id: int, submission: QuizSubmission) -> Optional[QuizResult]:
        """Grade a quiz submission"""
        quiz = next((q for q in self.quizzes if q["id"] == quiz_id), None)
        if not quiz:
            return None
        
        total_questions = len(quiz["questions"])
        correct_answers = 0
        feedback = []
        
        # Create a map of answers for quick lookup
        answer_map = {ans.question_id: ans.selected_option_id for ans in submission.answers}
        
        for question in quiz["questions"]:
            question_id = question["id"]
            selected_option = answer_map.get(question_id)
            
            # Find the correct option
            correct_option = next(
                (opt for opt in question["options"] if opt.get("is_correct")),
                None
            )
            
            is_correct = False
            if correct_option and selected_option == correct_option["id"]:
                is_correct = True
                correct_answers += 1
            
            feedback.append({
                "question_id": question_id,
                "question_text": question["question_text"],
                "selected_option": selected_option,
                "correct_option": correct_option["id"] if correct_option else None,
                "is_correct": is_correct,
                "explanation": question.get("explanation")
            })
        
        score = int((correct_answers / total_questions) * 100) if total_questions > 0 else 0
        passed = score >= quiz["passing_score"]
        
        return QuizResult(
            quiz_id=quiz_id,
            user_id=submission.user_id,
            score=score,
            passed=passed,
            total_questions=total_questions,
            correct_answers=correct_answers,
            feedback=feedback
        )
