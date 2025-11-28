# SparkLearn SDG4 - Quality Education Platform

A full-stack educational platform supporting SDG Goal 4 (Quality Education), built with React + TypeScript frontend and FastAPI backend.

## Project Structure

This project is organized into two main directories:

```
sparklearn-sdg4/
├── backend/          # FastAPI Python backend
│   ├── app/
│   │   ├── api/      # API routes and endpoints
│   │   ├── core/     # Configuration and utilities
│   │   ├── models/   # Database models
│   │   ├── schemas/  # Pydantic schemas
│   │   ├── services/ # Business logic layer
│   │   └── main.py   # Application entry point
│   ├── tests/        # Backend tests
│   └── requirements.txt
│
└── frontend/         # React TypeScript frontend
    ├── src/
    │   ├── components/
    │   ├── pages/
    │   ├── hooks/
    │   └── lib/
    ├── public/
    └── package.json
```

## Technology Stack

### Backend
- **Framework**: FastAPI (Python 3.10+)
- **Data Validation**: Pydantic v2
- **ASGI Server**: Uvicorn
- **Testing**: pytest
- **Architecture**: Clean architecture with separation of concerns

### Frontend
- **Framework**: React 18 with TypeScript
- **Build Tool**: Vite
- **Styling**: Tailwind CSS
- **UI Components**: shadcn/ui
- **Routing**: React Router

## Getting Started

### Prerequisites

- **Backend**: Python 3.10 or higher, pip
- **Frontend**: Node.js 18+ or Bun runtime

### Quick Start

#### 1. Backend Setup

```bash
# Navigate to backend directory
cd backend

# Create virtual environment
python -m venv .venv

# Activate virtual environment (Windows)
.venv\Scripts\activate
# or on Linux/Mac
source .venv/bin/activate

# Install dependencies
pip install -r requirements.txt

# Create .env file from example
cp .env.example .env

# Run the backend
uvicorn app.main:app --reload --host 0.0.0.0 --port 8000
```

Backend will be available at:
- API: http://localhost:8000
- Interactive docs: http://localhost:8000/api/v1/docs

#### 2. Frontend Setup

```bash
# Navigate to frontend directory
cd frontend

# Install dependencies
npm install
# or with bun
bun install

# Create .env file from example
cp .env.example .env

# Run the frontend
npm run dev
# or with bun
bun dev
```

Frontend will be available at: http://localhost:5173

## Development

### Running Tests

Backend tests:
```bash
cd backend
pytest
```

### API Documentation

Once the backend is running, visit:
- Swagger UI: http://localhost:8000/api/v1/docs
- ReDoc: http://localhost:8000/api/v1/redoc
- OpenAPI JSON: http://localhost:8000/api/v1/openapi.json

### Available API Endpoints

- **Lessons**: `/api/v1/lessons/` - Lesson management
- **Users**: `/api/v1/users/` - User management
- **Quizzes**: `/api/v1/quizzes/` - Quiz and assessment
- **Progress**: `/api/v1/progress/` - Learning progress tracking

## Architecture Overview

### Backend Architecture

The backend follows FastAPI best practices with a clean, modular architecture:

- **API Layer** (`app/api/`): HTTP request/response handling
- **Schema Layer** (`app/schemas/`): Request/response validation with Pydantic
- **Service Layer** (`app/services/`): Business logic and data processing
- **Model Layer** (`app/models/`): Database models (placeholder for ORM)
- **Core** (`app/core/`): Configuration, dependencies, and shared utilities

### Frontend Architecture

The frontend follows a component-based architecture:

- **Pages**: Top-level route components
- **Components**: Reusable UI components
- **Hooks**: Custom React hooks for shared logic
- **Lib**: Utility functions and helpers

## Contributing

1. Create a feature branch
2. Make your changes
3. Run tests
4. Submit a pull request

## Project Info

**Original URL**: https://lovable.dev/projects/dca73caa-3a33-432b-b595-6a55aeb748ca

## License

[Add your license information here]

---

For detailed information about each part of the project:
- See [backend/README.md](backend/README.md) for backend documentation
- See [frontend/README.md](frontend/README.md) for frontend documentation
