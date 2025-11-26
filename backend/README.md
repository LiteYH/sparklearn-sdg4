# SparkLearn SDG4 - Backend API

FastAPI backend for the SparkLearn SDG4 quality education platform.

## Project Structure

```
backend/
├── app/
│   ├── api/                 # API routes and endpoints
│   │   └── routes/          # Route modules (lessons, users, quizzes, progress)
│   ├── core/                # Core configuration and utilities
│   │   ├── config.py        # Application settings
│   │   └── dependencies.py  # Shared dependencies
│   ├── models/              # Database models (ORM)
│   ├── schemas/             # Pydantic schemas for validation
│   ├── services/            # Business logic layer
│   └── main.py              # Application entry point
├── tests/                   # Test suite
├── requirements.txt         # Python dependencies
└── .env.example             # Environment variables template
```

## Architecture

This FastAPI application follows best practices with clear separation of concerns:

- **API Layer** (`app/api/`): Handles HTTP requests and responses
- **Schema Layer** (`app/schemas/`): Pydantic models for data validation
- **Service Layer** (`app/services/`): Business logic and data processing
- **Model Layer** (`app/models/`): Database models (placeholder for ORM)
- **Core** (`app/core/`): Configuration and shared utilities

## Getting Started

### Prerequisites

- Python 3.10 or higher
- pip or uv package manager

### Installation

1. Create a virtual environment:
```bash
python -m venv .venv
```

2. Activate the virtual environment:
```bash
# Windows
.venv\Scripts\activate

# Linux/Mac
source .venv/bin/activate
```

3. Install dependencies:
```bash
pip install -r requirements.txt
```

4. Create environment file:
```bash
cp .env.example .env
```

### Running the Application

Development server with auto-reload:
```bash
uvicorn app.main:app --reload --host 0.0.0.0 --port 8000
```

The API will be available at:
- API: http://localhost:8000
- Interactive docs: http://localhost:8000/api/v1/docs
- Alternative docs: http://localhost:8000/api/v1/redoc

### Running Tests

```bash
pytest
```

Run with coverage:
```bash
pytest --cov=app tests/
```

## API Endpoints

### Lessons
- `GET /api/v1/lessons/` - Get all lessons
- `GET /api/v1/lessons/{id}` - Get lesson by ID
- `POST /api/v1/lessons/` - Create new lesson
- `PUT /api/v1/lessons/{id}` - Update lesson
- `DELETE /api/v1/lessons/{id}` - Delete lesson

### Users
- `GET /api/v1/users/` - Get all users
- `GET /api/v1/users/me` - Get current user
- `GET /api/v1/users/{id}` - Get user by ID
- `POST /api/v1/users/` - Create new user
- `PUT /api/v1/users/{id}` - Update user
- `DELETE /api/v1/users/{id}` - Delete user

### Quizzes
- `GET /api/v1/quizzes/` - Get all quizzes
- `GET /api/v1/quizzes/{id}` - Get quiz by ID
- `GET /api/v1/quizzes/lesson/{lesson_id}` - Get quizzes by lesson
- `POST /api/v1/quizzes/` - Create new quiz
- `POST /api/v1/quizzes/{id}/submit` - Submit quiz answers

### Progress
- `GET /api/v1/progress/user/{user_id}` - Get user progress
- `GET /api/v1/progress/{id}` - Get progress by ID
- `POST /api/v1/progress/` - Create progress record
- `PUT /api/v1/progress/{id}` - Update progress

## Development

### Adding New Endpoints

1. Create schema in `app/schemas/`
2. Create service in `app/services/`
3. Create route in `app/api/routes/`
4. Register route in `app/api/__init__.py`
5. Add tests in `tests/`

### Code Style

This project follows PEP 8 guidelines. Use tools like `black` and `ruff` for formatting and linting.

## License

See the main project README for license information.
