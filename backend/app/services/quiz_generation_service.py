"""
Quiz Generation Service using LangChain 1.0 Agents.

This service generates personalized multi-question quizzes for Malaysian 
secondary school students using LangChain agents. It considers user's learning 
history, weak/strong areas, and personalization recommendations.
"""

from typing import Dict, List, Optional
import json
import uuid
from datetime import datetime
import base64

from pydantic import BaseModel, Field
from langchain.agents import create_agent
from langchain.agents.structured_output import ToolStrategy
from langchain.tools import tool
from langchain_google_genai import ChatGoogleGenerativeAI

from app.core.config import settings
from app.core.database import get_supabase_client
from app.schemas.quiz_generation import (
    QuizOutput,
    QuestionOutput,
    QuizGenerationOutput,
    QuestionGenerationOutput,
    QuizGenerationRequest,
    QuizGenerationResponse,
    QuizAnswerSubmission,
    QuizResult,
    QuestionResult,
    QuestionType,
    DifficultyLevel,
    FileUpload,
    MultipleChoiceOption
)
from app.schemas.ai_personalization import AIPersonalizationUpdate
from app.services.ai_personalization_service import AIPersonalizationService
from app.services.user_service import UserService

try:
    from sympy import sympify, simplify, SympifyError
except ImportError:
    print("Warning: sympy not installed. Math evaluation tool will not work.")


# Malaysian Secondary School Math Topics - Integration Focus
# Based on Form 5 KSSM Additional Mathematics (Matematik Tambahan) Syllabus
# Chapter 3: Integration (Kamiran)
# NOTE: Integration is EXCLUSIVELY taught in Additional Mathematics, NOT in core Mathematics
MALAYSIAN_MATH_TOPICS = [
    # 1. Integration as the Inverse of Differentiation
    "Integration as Inverse of Differentiation - Understanding reverse process",
    "Integration - Relating f(x) to its primitive function",
    
    # 2. Indefinite Integrals (Kamiran Tak Tentu)
    "Indefinite Integrals - Integration of a Constant: ∫a dx = ax + c",
    "Indefinite Integrals - Integration of Algebraic Functions: ∫ax^n dx",
    "Indefinite Integrals - Integration of Linear Functions to a Power: ∫(ax+b)^n dx",
    "Indefinite Integrals - Finding Constant of Integration using boundary conditions",
    "Indefinite Integrals - Finding equation of curve given gradient function",
    
    # 3. Definite Integrals (Kamiran Tentu)
    "Definite Integrals - Evaluating ∫[a to b] f(x)dx = F(b) - F(a)",
    "Definite Integrals - Property: ∫[a to b] f(x)dx = -∫[b to a] f(x)dx",
    "Definite Integrals - Property: ∫[a to b] + ∫[b to c] = ∫[a to c]",
    "Definite Integrals - Property: ∫[a to b] kf(x)dx = k∫[a to b] f(x)dx",
    
    # 4. Applications of Integration
    "Integration Applications - Area under curve with respect to x-axis",
    "Integration Applications - Area under curve with respect to y-axis",
    "Integration Applications - Area bounded by curve and straight line",
    "Integration Applications - Area below x-axis (using modulus)",
    "Integration Applications - Volume of revolution about x-axis: V = π∫y²dx",
    "Integration Applications - Volume of revolution about y-axis: V = π∫x²dy",
    "Integration Applications - Volume of region bounded by curves",
    
    # Important Note: NO trigonometric, exponential, or advanced techniques
    # Simple polynomials only for SPM level
]


class QuizGenerationService:
    """Service for generating personalized multi-question quizzes."""
    
    def __init__(self):
        """Initialize the quiz generation service."""
        self.supabase = get_supabase_client()
        self.model = None
        self.agent = None
        self.ai_personalization_service = AIPersonalizationService()
        self.marking_model = None
        
    def _initialize_model(self):
        """Initialize the Google Gemini chat model."""
        if not self.model:
            try:
                self.model = ChatGoogleGenerativeAI(
                    model=settings.GEMINI_MODEL_NAME,
                    temperature=0.7,
                    google_api_key=settings.GOOGLE_API_KEY,
                )
                print(f"Initialized Gemini model: {settings.GEMINI_MODEL_NAME}")
            except Exception as e:
                print(f"Error initializing Gemini model: {e}")
                raise
    
    def _initialize_marking_model(self):
        """Initialize a separate model for marking/evaluation."""
        if not self.marking_model:
            try:
                self.marking_model = ChatGoogleGenerativeAI(
                    model=settings.GEMINI_MODEL_NAME,
                    temperature=0.3,  # Lower temperature for consistent marking
                    google_api_key=settings.GOOGLE_API_KEY,
                )
                print(f"Initialized marking model: {settings.GEMINI_MODEL_NAME}")
            except Exception as e:
                print(f"Error initializing marking model: {e}")
                raise
    
    @staticmethod
    @tool
    def evaluate_math_expression(expression: str) -> str:
        """
        Evaluate a mathematical expression or equation for accuracy.
        Use this tool to verify numerical answers, simplify expressions,
        or perform calculations when generating or validating quiz questions.
        
        Args:
            expression: Mathematical expression to evaluate
            
        Returns:
            JSON string with evaluation result and simplified form
        """
        try:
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
    
    def _get_marks_for_difficulty(self, difficulty: DifficultyLevel) -> int:
        """
        Determine marks allocated based on difficulty level.
        
        Args:
            difficulty: The difficulty level
            
        Returns:
            Number of marks
        """
        marks_map = {
            DifficultyLevel.EASY: 2,
            DifficultyLevel.MEDIUM: 4,
            DifficultyLevel.HARD: 6
        }
        return marks_map.get(difficulty, 4)
    
    def _validate_and_fix_duplicate_options(self, questions: List) -> List:
        """
        Validate multiple choice questions for duplicate options and fix them.
        
        Args:
            questions: List of QuestionGenerationOutput objects
            
        Returns:
            List of validated questions with unique options
        """
        import re
        
        for question in questions:
            # Only process multiple choice questions
            if question.question_type != QuestionType.MULTIPLE_CHOICE or not question.options:
                continue
            
            # Check for duplicates
            option_texts = [opt.option_text.strip() for opt in question.options]
            seen = {}
            duplicates = []
            
            for i, text in enumerate(option_texts):
                # Normalize for comparison (remove extra spaces, handle LaTeX variations)
                normalized = re.sub(r'\s+', ' ', text.strip())
                if normalized in seen:
                    duplicates.append(i)
                else:
                    seen[normalized] = i
            
            # Fix duplicates by generating alternative wrong answers
            if duplicates:
                print(f"WARNING: Found duplicate options in question {question.question_id}: indices {duplicates}")
                
                # Common integration mistake variations to use as replacements
                mistake_variations = [
                    lambda t: t.replace('+ c', '').strip() if '+ c' in t else t + ' + c',  # Missing/extra constant
                    lambda t: t.replace('$', '').replace('\\frac{', '').replace('}', '/').replace('{', '') if '\\frac' in t else t,  # Different notation
                    lambda t: re.sub(r'(\d+)', lambda m: str(int(m.group(1)) + 1), t, count=1),  # Increment first number
                    lambda t: re.sub(r'(\d+)', lambda m: str(max(1, int(m.group(1)) - 1)), t, count=1),  # Decrement first number
                    lambda t: t.replace('+', '-') if '+' in t and '-' not in t else t.replace('-', '+'),  # Sign error
                    lambda t: re.sub(r'x\^(\d+)', lambda m: f'x^{int(m.group(1)) + 1}', t) if 'x^' in t else t,  # Power increment
                    lambda t: re.sub(r'x\^(\d+)', lambda m: f'x^{max(1, int(m.group(1)) - 1)}', t) if 'x^' in t else t,  # Power decrement
                ]
                
                for dup_idx in duplicates:
                    original_text = question.options[dup_idx].option_text
                    
                    # Try each variation until we find a unique one
                    for variation_fn in mistake_variations:
                        try:
                            new_text = variation_fn(original_text)
                            normalized_new = re.sub(r'\s+', ' ', new_text.strip())
                            
                            # Check if this new text is unique
                            if normalized_new not in seen and new_text != original_text:
                                question.options[dup_idx].option_text = new_text
                                seen[normalized_new] = dup_idx
                                print(f"  Fixed option {question.options[dup_idx].option_id}: '{original_text}' -> '{new_text}'")
                                break
                        except Exception as e:
                            continue
                    else:
                        # If no variation worked, add a simple suffix
                        new_text = original_text.replace('$', '') + ' (incorrect)$' if original_text.endswith('$') else original_text + ' (incorrect)'
                        question.options[dup_idx].option_text = new_text
                        print(f"  Fallback fix for option {question.options[dup_idx].option_id}: added '(incorrect)' suffix")
        
        return questions
    
    async def generate_quiz(self, request: QuizGenerationRequest) -> QuizGenerationResponse:
        """
        Generate a personalized multi-question quiz using LangChain v1.0 agent
        with structured output.
        
        Args:
            request: Quiz generation request with user preferences
            
        Returns:
            QuizGenerationResponse with complete quiz data
        """
        # Initialize model
        self._initialize_model()
        
        # Validate user_id and resolve to internal UUID if needed
        user_id = request.user_id
        internal_user_id = user_id
        
        if user_id.startswith("user_"):
            # It's a Clerk ID, resolve to internal UUID
            user_service = UserService()
            user = await user_service.get_user_by_clerk_id(user_id)
            if not user:
                raise ValueError(f"User not found for Clerk ID: {user_id}")
            internal_user_id = user["id"]
        else:
            # Assume it's a UUID, validate format
            try:
                uuid.UUID(user_id)
            except (ValueError, AttributeError):
                raise ValueError(f"Invalid user_id format. Must be a valid UUID or Clerk ID. Got: {user_id}")
        
        # Get user context data
        try:
            personalization_data = self.get_user_personalization.invoke({"user_id": internal_user_id})
            preferences_data = self.get_user_preferences.invoke({"user_id": internal_user_id})
            performance_data = self.get_recent_quiz_performance.invoke({"user_id": internal_user_id})
            print (performance_data)
        except Exception as e:
            print(f"Error fetching user context: {e}")
            raise Exception(f"Failed to fetch user context: {str(e)}")
        
        # Parse JSON strings
        try:
            personalization = json.loads(personalization_data)
            preferences = json.loads(preferences_data)
            performance = json.loads(performance_data)
            print(performance)
        except json.JSONDecodeError as e:
            print(f"Error parsing user context JSON: {e}")
            raise Exception(f"Failed to parse user context: {str(e)}")
        
        # Determine difficulty
        target_difficulty = request.difficulty_preference or personalization.get('recommended_difficulty', 'medium')
        
        # Get question types from user request (respect their selection)
        question_types_list = [qt.value for qt in request.question_types] if request.question_types else ['multiple_choice', 'open_ended']
        
        # Create prompt with context
        user_prompt = f"""Generate a personalized INTEGRATION quiz with {request.num_questions} questions for a Malaysian Form 5 student (Additional Mathematics - Matematik Tambahan).

IMPORTANT: The user_id for this session is: {user_id}
DO NOT generate or use any other user_id.

CRITICAL - MALAYSIAN SYLLABUS COMPLIANCE:
Integration is EXCLUSIVELY taught in Additional Mathematics (Matematik Tambahan), NOT in core Mathematics.
This is Form 5 KSSM syllabus, Chapter 3: Integration (Kamiran).

TOPIC RESTRICTIONS - ALL questions MUST follow this EXACT syllabus:

1. Integration as Inverse of Differentiation:
   - Understanding if dy/dx = f(x), then y = ∫f(x)dx
   - Relating f(x) to its primitive function

2. Indefinite Integrals (Kamiran Tak Tentu) - SIMPLE POLYNOMIALS ONLY:
   - Integration of constants: ∫a dx = ax + c
   - Integration of algebraic functions: ∫ax^n dx = ax^(n+1)/(n+1) + c (where n ≠ -1)
   - Integration of linear functions to a power: ∫(ax+b)^n dx = (ax+b)^(n+1)/(a(n+1)) + c (where n ≠ -1)
   - Finding constant of integration (c) using given boundary conditions
   - Finding equation of curve given gradient function dy/dx and a point

3. Definite Integrals (Kamiran Tentu):
   - Evaluating ∫[a to b] f(x)dx = [F(x)]_a^b = F(b) - F(a)
   - Properties: ∫[a to b] f(x)dx = -∫[b to a] f(x)dx
   - Properties: ∫[a to b] f(x)dx + ∫[b to c] f(x)dx = ∫[a to c] f(x)dx
   - Properties: ∫[a to b] kf(x)dx = k∫[a to b] f(x)dx

4. Applications of Integration:
   - Area under curve with respect to x-axis: Area = ∫[a to b] y dx
   - Area under curve with respect to y-axis: Area = ∫[a to b] x dy
   - Area of region bounded by curve and straight line
   - Handling areas below x-axis (using modulus)
   - Volume of revolution about x-axis: V = π∫[a to b] y² dx
   - Volume of revolution about y-axis: V = π∫[a to b] x² dy

NOT ALLOWED (NOT in SPM syllabus):
- NO trigonometric integration (sin, cos, tan) - NOT taught at SPM level
- NO exponential functions (e^x, ln x) - NOT in standard KSSM
- NO integration by parts - Reserved for Pre-University (STPM/A-Levels)
- NO partial fractions - Reserved for Pre-University
- ONLY simple polynomial functions

User Context (already fetched for you):
- Weak areas: {', '.join(personalization.get('weak_areas', [])) or 'None identified yet'}
- Strong areas: {', '.join(personalization.get('strong_areas', [])) or 'None identified yet'}
- Recommended difficulty: {personalization.get('recommended_difficulty', 'medium')}
- Preferred difficulty: {preferences.get('preferred_difficulty', 'medium')}
- Recent performance: {performance.get('average_accuracy', 0):.1f}% average accuracy

Quiz Requirements:
- Number of questions: {request.num_questions}
- Target difficulty: {target_difficulty}
- Question types to include: {', '.join(question_types_list)}
- ALL questions MUST be Integration-related (simple polynomials only)

CRITICAL Guidelines:
1. MUST ONLY generate question types specified: {', '.join(question_types_list)}
   - If only 'multiple_choice' is specified, generate ONLY multiple choice questions
   - If only 'open_ended' is specified, generate ONLY open-ended questions
   - If both are specified, distribute questions between them
   - DO NOT generate question types not in the list
2. Select questions from diverse INTEGRATION topics (following exact syllabus above)
3. Use proper LaTeX notation with $ delimiters (e.g., $\\int (3x^2 + 2x) dx$)
4. Ensure all text is readable - no raw escape sequences or malformed LaTeX
5. Provide clear step-by-step solutions for each question
6. Include common mistakes students make in explanations
7. Questions must match Malaysian Form 5 KSSM Additional Mathematics standard
8. Use evaluate_math_expression tool to verify numerical answers when needed
9. DO NOT call get_user_personalization, get_user_preferences, or get_recent_quiz_performance - data already provided

Marks allocation by difficulty (AI should determine):
- Easy questions: 2 marks each
- Medium questions: 4 marks each
- Hard questions: 6 marks each

Difficulty Distribution:
- Easy: 20-30% of questions
- Medium: 50-60% of questions
- Hard: 10-20% of questions

For multiple choice questions:
- Provide exactly 4 options (A, B, C, D)
- CRITICAL: All 4 options MUST be UNIQUE and DISTINCT from each other - NO duplicate answers allowed
- Double-check that option A, B, C, and D each have DIFFERENT mathematical expressions or values
- Make distractors plausible but incorrect (e.g., common calculation errors, sign mistakes, missing constants)
- Indicate the correct option ID (A, B, C, or D)
- Use LaTeX for mathematical expressions in options
- Before finalizing, verify no two options have the same answer

EXAMPLE - How to generate a multiple choice question with UNIQUE options:
Question: Evaluate the indefinite integral: $\\int (3x^2 + 2x) dx$
Correct Answer: $x^3 + x^2 + c$

Step 1: Calculate the correct answer
- $\\int 3x^2 dx = x^3$ (using power rule: divide coefficient by new power)
- $\\int 2x dx = x^2$ (using power rule)
- Add constant of integration: $x^3 + x^2 + c$

Step 2: Create 3 DIFFERENT wrong options based on common mistakes:
- Option A (Correct): $x^3 + x^2 + c$ 
- Option B (Forgot +c): $x^3 + x^2$ ← Missing constant of integration
- Option C (Wrong coefficient): $3x^3 + 2x^2 + c$ ← Forgot to divide by new power
- Option D (Sign error): $x^3 - x^2 + c$ ← Wrong sign on second term

Step 3: VERIFY all 4 options are different:
✓ A ≠ B (A has +c, B doesn't)
✓ A ≠ C (different coefficients)
✓ A ≠ D (different sign)
✓ B ≠ C ≠ D (all different)

NEVER generate options where two or more have the SAME mathematical expression!

For open-ended questions:
- These will allow file uploads (PDF, JPG, PNG) for students to show their working
- Provide comprehensive solution steps with clear explanations
- Include marking scheme points
- Show common mistakes to avoid

Generate a comprehensive, engaging quiz with diverse topics and question types that helps this student improve."""

        try:
            # Create agent with structured output using ToolStrategy
            agent = create_agent(
                model=self.model,
                tools=[
                    self.evaluate_math_expression
                ],
                system_prompt="""You are an expert INTEGRATION educator specializing in Malaysian secondary school Calculus (Form 5, SPM level).

Your task is to generate a personalized INTEGRATION quiz that:
1. Matches the user's current skill level and personalization data
2. Focuses on their weak areas in INTEGRATION to help them improve
3. Is appropriate for Malaysian Form 5 curriculum (KSSM/SPM Integration topics)
4. Uses clear mathematical notation and proper formatting

IMPORTANT GUIDELINES:
- Topics should ONLY be INTEGRATION from the Malaysian Form 5 mathematics syllabus
- Valid topics: Basic integration, definite integrals, trigonometric integration, exponential integration, integration by substitution, area under curves, integration applications (motion/kinematics)
- DO NOT include: Differentiation, Algebra, Geometry, Statistics, Probability, or any non-Integration topics
- Questions should have appropriate difficulty levels (easy, medium, hard)
- Use LaTeX notation for mathematical expressions (e.g., $\\int$, $\\frac{a}{b}$, $\\sqrt{x}$)
- ALWAYS use the evaluate_math_expression tool to verify numerical answers

Question Types (generate ONLY the types specified in user request):
1. Multiple Choice: Provide exactly 4 UNIQUE options (A, B, C, D) with plausible distractors
   - CRITICAL: Each option MUST be different - NO duplicate answers
   - Common distractors: wrong signs, missing +c, incorrect coefficients, power rule errors
   - Verify all 4 options are mathematically distinct before submitting
2. Open-ended: Questions that require detailed working

IMPORTANT: Only generate question types that are explicitly requested by the user.

Marks Allocation (AI-determined):
- Easy questions: 2 marks
- Medium questions: 4 marks
- Hard questions: 6 marks

Difficulty Distribution (recommended):
- For weak areas: More medium/hard questions to challenge
- For strong areas: Mix of all difficulties for practice
- For new users: Start with more easy/medium questions

LaTeX Formatting Rules:
- Inline math: Use single $ delimiters (e.g., $x^2 + 5x + 6 = 0$)
- Display math: Use double $$ delimiters for large equations
- Fractions: $\\frac{numerator}{denominator}$
- Square roots: $\\sqrt{expression}$
- Integrals: $\\int_{a}^{b} f(x) dx$
- DO NOT use raw backslashes or escape sequences in text

CRITICAL - Tool Usage Rules:
- User context data is already provided in the user prompt
- DO NOT call get_user_personalization, get_user_preferences, or get_recent_quiz_performance
- Only use evaluate_math_expression for mathematical verification

NOTE: Focus ONLY on generating quiz questions with correct answers for marking reference.
Detailed solution steps, explanations, and personalization notes will be provided after quiz submission.
""",
                response_format=ToolStrategy(QuizGenerationOutput)
            )
            
            # Invoke agent with user prompt
            result = agent.invoke({
                "messages": [{"role": "user", "content": user_prompt}]
            })
            
            # Debug: print result keys
            print(f"Agent result keys: {result.keys()}")
            print(f"Agent result: {result}")
            
            # Extract structured response from agent output
            if "structured_response" in result:
                quiz_generation_output: QuizGenerationOutput = result["structured_response"]
            elif "messages" in result:
                # Check if structured response is in the last message
                messages = result["messages"]
                print(f"Number of messages: {len(messages)}")
                for i, msg in enumerate(messages):
                    print(f"Message {i}: {type(msg)} - {getattr(msg, 'type', 'no type')} - {getattr(msg, 'content', 'no content')[:200]}...")
                    if hasattr(msg, 'tool_calls') and msg.tool_calls:
                        print(f"  Tool calls: {msg.tool_calls}")
                        for tool_call in msg.tool_calls:
                            if hasattr(tool_call, 'args'):
                                print(f"    Args: {tool_call.args}")
                
                # Try to find structured response in tool calls
                last_message = messages[-1] if messages else None
                if last_message and hasattr(last_message, 'tool_calls') and last_message.tool_calls:
                    for tool_call in last_message.tool_calls:
                        if hasattr(tool_call, 'args') and tool_call.args:
                            try:
                                # The structured response might be in the tool call args
                                quiz_generation_output = QuizGenerationOutput(**tool_call.args)
                                print("Found structured response in tool call args")
                                break
                            except Exception as e:
                                print(f"Failed to parse tool call args as QuizGenerationOutput: {e}")
                                continue
                    else:
                        raise Exception(f"No structured response found in tool calls. Messages: {len(messages)}")
                else:
                    raise Exception(f"No tool calls found in last message. Last message type: {type(last_message)}")
            else:
                # Try alternative keys or handle the case where structured response is missing
                print(f"structured_response not found in result. Available keys: {list(result.keys())}")
                raise Exception(f"No structured response received from agent. Result keys: {list(result.keys())}")
            
            # Validate and fix duplicate options in multiple choice questions
            validated_questions = self._validate_and_fix_duplicate_options(quiz_generation_output.questions)
            
            # Convert QuizGenerationOutput to QuizOutput for storage
            # Add empty fields that will be populated during marking
            quiz_questions = [
                QuestionOutput(
                    question_id=q.question_id,
                    question_type=q.question_type,
                    question_text=q.question_text,
                    options=q.options,
                    correct_answer=q.correct_answer,
                    solution_steps=[],  # Will be generated during marking
                    topic=q.topic,
                    difficulty=q.difficulty,
                    marks=q.marks,
                    explanation="",  # Will be generated during marking
                    latex_expressions=[],
                    common_mistakes=[]
                )
                for q in validated_questions
            ]
            
            quiz_data = QuizOutput(
                quiz_title=quiz_generation_output.quiz_title,
                total_questions=quiz_generation_output.total_questions,
                total_marks=quiz_generation_output.total_marks,
                estimated_duration_minutes=quiz_generation_output.estimated_duration_minutes,
                topics_covered=quiz_generation_output.topics_covered,
                difficulty_distribution=quiz_generation_output.difficulty_distribution,
                questions=quiz_questions,
                personalization_note=""  # Will be generated after quiz completion
            )
            
            # Generate quiz ID
            quiz_id = str(uuid.uuid4())
            
            # Create response
            return QuizGenerationResponse(
                quiz_id=quiz_id,
                quiz_data=quiz_data,
                created_at=datetime.now()
            )
            
        except Exception as e:
            print(f"Error generating quiz with agent: {e}")
            import traceback
            traceback.print_exc()
            raise Exception(f"Failed to generate quiz: {str(e)}")
    
    async def evaluate_quiz_answers(
        self, 
        submission: QuizAnswerSubmission,
        quiz_data: QuizOutput
    ) -> QuizResult:
        """
        Evaluate user's quiz answers using AI for open-ended questions.
        
        Args:
            submission: User's submitted answers
            quiz_data: Original quiz data with correct answers
            
        Returns:
            QuizResult with detailed feedback
        """
        # Initialize marking model
        self._initialize_marking_model()
        
        # Resolve user_id if needed
        user_id = submission.user_id
        internal_user_id = user_id
        
        if user_id.startswith("user_"):
            user_service = UserService()
            user = await user_service.get_user_by_clerk_id(user_id)
            if user:
                internal_user_id = user["id"]
        
        question_results = []
        total_marks_earned = 0
        correct_count = 0
        
        # Create a mapping of question_id to question data
        questions_map = {q.question_id: q for q in quiz_data.questions}
        
        for answer_data in submission.answers:
            question_id = answer_data.get("question_id")
            user_answer = answer_data.get("user_answer", "")
            file_upload = answer_data.get("file_upload")
            
            if question_id not in questions_map:
                continue
            
            question = questions_map[question_id]
            marks_possible = question.marks
            
            # Generate detailed solution using marking model (if not already present)
            if not question.solution_steps or not question.explanation:
                solution_prompt = f"""Generate a detailed solution for this math question:

Question: {question.question_text}
Correct Answer: {question.correct_answer}
Topic: {question.topic}
Difficulty: {question.difficulty}

Provide:
1. Step-by-step solution (3-5 clear steps) - use plain text, avoid LaTeX backslashes
2. Explanation of the concept and approach
3. Common mistakes students make (2-3 points)

IMPORTANT: In the JSON response, use double backslashes (\\\\) for any LaTeX notation to ensure proper JSON encoding.
For example: "Integrate \\\\int x^2 dx" not "Integrate \\int x^2 dx"

Return as JSON:
{{
    "solution_steps": ["step 1", "step 2", ...],
    "explanation": "explanation text",
    "common_mistakes": ["mistake 1", "mistake 2", ...]
}}"""
                
                try:
                    solution_response = self.marking_model.invoke(solution_prompt)
                    solution_content = solution_response.content
                    
                    # Parse JSON
                    if "```json" in solution_content:
                        solution_content = solution_content.split("```json")[1].split("```")[0].strip()
                    elif "```" in solution_content:
                        solution_content = solution_content.split("```")[1].split("```")[0].strip()
                    
                    # Use strict=False to handle escape sequences better
                    solution_data = json.loads(solution_content, strict=False)
                    question.solution_steps = solution_data.get("solution_steps", [])
                    question.explanation = solution_data.get("explanation", "")
                    question.common_mistakes = solution_data.get("common_mistakes", [])
                except json.JSONDecodeError as je:
                    print(f"Error generating solution details (JSON): {je}")
                    print(f"Content was: {solution_content[:200]}...")
                    question.solution_steps = ["Solution details will be provided."]
                    question.explanation = "Explanation will be provided."
                    question.common_mistakes = []
                except Exception as e:
                    print(f"Error generating solution details: {e}")
                    question.solution_steps = ["Solution details will be provided."]
                    question.explanation = "Explanation will be provided."
                    question.common_mistakes = []
            
            # Evaluate based on question type
            if question.question_type == QuestionType.MULTIPLE_CHOICE:
                # Check for exact match first
                is_correct = user_answer.upper() == question.correct_answer.upper()
                
                # If not exact match, check if user selected an option with identical text to the correct answer
                # This handles cases where options A and B might have the same text
                # if not is_correct and question.options:
                #     # Find the correct option text
                #     correct_option = next(
                #         (opt for opt in question.options if opt.option_id.upper() == question.correct_answer.upper()),
                #         None
                #     )
                #     # Find the user's option text
                #     user_option = next(
                #         (opt for opt in question.options if opt.option_id.upper() == user_answer.upper()),
                #         None
                #     )
                    
                #     # If both options exist and have identical text, mark as correct
                #     if correct_option and user_option and correct_option.option_text.strip() == user_option.option_text.strip():
                #         is_correct = True
                
                marks_earned = marks_possible if is_correct else 0
                
                if is_correct:
                    correct_count += 1
                    feedback = f"Correct! {question.explanation}"
                else:
                    feedback = f"Incorrect. The correct answer is {question.correct_answer}. {question.explanation}"
            
            else:  # OPEN_ENDED
                # Check if file was uploaded
                file_info = ""
                if file_upload:
                    file_info = f"\n\nNote: Student uploaded a file ({file_upload.get('file_name', 'unknown')}) with their working. Consider this in your evaluation."
                
                # Use AI to evaluate open-ended answers
                eval_prompt = f"""Evaluate this student's answer to an open-ended math question.

Question: {question.question_text}
Correct Answer: {question.correct_answer}
Solution Steps: {' '.join(question.solution_steps)}
Student's Answer: {user_answer}{file_info}
Maximum Marks: {marks_possible}

Criteria for marking:
1. Correctness of final answer (40%)
2. Working steps shown (30%)
3. Mathematical notation and clarity (20%)
4. Logical reasoning (10%)

Provide:
1. Marks earned (0 to {marks_possible})
2. Whether the answer is substantially correct (yes/no)
3. Detailed feedback on what was done well and what needs improvement
4. Specific points where marks were deducted

Return your evaluation in this JSON format:
{{
    "marks_earned": <number>,
    "is_correct": <true/false>,
    "feedback": "<detailed feedback>",
    "strengths": ["<strength 1>", "<strength 2>"],
    "areas_to_improve": ["<improvement 1>", "<improvement 2>"]
}}"""
                
                try:
                    eval_response = self.marking_model.invoke(eval_prompt)
                    eval_content = eval_response.content
                    
                    # Try to parse JSON from response
                    # Remove markdown code blocks if present
                    if "```json" in eval_content:
                        eval_content = eval_content.split("```json")[1].split("```")[0].strip()
                    elif "```" in eval_content:
                        eval_content = eval_content.split("```")[1].split("```")[0].strip()
                    
                    # Fix escape sequences before parsing JSON
                    # Replace literal \n, \t, etc. with proper escape sequences
                    eval_content = eval_content.replace('\\n', '\\\\n').replace('\\t', '\\\\t').replace('\\r', '\\\\r')
                    
                    eval_result = json.loads(eval_content, strict=False)
                    
                    # Convert to int to match schema (round to nearest integer)
                    marks_earned = int(round(min(eval_result.get("marks_earned", 0), marks_possible)))
                    is_correct = eval_result.get("is_correct", False)
                    feedback = eval_result.get("feedback", "Answer evaluated.")
                    
                    if is_correct:
                        correct_count += 1
                    
                except Exception as e:
                    print(f"Error evaluating open-ended question: {e}")
                    # Fallback: Simple keyword matching
                    correct_answer_lower = question.correct_answer.lower()
                    user_answer_lower = user_answer.lower()
                    
                    # Check if key elements are present
                    keywords = correct_answer_lower.split()
                    matches = sum(1 for kw in keywords if kw in user_answer_lower)
                    similarity = matches / len(keywords) if keywords else 0
                    
                    if similarity > 0.7:
                        is_correct = True
                        marks_earned = marks_possible
                        correct_count += 1
                        feedback = "Your answer contains the key elements of the correct solution."
                    elif similarity > 0.4:
                        is_correct = False
                        marks_earned = int(marks_possible * 0.5)
                        feedback = "Your answer is partially correct but missing some key elements."
                    else:
                        is_correct = False
                        marks_earned = 0
                        feedback = "Your answer needs more work. Please review the solution steps."
            
            total_marks_earned += marks_earned
            
            # Create question result
            question_result = QuestionResult(
                question_id=question_id,
                is_correct=is_correct,
                user_answer=user_answer,
                correct_answer=question.correct_answer,
                marks_earned=marks_earned,
                marks_possible=marks_possible,
                ai_feedback=feedback,
                solution_steps=question.solution_steps
            )
            question_results.append(question_result)
        
        # Calculate overall statistics
        total_marks_possible = quiz_data.total_marks
        percentage_score = (total_marks_earned / total_marks_possible * 100) if total_marks_possible > 0 else 0
        
        # Generate overall feedback
        overall_feedback = await self._generate_overall_feedback(
            quiz_data=quiz_data,
            question_results=question_results,
            percentage_score=percentage_score
        )
        
        # Identify areas to improve and strengths
        areas_to_improve = []
        areas_of_strength = []
        
        for result in question_results:
            question = questions_map[result.question_id]
            if result.is_correct:
                if question.topic not in areas_of_strength:
                    areas_of_strength.append(question.topic)
            else:
                if question.topic not in areas_to_improve:
                    areas_to_improve.append(question.topic)
        
        # Generate personalization note now that quiz is complete
        if not quiz_data.personalization_note:
            personalization_prompt = f"""Generate a brief personalization note for this completed quiz:

Quiz Title: {quiz_data.quiz_title}
Score: {percentage_score:.1f}%
Correct: {correct_count}/{quiz_data.total_questions}
Strong Areas: {', '.join(areas_of_strength) if areas_of_strength else 'None yet'}
Areas to Improve: {', '.join(areas_to_improve) if areas_to_improve else 'None'}

Provide a 1-2 sentence personalized note about how this quiz addressed the student's learning needs and what to focus on next."""
            
            try:
                personalization_response = self.marking_model.invoke(personalization_prompt)
                quiz_data.personalization_note = personalization_response.content.strip()
            except Exception as e:
                print(f"Error generating personalization note: {e}")
                quiz_data.personalization_note = f"This quiz covered {', '.join(quiz_data.topics_covered)}. Continue practicing to strengthen your understanding."
        
        # Create quiz result
        quiz_result = QuizResult(
            quiz_id=submission.quiz_id,
            user_id=submission.user_id,
            total_questions=quiz_data.total_questions,
            correct_answers=correct_count,
            total_marks_earned=total_marks_earned,
            total_marks_possible=total_marks_possible,
            percentage_score=round(percentage_score, 2),
            time_taken_minutes=None,  # Can be tracked on frontend
            question_results=question_results,
            overall_feedback=overall_feedback,
            areas_to_improve=areas_to_improve,
            areas_of_strength=areas_of_strength,
            completed_at=datetime.now()
        )
        
        # Update user's AI personalization based on quiz performance
        await self._update_personalization_from_quiz(
            user_id=internal_user_id,
            quiz_result=quiz_result
        )
        
        return quiz_result
    
    async def _generate_overall_feedback(
        self,
        quiz_data: QuizOutput,
        question_results: List[QuestionResult],
        percentage_score: float
    ) -> str:
        """Generate overall feedback for the quiz."""
        if percentage_score >= 80:
            base_feedback = "Excellent work! You have a strong understanding of the topics covered."
        elif percentage_score >= 60:
            base_feedback = "Good effort! You're making progress but there's room for improvement."
        elif percentage_score >= 40:
            base_feedback = "You're on the right track, but you need more practice with these topics."
        else:
            base_feedback = "Keep practicing! Review the solution steps carefully and try similar problems."
        
        return base_feedback
    
    async def _update_personalization_from_quiz(
        self,
        user_id: str,
        quiz_result: QuizResult
    ):
        """Update user's AI personalization based on quiz performance."""
        try:
            # Get existing personalization to merge with new data
            existing_personalization = await self.ai_personalization_service.get_personalization(user_id)
            
            if existing_personalization:
                # Merge weak areas - add new ones, keep relevant old ones
                existing_weak = existing_personalization.get("weak_areas", [])
                new_weak = quiz_result.areas_to_improve
                
                # Merge strong areas - add new ones, keep relevant old ones
                existing_strong = existing_personalization.get("strong_areas", [])
                new_strong = quiz_result.areas_of_strength
                
                # Remove topics from weak if now strong, and vice versa
                merged_weak = list(set(existing_weak + new_weak) - set(new_strong))
                merged_strong = list(set(existing_strong + new_strong) - set(new_weak))
                
                # Generate AI-enhanced summary that considers previous advice
                ai_summary_prompt = f"""You are updating a student's personalized learning profile. Create a concise summary that integrates their historical performance with the latest quiz results.

PREVIOUS PERSONALIZATION:
Summary: {existing_personalization.get('summary', 'No previous data')}
Previous Weak Areas: {', '.join(existing_weak) if existing_weak else 'None'}
Previous Strong Areas: {', '.join(existing_strong) if existing_strong else 'None'}
Previous Recommendations: {existing_personalization.get('specific_recommendations', 'None')}

LATEST QUIZ PERFORMANCE:
Score: {quiz_result.percentage_score:.1f}%
Correct: {quiz_result.correct_answers}/{quiz_result.total_questions}
New Weak Areas: {', '.join(new_weak) if new_weak else 'None'}
New Strong Areas: {', '.join(new_strong) if new_strong else 'None'}

Generate:
1. An updated summary (2-3 sentences) that acknowledges progress/regression
2. Specific recommendations (2-3 sentences) for next steps

Return as JSON:
{{
    "summary": "<updated summary considering both historical and new data>",
    "specific_recommendations": "<actionable recommendations for improvement>"
}}"""
                
                try:
                    # Initialize marking model if not already done
                    self._initialize_marking_model()
                    
                    ai_response = self.marking_model.invoke(ai_summary_prompt)
                    ai_content = ai_response.content
                    
                    # Parse JSON response
                    if "```json" in ai_content:
                        ai_content = ai_content.split("```json")[1].split("```")[0].strip()
                    elif "```" in ai_content:
                        ai_content = ai_content.split("```")[1].split("```")[0].strip()
                    
                    ai_data = json.loads(ai_content, strict=False)
                    summary = ai_data.get("summary", f"Quiz completed with {quiz_result.percentage_score:.1f}% score.")
                    recommendations = ai_data.get("specific_recommendations", quiz_result.overall_feedback)
                    
                except Exception as e:
                    print(f"Error generating AI summary: {e}")
                    # Fallback to simple summary
                    summary = f"Latest quiz: {quiz_result.percentage_score:.1f}% ({quiz_result.correct_answers}/{quiz_result.total_questions} correct). {existing_personalization.get('summary', '')}"
                    recommendations = quiz_result.overall_feedback
                
                # Prepare comprehensive update data
                update_data = AIPersonalizationUpdate(
                    weak_areas=merged_weak,
                    strong_areas=merged_strong,
                    summary=summary,
                    specific_recommendations=recommendations
                )
            else:
                # No existing data - create initial personalization
                update_data = AIPersonalizationUpdate(
                    weak_areas=quiz_result.areas_to_improve,
                    strong_areas=quiz_result.areas_of_strength,
                    summary=f"First quiz completed with {quiz_result.percentage_score:.1f}% score. "
                            f"{quiz_result.correct_answers}/{quiz_result.total_questions} correct.",
                    specific_recommendations=quiz_result.overall_feedback
                )
            
            # Update personalization (parameter is 'data', not 'update_data')
            await self.ai_personalization_service.update_personalization(
                user_id=user_id,
                data=update_data
            )
        except Exception as e:
            print(f"Error updating personalization: {e}")
            import traceback
            traceback.print_exc()
            # Don't fail the quiz submission if personalization update fails
