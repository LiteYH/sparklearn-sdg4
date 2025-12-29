# ⚙️ SparkLearn SDG4 - Backend API

<div align="center">

![FastAPI](https://img.shields.io/badge/FastAPI-0.124.0-009688.svg?logo=fastapi)
![Python](https://img.shields.io/badge/Python-3.12-3776AB.svg?logo=python)
![LangChain](https://img.shields.io/badge/LangChain-0.3+-1C3C3C.svg)
![Supabase](https://img.shields.io/badge/Supabase-PostgreSQL-3ECF8E.svg?logo=supabase)

**AI-Powered API for Personalized Math Learning**

</div>

---

## 📋 Table of Contents

- [Overview](#-overview)
- [Technology Stack](#-technology-stack)
- [Architecture](#-architecture)
- [Project Structure](#-project-structure)
- [API Endpoints](#-api-endpoints)
- [Services](#-services)
- [Schemas](#-schemas)
- [AI Integration](#-ai-integration)
- [Authentication](#-authentication)
- [Database](#-database)
- [Development](#-development)
- [Testing](#-testing)
- [Deployment](#-deployment)

---

## 🌟 Overview

The backend is a **FastAPI** application providing:

- **AI-powered quiz generation** with personalized questions
- **Intelligent answer evaluation** for open-ended math problems
- **Math tutoring chatbot** with streaming responses
- **User progress tracking** and analytics
- **Gamification** with badges and leaderboards
- **Daily challenges** with streak tracking

---

## 🛠 Technology Stack

### Core Framework
| Package | Version | Purpose |
|---------|---------|---------|
| FastAPI | 0.124.0 | Async web framework |
| Uvicorn | 0.34+ | ASGI server |
| Pydantic | 2.12.5 | Data validation |
| Pydantic Settings | 2.12.0 | Configuration management |

### Database
| Package | Version | Purpose |
|---------|---------|---------|
| Supabase | 2.25.0 | PostgreSQL database client |
| Postgrest | 2.25.0 | REST API for PostgreSQL |

### AI & LangChain
| Package | Version | Purpose |
|---------|---------|---------|
| LangChain | 0.3+ | AI orchestration framework |
| LangChain Google GenAI | 2.0+ | Google Gemini integration |
| SymPy | 1.13+ | Symbolic math evaluation |

### Authentication
| Package | Version | Purpose |
|---------|---------|---------|
| Clerk Backend API | 4.1.3 | JWT verification |
| PyJWT | 2.10.1 | Token handling |
| Cryptography | 45.0.7 | Security utilities |

### HTTP
| Package | Version | Purpose |
|---------|---------|---------|
| HTTPX | 0.28.1 | Async HTTP client |

---

## 🏗 Architecture

```mermaid
graph TB
    subgraph API["API Layer"]
        Routes[API Routes]
    end
    
    subgraph Core["Core Layer"]
        Config[Configuration]
        Auth[Authentication]
        Database[Database Client]
    end
    
    subgraph Services["Service Layer"]
        QuizGen[Quiz Generation]
        QuizEval[Quiz Evaluation]
        Chatbot[Chatbot Service]
        UserSvc[User Service]
        BadgeSvc[Badge Service]
        LeaderSvc[Leaderboard Service]
        DailySvc[Daily Question Service]
        PersonSvc[AI Personalization]
    end
    
    subgraph External["External Services"]
        Gemini[Google Gemini AI]
        Supabase[(Supabase DB)]
        Clerk[Clerk Auth]
    end
    
    Routes --> Services
    Services --> Core
    QuizGen --> Gemini
    QuizEval --> Gemini
    Chatbot --> Gemini
    Services --> Supabase
    Auth --> Clerk
```

---

## 📁 Project Structure

```
backend/
├── app/
│   ├── __init__.py          # Package initialization
│   ├── main.py              # FastAPI application entry
│   │
│   ├── api/
│   │   ├── __init__.py      # API router aggregation
│   │   └── routes/
│   │       ├── __init__.py
│   │       ├── users.py         # User management
│   │       ├── quizzes.py       # Quiz results
│   │       ├── quiz_generation.py # AI quiz generation
│   │       ├── chatbot.py       # AI tutor chatbot
│   │       ├── badges.py        # Badge system
│   │       ├── leaderboard.py   # Rankings
│   │       └── daily_questions.py # Daily challenges
│   │
│   ├── core/
│   │   ├── __init__.py
│   │   ├── config.py        # Settings & env vars
│   │   ├── auth.py          # Clerk JWT verification
│   │   └── database.py      # Supabase client
│   │
│   ├── services/
│   │   ├── __init__.py
│   │   ├── quiz_generation_service.py  # AI quiz generation
│   │   ├── quiz_result_service.py      # Result processing
│   │   ├── chatbot_service.py          # AI math tutor
│   │   ├── user_service.py             # User operations
│   │   ├── badge_service.py            # Badge logic
│   │   ├── leaderboard_service.py      # Rankings
│   │   ├── daily_question_service.py   # Daily challenges
│   │   └── ai_personalization_service.py # Learning analysis
│   │
│   └── schemas/
│       ├── __init__.py
│       ├── user.py              # User models
│       ├── quiz_generation.py   # Quiz request/response
│       ├── quiz_result.py       # Result models
│       ├── chatbot.py           # Chat models
│       ├── badge.py             # Badge models
│       ├── leaderboard.py       # Ranking models
│       ├── daily_question.py    # Daily challenge models
│       └── ai_personalization.py # AI analysis models
│
├── tests/                    # Unit tests
│   └── ...
│
├── main.py                   # Alternate entry point
├── pyproject.toml            # Project dependencies
├── requirements.txt          # Pip requirements
├── uv.lock                   # UV lock file
├── Dockerfile                # Container build
├── .env                      # Environment variables
└── .env.example              # Environment template
```

---

## 🔌 API Endpoints

### Base URL
```
/api/v1
```

### Documentation
| Endpoint | Description |
|----------|-------------|
| `/api/v1/docs` | Swagger UI interactive documentation |
| `/api/v1/redoc` | ReDoc documentation |
| `/api/v1/openapi.json` | OpenAPI specification |

### Health Check
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/` | API welcome message |
| GET | `/health` | Health status |

---

### 👤 Users (`/api/v1/users`)

| Method | Endpoint | Description | Auth |
|--------|----------|-------------|------|
| POST | `/sync` | Sync user from Clerk | ✅ |
| GET | `/me` | Get current user | ✅ |
| PUT | `/me` | Update user profile | ✅ |
| GET | `/me/stats` | Get user statistics | ✅ |
| GET | `/me/preferences` | Get user preferences | ✅ |
| PUT | `/me/preferences` | Update preferences | ✅ |
| GET | `/me/personalization` | Get AI recommendations | ✅ |

---

### 🧪 Quiz Generation (`/api/v1/quiz-generation`)

| Method | Endpoint | Description | Auth |
|--------|----------|-------------|------|
| POST | `/generate` | Generate personalized quiz | ✅ |
| POST | `/evaluate` | Evaluate quiz answers | ✅ |
| GET | `/topics` | Get available math topics | ❌ |
| GET | `/question-types` | Get question types | ❌ |

**Request Body (Generate):**
```json
{
  "difficulty": "medium",
  "question_count": 5,
  "question_types": ["multiple_choice", "open_ended"],
  "topics": ["Integration as Inverse of Differentiation"],
  "language": "en"
}
```

**Response:**
```json
{
  "quiz_id": "uuid",
  "questions": [...],
  "total_marks": 20,
  "estimated_time": 15,
  "generated_at": "2024-01-01T00:00:00Z"
}
```

---

### 📝 Quiz Results (`/api/v1/quizzes`)

| Method | Endpoint | Description | Auth |
|--------|----------|-------------|------|
| POST | `/` | Submit quiz result | ✅ |
| GET | `/` | Get user's quiz history | ✅ |
| GET | `/{quiz_id}` | Get specific result | ✅ |

---

### 💬 Chatbot (`/api/v1/chat`)

| Method | Endpoint | Description | Auth |
|--------|----------|-------------|------|
| POST | `/message` | Send message to AI tutor | ✅ |
| POST | `/stream` | Stream response (SSE) | ✅ |

**Request Body:**
```json
{
  "message": "How do I integrate x^2?",
  "chat_history": [
    {"role": "user", "content": "..."},
    {"role": "assistant", "content": "..."}
  ]
}
```

---

### 🏆 Badges (`/api/v1/badges`)

| Method | Endpoint | Description | Auth |
|--------|----------|-------------|------|
| GET | `/` | Get all available badges | ❌ |
| GET | `/user` | Get user's earned badges | ✅ |
| POST | `/check` | Check and award badges | ✅ |

---

### 📊 Leaderboard (`/api/v1/leaderboard`)

| Method | Endpoint | Description | Auth |
|--------|----------|-------------|------|
| GET | `/` | Get global leaderboard | ❌ |
| GET | `/user-rank` | Get user's rank | ✅ |

---

### 📅 Daily Questions (`/api/v1/daily-questions`)

| Method | Endpoint | Description | Auth |
|--------|----------|-------------|------|
| GET | `/today` | Get today's question | ✅ |
| POST | `/submit` | Submit daily answer | ✅ |
| GET | `/streak` | Get user's streak | ✅ |

---

## 🧩 Services

### QuizGenerationService
The core AI service using **LangChain agents** with **Google Gemini**.

**Key Features:**
- Personalized question generation based on user's weak areas
- Multiple question types (MCQ, open-ended)
- Malaysian KSSM syllabus alignment (Form 5 Integration)
- AI-powered answer evaluation with step-by-step feedback
- Duplicate answer detection and fixing

**Tools:**
| Tool | Purpose |
|------|---------|
| `evaluate_math_expression` | SymPy-based math evaluation |
| `get_user_personalization` | Fetch user's learning profile |
| `get_user_preferences` | Fetch difficulty preferences |
| `get_recent_quiz_performance` | Recent performance analysis |

---

### MathTutorChatbot
Friendly AI tutor for math help.

**Features:**
- Streaming responses for real-time feedback
- LaTeX math expression support
- Malaysian context and examples
- Patient, encouraging teaching style

---

### UserService
User profile and progress management.

**Features:**
- Clerk authentication sync
- Points and streak tracking
- Preference management
- Statistics aggregation

---

### BadgeService
Gamification through achievements.

**Badge Types:**
- **Streak** - Consistency rewards (3, 7, 30, 100 days)
- **Accuracy** - Performance rewards (80%, 90%, 100%)
- **Completion** - Progress rewards (1, 10, 50, 100 quizzes)
- **Milestone** - Points rewards (100, 1000, 10000 points)

---

### DailyQuestionService
Daily challenge system.

**Features:**
- Streak bonus points
- New question each day
- Performance tracking

---

### LeaderboardService
Global and contextual rankings.

---

### AIPersonalizationService
Learning analytics and recommendations.

**Tracked Data:**
- Weak areas (topics needing practice)
- Strong areas (mastered topics)
- Recommended difficulty level
- Specific improvement suggestions

---

## 📐 Schemas

### Quiz Generation
```python
class QuizGenerationRequest(BaseModel):
    difficulty: DifficultyLevel  # easy, medium, hard
    question_count: int
    question_types: List[QuestionType]
    topics: List[str]
    language: str  # en, ms, zh
```

### Question Output
```python
class QuestionGenerationOutput(BaseModel):
    question_number: int
    question_text: str
    question_type: str
    options: Optional[List[str]]  # For MCQ
    correct_answer: str
    marks: int
    topic: str
    explanation: str
```

### Quiz Result
```python
class QuizResult(BaseModel):
    quiz_type: str
    difficulty: str
    total_questions: int
    correct_answers: int
    score: int
    accuracy: float
    time_taken: Optional[int]
```

---

## 🤖 AI Integration

### Model Configuration
```python
GEMINI_MODEL_NAME = "gemini-2.5-flash-lite"
```

### LangChain Agent Setup
```python
from langchain.chat_models import init_chat_model
from langchain_google_genai import ChatGoogleGenerativeAI

model = ChatGoogleGenerativeAI(
    model=settings.GEMINI_MODEL_NAME,
    google_api_key=settings.GOOGLE_API_KEY,
    temperature=0.7,
    convert_system_message_to_human=True
)
```

### Quiz Generation Prompt
The AI is instructed to:
1. Focus on Malaysian Form 5 Integration syllabus
2. Consider user's weak areas
3. Provide clear, culturally appropriate examples
4. Include step-by-step explanations
5. Use proper LaTeX formatting for math

---

## 🔐 Authentication

### Clerk JWT Verification
```python
from app.core.auth import get_current_user

@router.get("/me")
async def get_user(current_user: dict = Depends(get_current_user)):
    return current_user
```

### Auth Flow
1. Frontend sends JWT in `Authorization: Bearer <token>` header
2. Backend verifies with Clerk secret key
3. User ID extracted and used for database queries

---

## 🗄 Database

### Supabase Client
```python
from app.core.database import get_supabase_client

supabase = get_supabase_client()
result = supabase.table("users").select("*").eq("clerk_id", clerk_id).execute()
```

### Tables
| Table | Purpose |
|-------|---------|
| `users` | User profiles, points, streaks |
| `quiz_results` | Quiz history and scores |
| `ai_personalization` | Learning recommendations |
| `badges` | Badge definitions |
| `user_badges` | Earned badges |
| `user_preferences` | User settings |

---

## 🔧 Development

### Prerequisites
- Python 3.12+
- uv or pip

### Install Dependencies

**Using uv (recommended):**
```bash
uv sync
```

**Using pip:**
```bash
pip install -r requirements.txt
```

### Environment Variables
Create `.env` file:
```env
# Supabase
SUPABASE_URL=https://xxx.supabase.co
SUPABASE_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...

# Clerk
CLERK_PUBLISHABLE_KEY=pk_test_...
CLERK_SECRET_KEY=sk_test_...

# Google AI
GOOGLE_API_KEY=AIzaSy...

# Debug
DEBUG=true
```

### Run Development Server
```bash
uvicorn app.main:app --reload --port 8000
```

Access at:
- API: http://localhost:8000
- Docs: http://localhost:8000/api/v1/docs

---

## 🧪 Testing

### Run Tests
```bash
pytest
```

### Test Coverage
```bash
pytest --cov=app tests/
```

---

## 🚀 Deployment

### Docker

**Build:**
```bash
docker build -t sparklearn-backend .
```

**Run:**
```bash
docker run -p 8000:8000 --env-file .env sparklearn-backend
```

### Dockerfile
```dockerfile
FROM python:3.12-slim
WORKDIR /app
COPY requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt
COPY . .
CMD ["uvicorn", "app.main:app", "--host", "0.0.0.0", "--port", "8000"]
```

### Vercel Serverless
Deploy using Vercel's Python runtime with `vercel.json` configuration.

### Railway
1. Connect GitHub repository
2. Set environment variables
3. Deploy

---

## 📚 Key Files

| File | Description |
|------|-------------|
| `app/main.py` | FastAPI application initialization |
| `app/core/config.py` | Settings and environment variables |
| `app/core/auth.py` | Clerk JWT verification |
| `app/core/database.py` | Supabase client |
| `app/services/quiz_generation_service.py` | Core AI quiz logic |
| `app/services/chatbot_service.py` | AI tutor implementation |

---

## 📄 API Response Format

### Success Response
```json
{
  "data": {...},
  "message": "Success"
}
```

### Error Response
```json
{
  "detail": "Error message"
}
```

---

<div align="center">

**Part of SparkLearn SDG4 Platform**

</div>
