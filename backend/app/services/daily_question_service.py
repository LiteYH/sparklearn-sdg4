"""
Daily Question Generation Service using LangChain 1.0 Agents.

This service generates personalized daily math integration questions for Malaysian 
secondary school students using LangChain agents. It considers user's learning 
history, weak/strong areas, and personalization recommendations.
"""

from typing import Dict, List, Optional
from pydantic import BaseModel, Field
from langchain.agents import create_agent
from langchain.agents.structured_output import ToolStrategy
from langchain.tools import tool
from langchain_google_genai import ChatGoogleGenerativeAI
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
import os
try:
    from sympy import sympify, simplify, SympifyError
except ImportError:
    print("Warning: sympy not installed. Math evaluation tool will not work.")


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
# Form 5 KSSM Additional Mathematics (Matematik Tambahan) - Chapter 3: Integration
# NOTE: Integration is taught ONLY in Additional Mathematics, NOT in core Mathematics
MATH_INTEGRATION_TOPICS = [
    # Integration as Inverse of Differentiation
    "Integration as Inverse of Differentiation - Understanding reverse process",
    
    # Indefinite Integrals (Kamiran Tak Tentu) - Simple Polynomials Only
    "Indefinite Integrals - Integration of Constants: ∫a dx",
    "Indefinite Integrals - Integration of Algebraic Functions: ∫ax^n dx (n ≠ -1)",
    "Indefinite Integrals - Integration of Linear Functions: ∫(ax+b)^n dx (n ≠ -1)",
    "Indefinite Integrals - Finding Constant c using boundary conditions",
    "Indefinite Integrals - Finding equation of curve from gradient",
    
    # Definite Integrals (Kamiran Tentu)
    "Definite Integrals - Evaluating ∫[a,b] f(x)dx",
    "Definite Integrals - Properties and calculations",
    
    # Applications (Simple polynomial cases only)
    "Integration Applications - Area under curve (x-axis)",
    "Integration Applications - Area under curve (y-axis)",
    "Integration Applications - Area bounded by curve and line",
    "Integration Applications - Volume of revolution about x-axis",
    "Integration Applications - Volume of revolution about y-axis",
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
                print(settings.GOOGLE_API_KEY)
                self.model = ChatGoogleGenerativeAI(
                    model=settings.GEMINI_MODEL_NAME,
                    temperature=0.7,
                    google_api_key=settings.GOOGLE_API_KEY,
                )
                print(f"API Key from settings: {settings.GOOGLE_API_KEY}")
                print(f"Working directory: {os.getcwd()}")
            except Exception as e:
                print(f"Error initializing Gemini model: {e}")
                raise
    
    @staticmethod
    @tool
    def evaluate_math_expression(expression: str) -> str:
        """
        Evaluate a mathematical expression or equation for accuracy.
        Use this tool to verify numerical answers, simplify expressions,
        or perform calculations when generating or validating integration questions.
        
        Args:
            expression: Mathematical expression to evaluate (e.g., "2+2", "integrate(3*x**2 + 2*x, (x, 0, 1))")
            
        Returns:
            JSON string with evaluation result and simplified form
        """
        try:
            # Try to parse and evaluate the expression
            result = sympify(expression)
            simplified = simplify(result)
            
            return json.dumps({
                "success": True,
                "result": str(result),
                "simplified": str(simplified),
                "numerical_value": float(simplified) if simplified.is_number else None
            })
        except (SympifyError, Exception) as e:
            return json.dumps({
                "success": False,
                "error": str(e),
                "message": "Unable to evaluate expression. Please check the syntax."
            })
    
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
    
    async def generate_daily_question(self, user_id: str) -> Dict:
        """
        Generate a personalized daily question for a user using LangChain v1.0 agent
        with structured output via response_format.
        
        Args:
            user_id: The user's internal ID (UUID format)
            
        Returns:
            Dict containing the generated question with metadata
        """
        # Initialize model
        self._initialize_model()
        
        # Validate user_id is a valid UUID
        import uuid
        try:
            uuid.UUID(user_id)
        except (ValueError, AttributeError) as e:
            raise ValueError(f"Invalid user_id format. Must be a valid UUID. Got: {user_id}")
        
        # Get user context data by invoking the tools directly
        try:
            personalization_data = self.get_user_personalization.invoke({"user_id": user_id})
            preferences_data = self.get_user_preferences.invoke({"user_id": user_id})
            performance_data = self.get_recent_quiz_performance.invoke({"user_id": user_id})
        except Exception as e:
            print(f"Error fetching user context: {e}")
            raise Exception(f"Failed to fetch user context: {str(e)}")
        
        # Parse the JSON strings
        try:
            personalization = json.loads(personalization_data)
            preferences = json.loads(preferences_data)
            performance = json.loads(performance_data)
        except json.JSONDecodeError as e:
            print(f"Error parsing user context JSON: {e}")
            raise Exception(f"Failed to parse user context: {str(e)}")
        
        # Create prompt with context
        user_prompt = f"""Generate a personalized daily INTEGRATION question for a Malaysian Form 5 student (Additional Mathematics - Matematik Tambahan).

IMPORTANT: The user_id for this session is: {user_id}
DO NOT generate or use any other user_id. If you need to call any tools that require user_id, you MUST use exactly: {user_id}

CRITICAL - MALAYSIAN SYLLABUS COMPLIANCE:
Integration is EXCLUSIVELY taught in Additional Mathematics (Matematik Tambahan), NOT in core Mathematics.
This is Form 5 KSSM syllabus, Chapter 3: Integration (Kamiran).

TOPIC RESTRICTION - The question MUST follow this EXACT syllabus (SIMPLE POLYNOMIALS ONLY):

1. Integration as Inverse of Differentiation
2. Indefinite Integrals (Kamiran Tak Tentu):
   - Integration of constants: ∫a dx = ax + c
   - Algebraic functions: ∫ax^n dx (n ≠ -1)
   - Linear functions: ∫(ax+b)^n dx (n ≠ -1)
   - Finding constant c from boundary conditions
   - Finding curve equation from gradient
3. Definite Integrals (Kamiran Tentu):
   - Evaluating ∫[a,b] f(x)dx
   - Properties of definite integrals
4. Applications:
   - Area under curve (x-axis, y-axis)
   - Area bounded by curves
   - Volume of revolution (x-axis, y-axis)

NOT ALLOWED (NOT in SPM syllabus):
- NO trigonometric functions (sin, cos, tan)
- NO exponentials (e^x, ln x)
- NO advanced techniques (by parts, partial fractions)
- ONLY simple polynomials

User Context (already fetched for you):
- Weak areas: {', '.join(personalization.get('weak_areas', [])) or 'None identified yet'}
- Strong areas: {', '.join(personalization.get('strong_areas', [])) or 'None identified yet'}
- Recommended difficulty: {personalization.get('recommended_difficulty', 'medium')}
- Preferred difficulty: {preferences.get('preferred_difficulty', 'medium')}
- Recent performance: {performance.get('average_accuracy', 0):.1f}% average accuracy

Guidelines:
1. Focus on INTEGRATION weak areas if identified, otherwise choose from syllabus topics above
2. Match the recommended difficulty level
3. Use proper LaTeX notation (e.g., \\int, \\frac, etc.)
4. Provide clear step-by-step solutions
5. Include common mistakes students make
6. Question MUST be Integration-related (Form 5 KSSM Additional Maths)
7. Use the evaluate_math_expression tool to verify your answer is correct
8. DO NOT call get_user_personalization, get_user_preferences, or get_recent_quiz_performance - the data is already provided above

Generate ONE comprehensive INTEGRATION question with accurate answer (simple polynomials only)."""
        
        try:
            # Create agent with structured output using response_format
            agent = create_agent(
                model=self.model,
                tools=[
                    # self.get_user_personalization,
                    # self.get_user_preferences,
                    # self.get_recent_quiz_performance,
                    self.evaluate_math_expression
                ],
                system_prompt="""You are an expert Integration educator specializing in Malaysian Form 5 Additional Mathematics (Matematik Tambahan) - KSSM syllabus.

Your task is to generate a personalized daily INTEGRATION question that:
1. Matches the user's current skill level and personalization data
2. Focuses on their weak areas in INTEGRATION to help them improve
3. STRICTLY follows the Malaysian Form 5 KSSM Additional Mathematics syllabus
4. Uses clear mathematical notation and proper formatting
5. Includes step-by-step solution guidance

CRITICAL - SYLLABUS COMPLIANCE:
- Integration is taught ONLY in Additional Mathematics (Matematik Tambahan), Chapter 3
- ONLY simple polynomial functions are covered at SPM level
- NO trigonometric integration (sin, cos, tan) - NOT in SPM syllabus
- NO exponential functions (e^x, ln x) - NOT in standard KSSM  
- NO advanced techniques (integration by parts, partial fractions) - Pre-U only

Allowed Integration Topics (KSSM Form 5 - Simple Polynomials Only):
1. Integration as inverse of differentiation
2. Indefinite integrals: ∫ax^n dx where n ≠ -1
3. Indefinite integrals: ∫(ax+b)^n dx where n ≠ -1
4. Finding constant of integration from boundary conditions
5. Finding equation of curve from gradient function
6. Definite integrals: ∫[a to b] f(x)dx
7. Properties of definite integrals
8. Applications: Area under curve (x-axis and y-axis)
9. Applications: Area bounded by curve and line
10. Applications: Volume of revolution about axes

IMPORTANT GUIDELINES:
- Questions should be at the appropriate difficulty level (easy, medium, or hard)
- Use LaTeX notation for mathematical expressions (e.g., \\int, \\frac, etc.)
- Provide comprehensive solution steps with explanations
- Include common mistakes students make to help them avoid errors
- ALWAYS use the evaluate_math_expression tool to verify your numerical answers are correct

CRITICAL - Tool Usage Rules:
- The user context data (personalization, preferences, performance) is already provided in the user prompt
- DO NOT call get_user_personalization, get_user_preferences, or get_recent_quiz_performance tools
- If you absolutely must call these tools, use ONLY the exact user_id provided in the user prompt
- NEVER generate fake or example user IDs like "user_123" or "test_user"
- Only use the evaluate_math_expression tool for mathematical verification

When generating a question:
1. Use the user context already provided in the prompt
2. Use the evaluate_math_expression tool to verify your answer
3. Generate ONE high-quality question with all required fields
4. Ensure the question uses ONLY simple polynomial functions (no trig, no exponentials)""",
                response_format=ToolStrategy(DailyQuestionOutput)
            )
            
            # Invoke agent with user prompt
            result = agent.invoke({
                "messages": [{"role": "user", "content": user_prompt}]
            })
            
            # Extract structured response
            if "structured_response" in result:
                question_output = result["structured_response"]
                # Convert Pydantic model to dict if needed
                if isinstance(question_output, DailyQuestionOutput):
                    return question_output.model_dump()
                return question_output
            else:
                raise Exception("No structured response received from agent")
            
        except Exception as e:
            print(f"Error generating daily question with agent: {e}")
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
            user_id: The user's internal ID (UUID format)
            
        Returns:
            Dict containing the daily question or completion status
        """
        # Check if user has already done today's daily quiz
        from datetime import date
        today = date.today()
        today_str = str(today)
        
        print(f"Checking daily question for user {user_id} on {today_str}")
        
        # Check user's last daily quiz date from database
        try:
            user_response = self.supabase.table("users").select("last_daily_quiz_date").eq("id", user_id).execute()
            
            if not user_response.data:
                print(f"User {user_id} not found in database")
                raise Exception(f"User not found with id: {user_id}")
            
            last_quiz_date = user_response.data[0].get("last_daily_quiz_date")
            print(f"User's last daily quiz date: {last_quiz_date}, Today: {today_str}")
            
            # Check if user already completed today's question
            if last_quiz_date == today_str:
                print(f"User {user_id} already completed today's question")
                return {
                    "message": "You've already completed today's daily question!",
                    "completed": True,
                    "date": today_str
                }
            
            print(f"Generating new daily question for user {user_id}")
            
        except Exception as e:
            print(f"Error checking daily quiz status: {e}")
            raise
        
        # Generate new question
        question = await self.generate_daily_question(user_id)
        
        return {
            "question": question,
            "completed": False,
            "date": today_str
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

Integration constant C is interchangeable with c.

Ignore space and case differences.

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
