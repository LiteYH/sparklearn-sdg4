# Badge Design and Real Data Integration

## Overview
This document describes the badge system implementation and how real data is displayed in the Dashboard and Progress pages.

## Available Badges (from database_schema.sql)

### 🔥 Streak Badges (Flame Icon)
1. **Getting Started** - Complete your first 3-day streak
   - Requirement: `{"streak_days": 3}`
2. **Week Warrior** - Maintain a 7-day streak
   - Requirement: `{"streak_days": 7}`
3. **Month Master** - Achieve a 30-day streak
   - Requirement: `{"streak_days": 30}`
4. **Century Club** - Reach an incredible 100-day streak
   - Requirement: `{"streak_days": 100}`

### 🏆 Accuracy Badges (Trophy Icon)
1. **Sharp Shooter** - Score 80%+ accuracy in 5 quizzes
   - Requirement: `{"min_accuracy": 80, "min_quizzes": 5}`
2. **Perfect Score** - Get 100% on any quiz
   - Requirement: `{"min_accuracy": 100, "min_quizzes": 1}`
3. **Consistency King** - Maintain 90%+ accuracy in 10 quizzes
   - Requirement: `{"min_accuracy": 90, "min_quizzes": 10}`

### ⭐ Completion Badges (Star Icon)
1. **First Steps** - Complete your first quiz
   - Requirement: `{"total_quizzes": 1}`
2. **Quiz Enthusiast** - Complete 10 quizzes
   - Requirement: `{"total_quizzes": 10}`
3. **Quiz Master** - Complete 50 quizzes
   - Requirement: `{"total_quizzes": 50}`
4. **Quiz Legend** - Complete 100 quizzes
   - Requirement: `{"total_quizzes": 100}`

### 👑 Milestone Badges (Crown Icon)
1. **Point Pioneer** - Reach 100 points
   - Requirement: `{"total_points": 100}`
2. **Point Prodigy** - Reach 1,000 points
   - Requirement: `{"total_points": 1000}`
3. **Point Legend** - Reach 10,000 points
   - Requirement: `{"total_points": 10000}`

## Badge Icon Mapping

The system automatically maps badge types to appropriate icons:

```typescript
Badge Type -> Icon Component
------------------------
'streak'     -> 🔥 Flame (Streak badges)
'accuracy'   -> 🏆 Trophy (Accuracy badges)
'completion' -> ⭐ Star (Completion badges)
'milestone'  -> 👑 Crown (Milestone badges)
```

Additional icons available for future use:
- 📚 Book (`'book'`)
- 💡 Lightbulb (`'lightbulb'`)

## Dashboard Badge Display

### Earned Badges Section
- Shows all badges the user has earned
- Displays badge name, description, and earned date
- Badges have a gradient background (purple to pink)
- Badges show a checkmark and pulse animation
- Sorted by earned date (most recent first)

### Available Badges Section
- Shows up to 6 unearned badges
- Displays badge name, description
- Shows progress bar with percentage toward earning
- Grayed out appearance to indicate not yet earned
- "View all X more badges" button if more than 6 available

## Progress Page Badge Display

### All Achievements View
Shows comprehensive badge information:

1. **Earned Badges**
   - Full list of all earned badges
   - Larger badge icons (size="lg")
   - Earned date displayed
   - Purple/pink gradient background

2. **Available Badges**
   - Full list of all available (unearned) badges
   - Progress tracking with percentage
   - Visual progress bar
   - Gray background to distinguish from earned badges

## Real Data Integration

### Data Sources
All data is fetched from the backend API endpoint: `GET /api/v1/users/me/dashboard`

### Dashboard Data Structure
```typescript
{
  user: {
    total_points: number,
    current_streak: number,
    longest_streak: number
  },
  stats: {
    total_quizzes: number,
    average_accuracy: number,
    total_correct_answers: number,
    current_level: number,
    points_to_next_level: number,
    total_study_time: number,
    accuracy_by_difficulty: {
      easy: number,
      medium: number,
      hard: number
    }
  },
  badges: {
    total_earned: number,
    total_available: number,
    earned_badges: Array<{
      id: string,
      name: string,
      description: string,
      badge_type: 'streak' | 'accuracy' | 'completion' | 'milestone',
      icon_url: string | null,
      earned_at: string
    }>,
    available_badges: Array<{
      id: string,
      name: string,
      description: string,
      badge_type: 'streak' | 'accuracy' | 'completion' | 'milestone',
      icon_url: string | null,
      progress: number // 0-100 percentage
    }>
  },
  recent_quizzes: Array<{
    id: string,
    quiz_type: 'daily' | 'regular',
    difficulty: 'easy' | 'medium' | 'hard',
    score: number,
    accuracy: number,
    completed_at: string
  }>,
  recommendations: {
    recommended_difficulty: string,
    weak_areas: string[],
    strong_areas: string[],
    specific_recommendations: string | null
  } | null
}
```

## Progress Page Features

### Weekly Activity Chart
- Shows quiz completion for the last 7 days
- Calculated from `recent_quizzes` data
- Bar chart visualization with purple/pink gradient

### Performance by Difficulty
- Shows accuracy percentage for easy, medium, and hard quizzes
- Color-coded progress bars:
  - 🟢 Green for easy
  - 🟡 Yellow for medium
  - 🔴 Red for hard

### Statistics Cards
- Total Points
- Current Streak
- Total Achievements (earned/total)
- Average Accuracy

### Recent Quizzes
- Lists recent quiz attempts
- Shows difficulty level, quiz type
- Displays accuracy and score
- Timestamp of completion

## Backend Badge Service

### Badge Progress Calculation
The backend calculates progress toward unearned badges:

- **Streak badges**: `(current_streak / required_streak) * 100`
- **Completion badges**: `(total_quizzes / required_quizzes) * 100`
- **Milestone badges**: `(total_points / required_points) * 100`
- **Accuracy badges**: Based on average accuracy of recent quizzes

### Automatic Badge Awarding
Badges are automatically checked and awarded after:
- Completing a quiz
- Daily streak updates
- Point milestones reached

## Visual Design

### Badge States

**Earned Badge:**
- Gradient background (orange → pink → purple)
- White icon with drop shadow
- Pulse/glow animation
- Green checkmark indicator
- Border glow effect

**Unearned Badge:**
- Gray/neutral background
- Gray icon (no glow)
- No animation
- Optional progress bar

### Color Scheme
- **Earned**: Purple/Pink/Orange gradient
- **Available**: Gray/Neutral tones
- **Progress bars**: Purple to Pink gradient
- **Background**: Dark with backdrop blur

## Implementation Files

### Frontend
- `frontend/src/pages/Dashboard.tsx` - Dashboard with real badge data
- `frontend/src/pages/Progress.tsx` - Progress page with all badges
- `frontend/src/hooks/useDashboardData.ts` - Dashboard data fetching hook
- `frontend/src/hooks/useProgressData.ts` - Progress data fetching hook
- `frontend/src/types/dashboard.ts` - Badge type definitions and mappings
- `frontend/src/components/Badge.tsx` - Badge component with visual states

### Backend
- `backend/app/services/badge_service.py` - Badge business logic
- `backend/app/api/routes/badges.py` - Badge API endpoints
- `backend/app/services/user_service.py` - User dashboard data aggregation
- `backend/app/schemas/badge.py` - Badge data schemas
- `database_schema.sql` - Badge definitions and requirements

## Notes

- All data is real - no mocked data in Dashboard or Progress pages
- Badge progress is automatically calculated based on user activity
- Badges are awarded automatically when requirements are met
- The system supports adding new badge types easily
- Icon mapping is flexible and can be extended
