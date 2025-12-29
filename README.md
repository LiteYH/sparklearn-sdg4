# 🎓 SparkLearn SDG4 - AI-Powered Math Learning Platform

<div align="center">

![Version](https://img.shields.io/badge/version-0.1.0-blue.svg)
![License](https://img.shields.io/badge/license-MIT-green.svg)
![React](https://img.shields.io/badge/React-18.3-61DAFB.svg?logo=react)
![FastAPI](https://img.shields.io/badge/FastAPI-0.124-009688.svg?logo=fastapi)
![TypeScript](https://img.shields.io/badge/TypeScript-5.8-3178C6.svg?logo=typescript)
![Python](https://img.shields.io/badge/Python-3.12-3776AB.svg?logo=python)

**An intelligent mathematics learning platform supporting UN Sustainable Development Goal 4: Quality Education**

[Live Demo](https://sparklearn-sdg4-fawn.vercel.app)

</div>

---

## 📋 Table of Contents

- [Overview](#-overview)
- [Features](#-features)
- [Technology Stack](#-technology-stack)
- [Architecture](#-architecture)
- [Project Structure](#-project-structure)
- [Database Schema](#-database-schema)
- [Getting Started](#-getting-started)
- [Environment Variables](#-environment-variables)
- [Deployment](#-deployment)
- [Contributing](#-contributing)

---

## 🌟 Overview

**SparkLearn SDG4** is an AI-powered educational platform designed to help Malaysian secondary school students master mathematics, specifically focusing on **Integration topics** from the Form 5 Additional Mathematics (KSSM) syllabus. 

The platform leverages **Google Gemini AI** through LangChain to provide:
- Personalized quiz generation based on student performance
- Intelligent tutoring through an AI chatbot
- Adaptive difficulty recommendations
- Gamification to encourage consistent learning

---

## ✨ Features

### 🧠 AI-Powered Learning
| Feature | Description |
|---------|-------------|
| **Personalized Quizzes** | AI generates quizzes tailored to student's weak areas and preferred difficulty |
| **Intelligent Marking** | Open-ended questions are evaluated by AI with step-by-step feedback |
| **Math Tutor Chatbot** | Interactive AI tutor for real-time help with math problems |
| **LaTeX Rendering** | Beautiful mathematical expressions using KaTeX |

### 📊 Progress Tracking
| Feature | Description |
|---------|-------------|
| **Performance Analytics** | Visual charts showing quiz history and improvement trends |
| **Streak Tracking** | Daily quiz streaks to encourage consistent learning |
| **Weak/Strong Areas** | AI identifies topics needing more practice |
| **Global Leaderboard** | Compete with other students for top positions |

### 🏆 Gamification
| Feature | Description |
|---------|-------------|
| **Badge System** | Earn badges for achievements (streaks, accuracy, milestones) |
| **Points System** | Accumulate points based on quiz performance |
| **Daily Questions** | Special daily challenges with streak bonuses |

### 🌐 Accessibility
| Feature | Description |
|---------|-------------|
| **Multi-language Support** | English, Bahasa Melayu, and Mandarin |
| **Mobile Responsive** | Optimized for all device sizes |
| **Modern UI** | Neo-brutalist design with smooth animations |

---

## 🛠 Technology Stack

### Frontend
| Technology | Purpose |
|------------|---------|
| **React 18** | UI framework |
| **TypeScript** | Type safety |
| **Vite** | Build tool |
| **TailwindCSS** | Styling |
| **shadcn/ui** | Component library |
| **Clerk** | Authentication |
| **TanStack Query** | Data fetching |
| **React Router** | Navigation |
| **GSAP/Motion** | Animations |
| **KaTeX** | Math rendering |
| **Recharts** | Analytics charts |

### Backend
| Technology | Purpose |
|------------|---------|
| **FastAPI** | API framework |
| **Python 3.12** | Language |
| **Supabase** | PostgreSQL database |
| **LangChain** | AI orchestration |
| **Google Gemini** | AI model (gemini-2.5-flash-lite) |
| **Clerk** | JWT authentication |
| **Pydantic** | Data validation |
| **SymPy** | Math expression evaluation |

---

## 🏗 Architecture

```mermaid
graph TB
    subgraph Frontend["Frontend (Vercel)"]
        React[React App]
        Clerk1[Clerk SDK]
    end
    
    subgraph Backend["Backend (Vercel/Railway)"]
        FastAPI[FastAPI Server]
        LangChain[LangChain Agent]
        Gemini[Google Gemini AI]
    end
    
    subgraph Database["Database (Supabase)"]
        PostgreSQL[(PostgreSQL)]
    end
    
    subgraph Auth["Authentication (Clerk)"]
        ClerkAuth[Clerk Auth Service]
    end
    
    React --> |API Requests| FastAPI
    React --> |Auth| Clerk1
    Clerk1 --> ClerkAuth
    FastAPI --> |JWT Verify| ClerkAuth
    FastAPI --> |Query| PostgreSQL
    FastAPI --> |AI Requests| LangChain
    LangChain --> Gemini
```

---

## 📁 Project Structure

```
sparklearn-sdg4/
├── frontend/                  # React TypeScript application
│   ├── src/
│   │   ├── components/       # Reusable UI components
│   │   ├── pages/            # Route pages
│   │   ├── hooks/            # Custom React hooks
│   │   ├── types/            # TypeScript types
│   │   ├── utils/            # Utility functions
│   │   └── lib/              # External library configs
│   └── ...
│
├── backend/                   # FastAPI Python application
│   ├── app/
│   │   ├── api/              # API routes
│   │   ├── core/             # Configuration & auth
│   │   ├── services/         # Business logic
│   │   └── schemas/          # Pydantic models
│   └── tests/                # Unit tests
│
├── database_schema.sql        # PostgreSQL schema
├── setup.ps1                  # Windows setup script
└── setup.sh                   # Unix setup script
```

---

## 🗄 Database Schema

The application uses **6 core tables** with Row Level Security (RLS):

| Table | Purpose |
|-------|---------|
| `users` | User profiles with points and streak tracking |
| `quiz_results` | Quiz history and scores |
| `ai_personalization` | AI-generated learning recommendations |
| `badges` | Available achievement badges |
| `user_badges` | Earned badges per user |
| `user_preferences` | User settings and preferences |

### Entity Relationship

```mermaid
erDiagram
    users ||--o{ quiz_results : "takes"
    users ||--o| ai_personalization : "has"
    users ||--o{ user_badges : "earns"
    users ||--o| user_preferences : "configures"
    badges ||--o{ user_badges : "awarded"
    quiz_results ||--o| ai_personalization : "influences"
```

---

## 🚀 Getting Started

### Prerequisites

- **Node.js** 18+ and npm/bun
- **Python** 3.12+
- **Supabase** account
- **Clerk** account
- **Google AI Studio** API key

### Quick Start

1. **Clone the repository**
   ```bash
   git clone https://github.com/Marcusng88/sparklearn-sdg4.git
   cd sparklearn-sdg4
   ```

2. **Run setup script**
   
   **Windows:**
   ```powershell
   .\setup.ps1
   ```
   
   **macOS/Linux:**
   ```bash
   chmod +x setup.sh && ./setup.sh
   ```

3. **Configure environment variables** (see [Environment Variables](#-environment-variables))

4. **Start development servers**
   
   **Frontend:**
   ```bash
   cd frontend && npm run dev
   ```
   
   **Backend:**
   ```bash
   cd backend && uvicorn app.main:app --reload
   ```

5. **Access the application**
   - Frontend: http://localhost:8080
   - Backend API: http://localhost:8000/api/v1/docs

---

## 🔐 Environment Variables

### Frontend (`.env`)
```env
VITE_CLERK_PUBLISHABLE_KEY=pk_test_...
VITE_API_URL=http://localhost:8000
```

### Backend (`.env`)
```env
# Supabase
SUPABASE_URL=https://xxx.supabase.co
SUPABASE_KEY=eyJhbG...

# Clerk
CLERK_PUBLISHABLE_KEY=pk_test_...
CLERK_SECRET_KEY=sk_test_...

# Google AI
GOOGLE_API_KEY=AIza...
```

---

## 🌐 Deployment

### Frontend (Vercel)
1. Connect your GitHub repository to Vercel
2. Set the root directory to `frontend`
3. Add environment variables
4. Deploy

### Backend (Vercel/Railway)
1. Create `Dockerfile` in backend directory (included)
2. Deploy using Vercel serverless functions or Railway
3. Add environment variables
4. Update frontend API URL

---

## 🤝 Contributing

Contributions are welcome! Please:

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit changes (`git commit -m 'Add amazing feature'`)
4. Push to branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

---

## 📄 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

---

## 🙏 Acknowledgments

- **UN SDG 4** - Quality Education initiative
- **Malaysian Ministry of Education** - KSSM syllabus reference
- **Google** - Gemini AI capabilities
- **Supabase** - Database infrastructure
- **Clerk** - Authentication services

---

<div align="center">

**Built with ❤️ for Malaysian Students**

*Supporting UN Sustainable Development Goal 4: Quality Education*

</div>
