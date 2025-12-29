# 🎨 SparkLearn SDG4 - Frontend

<div align="center">

![React](https://img.shields.io/badge/React-18.3.1-61DAFB.svg?logo=react)
![TypeScript](https://img.shields.io/badge/TypeScript-5.8.3-3178C6.svg?logo=typescript)
![Vite](https://img.shields.io/badge/Vite-5.4.19-646CFF.svg?logo=vite)
![TailwindCSS](https://img.shields.io/badge/TailwindCSS-3.4.17-06B6D4.svg?logo=tailwindcss)

**Modern React application with AI-powered learning interface**

</div>

---

## 📋 Table of Contents

- [Overview](#-overview)
- [Technology Stack](#-technology-stack)
- [Project Structure](#-project-structure)
- [Pages](#-pages)
- [Components](#-components)
- [Hooks](#-hooks)
- [State Management](#-state-management)
- [Styling](#-styling)
- [Development](#-development)
- [Building](#-building)

---

## 🌟 Overview

The frontend is a **React 18** application built with **TypeScript** and **Vite**, featuring a neo-brutalist UI design. It provides an engaging learning experience with:

- Beautiful math rendering using **KaTeX**
- Smooth animations with **GSAP** and **Motion**
- Responsive design for all devices
- Multi-language support (EN, BM, ZH)

---

## 🛠 Technology Stack

### Core
| Package | Version | Purpose |
|---------|---------|---------|
| React | 18.3.1 | UI framework |
| TypeScript | 5.8.3 | Type safety |
| Vite | 5.4.19 | Build tool & dev server |
| React Router | 6.30.1 | Client-side routing |

### UI & Styling
| Package | Version | Purpose |
|---------|---------|---------|
| TailwindCSS | 3.4.17 | Utility-first CSS |
| shadcn/ui | - | Component library (Radix-based) |
| Lucide React | 0.462.0 | Icon library |
| class-variance-authority | 0.7.1 | Component variants |
| tailwind-merge | 2.6.0 | Class merging |

### Data & State
| Package | Version | Purpose |
|---------|---------|---------|
| TanStack Query | 5.90.12 | Server state management |
| React Hook Form | 7.61.1 | Form handling |
| Zod | 3.25.76 | Schema validation |

### Authentication
| Package | Version | Purpose |
|---------|---------|---------|
| Clerk React | 5.58.1 | Authentication & user management |

### Animations
| Package | Version | Purpose |
|---------|---------|---------|
| GSAP | 3.13.0 | Professional animations |
| Motion | 12.23.24 | Animation library |

### Math & Charts
| Package | Version | Purpose |
|---------|---------|---------|
| KaTeX | 0.16.27 | LaTeX math rendering |
| Recharts | 2.15.4 | Data visualization |

---

## 📁 Project Structure

```
frontend/
├── src/
│   ├── components/          # Reusable components
│   │   ├── ui/              # shadcn/ui components (49 items)
│   │   ├── Aurora.tsx       # Background animation
│   │   ├── AuthLayout.tsx   # Auth page wrapper
│   │   ├── Badge.tsx        # Achievement badges
│   │   ├── BubbleMenu.tsx   # Interactive menu
│   │   ├── DailyQuestion.tsx# Daily quiz component
│   │   ├── DashboardSkeleton.tsx # Loading states
│   │   ├── LanguageSelector.tsx  # Multi-language
│   │   ├── Leaderboard.tsx  # Rankings display
│   │   ├── MathText.tsx     # LaTeX rendering
│   │   ├── ProtectedRoute.tsx    # Auth guard
│   │   └── ...
│   │
│   ├── pages/               # Route pages (16)
│   │   ├── Index.tsx        # Landing page
│   │   ├── Dashboard.tsx    # Main dashboard
│   │   ├── SignIn.tsx       # Login
│   │   ├── SignUp.tsx       # Registration
│   │   ├── GenerateQuiz.tsx # Quiz configuration
│   │   ├── TakeQuiz.tsx     # Quiz interface
│   │   ├── QuizResult.tsx   # Results & feedback
│   │   ├── Chat.tsx         # AI tutor chat
│   │   ├── Progress.tsx     # Analytics
│   │   └── ...
│   │
│   ├── hooks/               # Custom hooks (8)
│   │   ├── useAuth.ts       # Authentication
│   │   ├── useChatbot.ts    # AI chat interface
│   │   ├── useDashboardData.ts # Dashboard data
│   │   ├── useQuizGeneration.ts # Quiz API
│   │   ├── useProgressData.ts   # Analytics data
│   │   ├── useLeaderboardData.ts # Rankings
│   │   └── ...
│   │
│   ├── types/               # TypeScript definitions
│   │   └── dashboard.ts     # Dashboard types
│   │
│   ├── utils/               # Utility functions
│   │   └── api.ts           # API client
│   │
│   ├── lib/                 # Library configs
│   │   └── utils.ts         # Class utilities
│   │
│   ├── App.tsx              # Root component & routing
│   ├── main.tsx             # Application entry
│   ├── index.css            # Global styles
│   └── App.css              # App-specific styles
│
├── public/                  # Static assets
├── index.html               # HTML template
├── package.json             # Dependencies
├── tailwind.config.ts       # Tailwind configuration
├── vite.config.ts           # Vite configuration
├── tsconfig.json            # TypeScript config
├── vercel.json              # Vercel deployment
└── components.json          # shadcn/ui config
```

---

## 📄 Pages

### Public Routes
| Page | Path | Description |
|------|------|-------------|
| **Index** | `/` | Landing page with language selection |
| **SignIn** | `/sign-in` | User login |
| **SignUp** | `/sign-up` | User registration |
| **ForgotPassword** | `/forgot-password` | Password recovery |
| **SSOCallback** | `/sso-callback` | OAuth callback handler |

### Protected Routes
| Page | Path | Description |
|------|------|-------------|
| **Dashboard** | `/dashboard` | Main user dashboard with stats, badges, leaderboard |
| **GenerateQuiz** | `/generate-quiz` | Configure and generate AI quizzes |
| **TakeQuiz** | `/quiz/generated/:quizId` | Take generated quiz |
| **QuizResult** | `/quiz/result/:quizId` | View results with AI feedback |
| **CustomQuiz** | `/custom-quiz` | Custom quiz configuration |
| **Chat** | `/chat` | AI math tutor chatbot |
| **Progress** | `/progress` | Detailed analytics and history |
| **Lesson** | `/lesson/:id` | Learning content |
| **Quiz** | `/quiz/:id` | Standard quiz |
| **Feedback** | `/feedback/:id` | Quiz feedback |

> All routes support language prefix (e.g., `/ms/dashboard` for Bahasa Melayu)

---

## 🧩 Components

### Core Components
| Component | Description |
|-----------|-------------|
| `ProtectedRoute` | Route guard requiring authentication |
| `AuthLayout` | Wrapper for auth pages with styling |
| `DashboardSkeleton` | Loading skeleton for dashboard |
| `DashboardError` | Error state component |

### Feature Components
| Component | Description |
|-----------|-------------|
| `DailyQuestion` | Daily quiz challenge widget |
| `Leaderboard` | Global rankings display |
| `Badge` | Achievement badge display |
| `LanguageSelector` | Multi-language picker |
| `LanguageSwitcher` | Language toggle button |

### Math Components
| Component | Description |
|-----------|-------------|
| `MathText` | Renders LaTeX expressions using KaTeX |
| `MathMessage` | Chat message with math support |

### Visual Effects
| Component | Description |
|-----------|-------------|
| `Aurora` | Animated background effect |
| `Galaxy` | Space-themed background |
| `DarkVeil` | Dark overlay effect |
| `SpotlightCard` | Interactive card with spotlight |
| `TextCursor` | Custom cursor animation |
| `TargetCursor` | Target-style cursor |
| `CardSwap` | Card flip animation |
| `BubbleMenu` | Floating bubble menu |

### UI Library (shadcn/ui)
49 pre-built accessible components including:
- Accordion, Alert, Avatar, Badge
- Button, Card, Checkbox, Dialog
- Dropdown, Form, Input, Label
- Navigation, Popover, Progress
- Select, Tabs, Toast, Tooltip
- And more...

---

## 🪝 Hooks

| Hook | Purpose |
|------|---------|
| `useAuth` | User authentication state and methods |
| `useChatbot` | AI chat interface with streaming support |
| `useDashboardData` | Fetch dashboard stats, badges, streaks |
| `useQuizGeneration` | Generate quizzes and submit answers |
| `useProgressData` | Fetch quiz history and analytics |
| `useLeaderboardData` | Fetch global rankings |
| `useMobile` | Responsive breakpoint detection |
| `useToast` | Toast notification system |

---

## 📊 State Management

### Server State (TanStack Query)
```typescript
// Example: Dashboard data fetching
const { data, isLoading, error } = useQuery({
  queryKey: ['dashboard', userId],
  queryFn: () => fetchDashboardData(userId),
});
```

### Form State (React Hook Form + Zod)
```typescript
// Example: Quiz configuration form
const form = useForm<QuizConfig>({
  resolver: zodResolver(quizConfigSchema),
  defaultValues: { difficulty: 'medium', questionCount: 10 }
});
```

### Authentication (Clerk)
```typescript
// Example: Protected access
const { isSignedIn, user, getToken } = useAuth();
```

---

## 🎨 Styling

### Design System
The application uses a **neo-brutalist** design with:
- Bold borders and shadows
- Light pastel backgrounds
- Playful typography
- Micro-animations

### Tailwind Configuration
Custom theme extensions in `tailwind.config.ts`:
- Custom color palette
- Typography plugin for prose
- Animation utilities
- Responsive breakpoints

### CSS Structure
```
├── index.css          # Global styles, CSS variables
├── App.css            # App-level styles
├── components/
│   ├── Aurora.css     # Aurora animation styles
│   ├── BubbleMenu.css # Bubble menu styles
│   ├── Galaxy.css     # Galaxy effect styles
│   ├── SpotlightCard.css
│   ├── TextCursor.css
│   └── TargetCursor.css
```

---

## 🔧 Development

### Prerequisites
- Node.js 18+
- npm, yarn, or bun

### Install Dependencies
```bash
npm install
# or
bun install
```

### Start Development Server
```bash
npm run dev
# or
bun dev
```
Access at: http://localhost:8080

### Environment Variables
Create `.env` file:
```env
VITE_CLERK_PUBLISHABLE_KEY=pk_test_your_key
VITE_API_URL=http://localhost:8000
```

### Linting
```bash
npm run lint
```

---

## 🏗 Building

### Production Build
```bash
npm run build
```
Output: `dist/` directory

### Development Build
```bash
npm run build:dev
```

### Preview Production Build
```bash
npm run preview
```

---

## 📦 Deployment (Vercel)

1. Connect GitHub repository
2. Set root directory: `frontend`
3. Build command: `npm run build`
4. Output directory: `dist`
5. Add environment variables
6. Deploy

### Vercel Configuration (`vercel.json`)
```json
{
  "rewrites": [
    { "source": "/(.*)", "destination": "/" }
  ]
}
```

---

## 📚 Key Files

| File | Description |
|------|-------------|
| `App.tsx` | Root component with routing configuration |
| `main.tsx` | Application entry point with providers |
| `vite.config.ts` | Vite build configuration |
| `tailwind.config.ts` | Tailwind theme and plugins |
| `components.json` | shadcn/ui component configuration |

---

<div align="center">

**Part of SparkLearn SDG4 Platform**

</div>
