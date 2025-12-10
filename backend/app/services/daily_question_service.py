"""
Daily Question Generation Service using LangChain 1.0 Agents.

This service generates personalized daily math integration questions for Malaysian 
secondary school students using LangChain agents. It considers user's learning 
history, weak/strong areas, and personalization recommendations.
"""

from typing import Dict, List, Optional
from pydantic import BaseModel, Field
from langchain.agents import create_agent
from langchain.tools import tool
from langchain_google_genai import ChatGoogleGenerativeAI
from langchain.messages import HumanMessage
from app.core.config import settings
from app.core.database import get_supabase_client
from app.schemas.ai_personalization import (
    QuizGenerationContext,
    AIPersonalizationCreate,
    AIPersonalizationUpdate,
    DifficultyLevel
)
from app.services.ai_personalization_service import AIPersonalizationService
import json


# Pydantic model for structured question output
class DailyQuestionOutput(BaseModel):
    """Structured output for generated daily questions."""
    question_text: str = Field(..., description="The problem statement with LaTeX math notation")
    correct_answer: str = Field(..., description="The correct answer")
    solution_steps: List[str] = Field(default_factory=list, description="Step-by-step solution")
    topic: str = Field(..., description="Malaysian integration topic")
    difficulty: str = Field(..., description="easy/medium/hard")
    explanation: str = Field(..., description="Why this question helps the user")
    latex_expressions: List[str] = Field(default_factory=list, description="LaTeX expressions used")
    common_mistakes: List[str] = Field(default_factory=list, description="Common student errors")


# Malaysian Secondary School Math Integration Topics
MATH_INTEGRATION_TOPICS = [
    "Basic Integration (Power Rule)",
    "Integration by Substitution",
    "Integration by Parts",
    "Trigonometric Integration",
    "Definite Integrals",
    "Area Under Curves",
    "Volume of Revolution",
    "Integration of Rational Functions",
    "Partial Fractions",
    "Numerical Integration Methods",
]


class DailyQuestionService:
    """Service for generating personalized daily math integration questions."""
    
    def __init__(self):
        """Initialize the daily question service."""
        self.supabase = get_supabase_client()
        self.model = None
        self.agent = None
        self.ai_personalization_service = AIPersonalizationService()
        self.marking_model = None
        
    def _initialize_model(self):
        """Initialize the Google Gemini chat model."""
        if not self.model:
            # Initialize Google Gemini model
            try:
                self.model = ChatGoogleGenerativeAI(
                    model=settings.GEMINI_MODEL_NAME,
                    temperature=0.7,
                    google_api_key=settings.GOOGLE_API_KEY,
                )
            except Exception as e:
                print(f"Error initializing Gemini model: {e}")
                raise
    
    @staticmethod
    @tool
    def get_user_personalization(user_id: str) -> str:
        """
        Retrieve user's personalization data including weak areas, strong areas, 
        and recommendations.
        
        Args:
            user_id: The user's internal ID
            
        Returns:
            JSON string with personalization data
        """
        supabase = get_supabase_client()
        
        # Get AI personalization
        response = supabase.table("ai_personalization").select("*").eq("user_id", user_id).execute()
        personalization = response.data[0] if response.data else None
        
        if personalization:
            return json.dumps({
                "weak_areas": personalization.get("weak_areas", []),
                "strong_areas": personalization.get("strong_areas", []),
                "recommended_difficulty": personalization.get("recommended_difficulty", "medium"),
                "specific_recommendations": personalization.get("specific_recommendations"),
                "summary": personalization.get("summary")
            })
        else:
            return json.dumps({
                "weak_areas": [],
                "strong_areas": [],
                "recommended_difficulty": "medium",
                "specific_recommendations": "No previous learning data available.",
                "summary": "New user - no personalization data yet."
            })
    
    @staticmethod
    @tool
    def get_user_preferences(user_id: str) -> str:
        """
        Retrieve user's preferences for quiz difficulty and question count.
        
        Args:
            user_id: The user's internal ID
            
        Returns:
            JSON string with user preferences
        """
        supabase = get_supabase_client()
        
        # Get user preferences
        response = supabase.table("user_preferences").select("*").eq("user_id", user_id).execute()
        prefs = response.data[0] if response.data else None
        
        if prefs:
            return json.dumps({
                "preferred_difficulty": prefs.get("preferred_difficulty", "medium"),
                "preferred_questions_count": prefs.get("preferred_questions_count", 10),
                "daily_reminder_enabled": prefs.get("daily_reminder_enabled", True)
            })
        else:
            return json.dumps({
                "preferred_difficulty": "medium",
                "preferred_questions_count": 10,
                "daily_reminder_enabled": True
            })
    
    @staticmethod
    @tool
    def get_recent_quiz_performance(user_id: str) -> str:
        """
        Get user's recent quiz performance to understand current skill level.
        
        Args:
            user_id: The user's internal ID
            
        Returns:
            JSON string with recent performance data
        """
        supabase = get_supabase_client()
        
        # Get last 5 quiz results
        response = supabase.table("quiz_results") \
            .select("*") \
            .eq("user_id", user_id) \
            .order("completed_at", desc=True) \
            .limit(5) \
            .execute()
        
        if response.data:
            recent_quizzes = []
            for quiz in response.data:
                recent_quizzes.append({
                    "difficulty": quiz.get("difficulty"),
                    "accuracy": quiz.get("accuracy"),
                    "score": quiz.get("score"),
                    "total_questions": quiz.get("total_questions"),
                    "correct_answers": quiz.get("correct_answers"),
                    "quiz_type": quiz.get("quiz_type")
                })
            
            return json.dumps({
                "recent_quizzes": recent_quizzes,
                "average_accuracy": sum(q["accuracy"] for q in recent_quizzes) / len(recent_quizzes)
            })
        else:
            return json.dumps({
                "recent_quizzes": [],
                "average_accuracy": 0,
                "note": "No previous quiz history"
            })
    
    def _create_agent(self):
        """Create LangChain agent with tools for question generation."""
        self._initialize_model()
        
        # Define tools for the agent to use
        tools = [
            self.get_user_personalization,
            self.get_user_preferences,
            self.get_recent_quiz_performance
        ]
        
        # System prompt for the agent
        system_prompt = """You are an expert math educator specializing in integration for Malaysian secondary school students (Form 4-5, ages 16-17).

Your task is to generate a personalized daily math integration question that:
1. Matches the user's current skill level and personalization data
2. Focuses on their weak areas to help them improve
3. Is appropriate for Malaysian secondary school curriculum (KSSM/SPM)
4. Uses clear mathematical notation and proper formatting
5. Includes step-by-step solution guidance

IMPORTANT GUIDELINES:
- Topics should ONLY be from the Malaysian secondary school integration syllabus
- Questions should be at the appropriate difficulty level (easy, medium, or hard)
- Focus on weak areas identified in personalization data to maximize learning
- Use LaTeX notation for mathematical expressions (e.g., \\int, \\frac, etc.)
- Provide comprehensive solution steps with explanations
- Include common mistakes students make to help them avoid errors

When you have gathered the user's data using the tools, generate ONE high-quality question with:
1. Question text with clear problem statement
2. Correct answer
3. Step-by-step solution
4. Topic category from the Malaysian syllabus
5. Difficulty level
6. Explanation of why this question helps the user

Use the tools to gather user data, then generate the question."""

        # Create the agent
        self.agent = create_agent(
            model=self.model,
            tools=tools,
            system_prompt=system_prompt
        )
    
    async def generate_daily_question(self, user_id: str) -> Dict:
        """
        Generate a personalized daily question for a user using structured output.
        
        Args:
            user_id: The user's internal ID
            
        Returns:
            Dict containing the generated question with metadata
        """
        # Initialize model with structured output
        self._initialize_model()
        
        # Get user context data by invoking the tools
        personalization_data = self.get_user_personalization.invoke({"user_id": user_id})
        preferences_data = self.get_user_preferences.invoke({"user_id": user_id})
        performance_data = self.get_recent_quiz_performance.invoke({"user_id": user_id})
        
        # Parse the JSON strings
        personalization = json.loads(personalization_data)
        preferences = json.loads(preferences_data)
        performance = json.loads(performance_data)
        
        # Create prompt with context
        prompt = f"""Generate a personalized daily math integration question for a Malaysian secondary school student (Form 4-5, SPM level).

User Context:
- Weak areas: {', '.join(personalization.get('weak_areas', [])) or 'None identified yet'}
- Strong areas: {', '.join(personalization.get('strong_areas', [])) or 'None identified yet'}
- Recommended difficulty: {personalization.get('recommended_difficulty', 'medium')}
- Preferred difficulty: {preferences.get('preferred_difficulty', 'medium')}
- Recent performance: {performance.get('average_accuracy', 0):.1f}% average accuracy

Guidelines:
1. Focus on weak areas if identified, otherwise choose from: {', '.join(MATH_INTEGRATION_TOPICS[:5])}
2. Match the recommended difficulty level
3. Use proper LaTeX notation (e.g., \\int, \\frac, etc.)
4. Provide clear step-by-step solutions
5. Include common mistakes students make
6. Question should be appropriate for Malaysian SPM curriculum

Generate ONE comprehensive integration question."""
        
        try:
            # Use structured output for reliable JSON generation
            model_with_structure = self.model.with_structured_output(DailyQuestionOutput)
            result = model_with_structure.invoke(prompt)
            
            # Convert Pydantic model to dict
            return result.model_dump()
            
        except Exception as e:
            print(f"Error generating daily question: {e}")
            # Fallback question
            return {
                "question_text": "Evaluate $$\\int 2x \\, dx$$",
                "correct_answer": "x^2 + C",
                "solution_steps": [
                    "Apply the power rule: \\int x^n dx = (x^(n+1))/(n+1) + C",
                    "For 2x, we have 2 * (x^2)/2 = x^2",
                    "Don't forget the constant of integration C",
                    "Final answer: x^2 + C"
                ],
                "topic": "Basic Integration (Power Rule)",
                "difficulty": "easy",
                "explanation": "This is a fundamental integration problem to build your foundation.",
                "latex_expressions": ["\\int 2x \\, dx", "x^2 + C"],
                "common_mistakes": [
                    "Forgetting the constant of integration C",
                    "Incorrectly applying the power rule"
                ]
            }
    
    async def get_daily_question_for_user(self, user_id: str) -> Dict:
        """
        Get or generate today's daily question for a user.
        
        This checks if the user has already received a daily question today,
        and generates a new one if not.
        
        Args:
            user_id: The user's internal ID
            
        Returns:
            Dict containing the daily question
        """
        # Check if user has already done today's daily quiz
        from datetime import date
        today = date.today()
        
        # Check user's last daily quiz date
        user_response = self.supabase.table("users").select("last_daily_quiz_date").eq("id", user_id).execute()
        
        if user_response.data and user_response.data[0].get("last_daily_quiz_date") == str(today):
            return {
                "message": "You've already completed today's daily question!",
                "completed": True
            }
        
        # Generate new question
        question = await self.generate_daily_question(user_id)
        
        return {
            "question": question,
            "completed": False,
            "date": str(today)
        }
    
    async def validate_and_score_answer(
        self,
        user_id: str,
        question_data: Dict,
        user_answer: str
    ) -> Dict:
        """
        Validate user's answer using AI and provide feedback.
        Also updates user's personalization based on performance.
        
        Args:
            user_id: The user's internal ID
            question_data: The original question data
            user_answer: The user's submitted answer
            
        Returns:
            Dict with scoring and feedback
        """
        # Initialize marking model if not already done
        if not self.marking_model:
            self.marking_model = ChatGoogleGenerativeAI(
                model=settings.GEMINI_MODEL_NAME,
                temperature=0.3,  # Lower temperature for consistent marking
                google_api_key=settings.GOOGLE_API_KEY,
            )
        
        # Use AI to mark the answer
        correct_answer = question_data.get("correct_answer", "")
        topic = question_data.get("topic", "")
        
        marking_prompt = f"""You are a strict math teacher marking integration questions for Malaysian secondary school students.

Question: {question_data.get('question_text', '')}
Correct Answer: {correct_answer}
Student's Answer: {user_answer}
Topic: {topic}

Evaluate if the student's answer is correct. Be flexible with formatting but strict with mathematical accuracy.
Consider equivalent forms (e.g., "2x + C" is same as "C + 2x").

Respond in JSON format:
{{
    "is_correct": true/false,
    "feedback": "Brief explanation of why correct or what went wrong",
    "concept_understood": true/false (whether student grasps the core concept even if answer has minor errors)
}}"""
        
        try:
            response = self.marking_model.invoke(marking_prompt)
            
            # Parse AI response
            import re
            content = response.content if hasattr(response, 'content') else str(response)
            json_match = re.search(r'\{[\s\S]*\}', content)
            
            if json_match:
                marking_result = json.loads(json_match.group())
                is_correct = marking_result.get("is_correct", False)
                ai_feedback = marking_result.get("feedback", "")
                concept_understood = marking_result.get("concept_understood", is_correct)
            else:
                # Fallback to simple comparison
                is_correct = user_answer.strip().lower() == correct_answer.strip().lower()
                ai_feedback = "Unable to provide detailed feedback."
                concept_understood = is_correct
                
        except Exception as e:
            print(f"Error in AI marking: {e}")
            # Fallback to simple comparison
            is_correct = user_answer.strip().lower() == correct_answer.strip().lower()
            ai_feedback = "Marked using simple comparison."
            concept_understood = is_correct
        
        # Update personalization based on performance
        await self._update_personalization_after_question(
            user_id,
            topic,
            is_correct,
            concept_understood,
            question_data.get("difficulty", "medium")
        )
        
        return {
            "is_correct": is_correct,
            "correct_answer": correct_answer,
            "user_answer": user_answer,
            "solution_steps": question_data.get("solution_steps", []),
            "explanation": question_data.get("explanation", ""),
            "ai_feedback": ai_feedback
        }
    
    async def _update_personalization_after_question(
        self,
        user_id: str,
        topic: str,
        is_correct: bool,
        concept_understood: bool,
        difficulty: str
    ):
        """
        Update user's personalization data based on their performance.
        
        Args:
            user_id: The user's internal ID
            topic: The topic of the question
            is_correct: Whether the answer was correct
            concept_understood: Whether the concept was understood
            difficulty: The difficulty level of the question
        """
        try:
            # Get current personalization
            current = await self.ai_personalization_service.get_personalization(user_id)
            
            if not current:
                # Create initial personalization
                weak_areas = [topic] if not is_correct else []
                strong_areas = [topic] if is_correct else []
                
                personalization_data = AIPersonalizationCreate(
                    summary=f"Started learning journey. {'Struggling' if not is_correct else 'Good understanding'} with {topic}.",
                    weak_areas=weak_areas,
                    strong_areas=strong_areas,
                    recommended_difficulty=DifficultyLevel.EASY if not is_correct else DifficultyLevel.MEDIUM,
                    specific_recommendations=f"{'Focus on practicing' if not is_correct else 'Continue mastering'} {topic} concepts."
                )
                await self.ai_personalization_service.create_personalization(user_id, personalization_data)
            else:
                # Update existing personalization
                weak_areas = current.get("weak_areas", [])
                strong_areas = current.get("strong_areas", [])
                
                # Update weak/strong areas
                if not is_correct or not concept_understood:
                    # Add to weak areas if not already there
                    if topic not in weak_areas:
                        weak_areas.append(topic)
                    # Remove from strong areas if present
                    if topic in strong_areas:
                        strong_areas.remove(topic)
                else:
                    # Add to strong areas if not already there
                    if topic not in strong_areas:
                        strong_areas.append(topic)
                    # Remove from weak areas if present
                    if topic in weak_areas:
                        weak_areas.remove(topic)
                
                # Adjust recommended difficulty
                current_difficulty = current.get("recommended_difficulty", "medium")
                if is_correct and difficulty == "easy":
                    new_difficulty = DifficultyLevel.MEDIUM
                elif is_correct and difficulty == "medium":
                    new_difficulty = DifficultyLevel.HARD
                elif not is_correct and difficulty == "hard":
                    new_difficulty = DifficultyLevel.MEDIUM
                elif not is_correct and difficulty == "medium":
                    new_difficulty = DifficultyLevel.EASY
                else:
                    new_difficulty = DifficultyLevel(current_difficulty)
                
                # Generate AI summary of progress
                summary = self._generate_progress_summary(weak_areas, strong_areas, is_correct, topic)
                
                update_data = AIPersonalizationUpdate(
                    summary=summary,
                    weak_areas=weak_areas,
                    strong_areas=strong_areas,
                    recommended_difficulty=new_difficulty,
                    specific_recommendations=self._generate_recommendations(weak_areas, strong_areas)
                )
                
                await self.ai_personalization_service.update_personalization(user_id, update_data)
                
        except Exception as e:
            print(f"Error updating personalization: {e}")
            # Don't fail the whole request if personalization update fails
    
    def _generate_progress_summary(self, weak_areas: List[str], strong_areas: List[str], is_correct: bool, topic: str) -> str:
        """Generate a progress summary based on performance."""
        if is_correct:
            return f"Showing improvement! Successfully answered {topic} question. Strong areas: {', '.join(strong_areas[:3]) if strong_areas else 'None yet'}. {'Keep practicing: ' + ', '.join(weak_areas[:3]) if weak_areas else 'Great progress across all topics!'}"
        else:
            return f"Needs practice in {topic}. Weak areas: {', '.join(weak_areas[:3]) if weak_areas else topic}. Strong areas: {', '.join(strong_areas[:3]) if strong_areas else 'Building foundation'}. Keep practicing!"
    
    def _generate_recommendations(self, weak_areas: List[str], strong_areas: List[str]) -> str:
        """Generate specific recommendations based on areas."""
        if weak_areas:
            return f"Focus on: {', '.join(weak_areas[:3])}. Review fundamental concepts and practice more problems in these areas."
        elif strong_areas:
            return f"Excellent work on {', '.join(strong_areas[:3])}! Challenge yourself with harder problems and explore advanced applications."
        else:
            return "Continue practicing daily to build your integration skills systematically."
