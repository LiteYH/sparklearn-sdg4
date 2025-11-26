# SparkLearn SDG4 - Frontend

React + TypeScript frontend for the SparkLearn SDG4 quality education platform.

## Tech Stack

- **Framework**: React 18 with TypeScript
- **Build Tool**: Vite
- **Styling**: Tailwind CSS
- **UI Components**: shadcn/ui
- **Package Manager**: Bun (with npm fallback)
- **Routing**: React Router

## Project Structure

```
frontend/
├── src/
│   ├── assets/            # Static assets (images, fonts, etc.)
│   ├── components/        # Reusable React components
│   │   ├── ui/            # shadcn/ui components
│   │   ├── Badge.tsx
│   │   ├── LanguageSelector.tsx
│   │   ├── LessonCard.tsx
│   │   └── ProgressBar.tsx
│   ├── hooks/             # Custom React hooks
│   ├── lib/               # Utility functions
│   ├── pages/             # Page components
│   │   ├── Chat.tsx
│   │   ├── Dashboard.tsx
│   │   ├── Feedback.tsx
│   │   ├── Index.tsx
│   │   ├── Lesson.tsx
│   │   ├── NotFound.tsx
│   │   ├── Progress.tsx
│   │   └── Quiz.tsx
│   ├── App.tsx            # Main application component
│   ├── App.css            # Application styles
│   ├── index.css          # Global styles
│   └── main.tsx           # Application entry point
├── public/                # Public static files
├── index.html             # HTML template
├── vite.config.ts         # Vite configuration
├── tailwind.config.ts     # Tailwind CSS configuration
├── tsconfig.json          # TypeScript configuration
└── package.json           # Dependencies and scripts
```

## Getting Started

### Prerequisites

- Node.js 18+ or Bun runtime
- npm, yarn, pnpm, or bun package manager

### Installation

1. Install dependencies:

Using npm:
```bash
npm install
```

Using bun:
```bash
bun install
```

### Development

Start the development server:

Using npm:
```bash
npm run dev
```

Using bun:
```bash
bun dev
```

The application will be available at `http://localhost:5173`

### Building for Production

Build the application:

Using npm:
```bash
npm run build
```

Using bun:
```bash
bun run build
```

Preview the production build:
```bash
npm run preview
# or
bun preview
```

## Available Scripts

- `dev` - Start development server
- `build` - Build for production
- `preview` - Preview production build
- `lint` - Run ESLint

## API Integration

The frontend connects to the FastAPI backend. Update the API base URL in your configuration:

```typescript
// Example: src/config/api.ts
export const API_BASE_URL = process.env.VITE_API_URL || 'http://localhost:8000/api/v1';
```

Create a `.env` file for environment variables:
```env
VITE_API_URL=http://localhost:8000/api/v1
```

## Component Library

This project uses [shadcn/ui](https://ui.shadcn.com/) for UI components. To add new components:

```bash
npx shadcn@latest add [component-name]
```

## Styling

Tailwind CSS is configured for styling. Custom theme settings can be modified in `tailwind.config.ts`.

## TypeScript

This project is built with TypeScript for type safety. Configuration is in:
- `tsconfig.json` - Base TypeScript config
- `tsconfig.app.json` - App-specific config
- `tsconfig.node.json` - Vite/Node config

## License

See the main project README for license information.
