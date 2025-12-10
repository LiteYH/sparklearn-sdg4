# Dashboard Real Data Integration Plan

## Overview
This document outlines the plan to integrate real Supabase data into the Dashboard component, replacing the current hardcoded mock data with live database information.

---

## Current State Analysis

### Database Schema (Supabase Tables)
Based on your `database_schema.sql`, you have the following tables:

1. **users** - User profiles and statistics
   - `id`, `clerk_id`, `username`, `email`
   - `total_points`, `current_streak`, `longest_streak`
   - `last_daily_quiz_date`
   - `created_at`, `updated_at`

2. **quiz_results** - Quiz completion records
   - `id`, `user_id`, `quiz_type` (daily/regular)
   - `difficulty` (easy/medium/hard)
   - `total_questions`, `correct_answers`, `score`, `accuracy`
   - `time_taken`, `completed_at`

3. **user_badges** - User earned badges
   - `id`, `user_id`, `badge_id`
   - `earned_at`

4. **badges** - Badge definitions
   - `id`, `name`, `description`, `badge_type`
   - `requirement`, `icon_url`

5. **ai_personalization** - AI recommendations
   - `id`, `user_id`, `summary`
   - `weak_areas`, `strong_areas`
   - `recommended_difficulty`, `specific_recommendations`

6. **user_preferences** - User settings
   - `id`, `user_id`
   - `preferred_difficulty`, `preferred_questions_count`
   - `daily_reminder_enabled`

### Current Dashboard (Mock Data)
The `Dashboard.tsx` currently displays:
- **Total Points**: Hardcoded as `450`
- **Day Streak**: Hardcoded as `7 days`
- **Lessons Completed**: Hardcoded as `12`
- **Level Progress**: Static calculation `450/1000` points
- **Badges**: 6 mock badges with fixed earned states
- **Lessons**: 6 hardcoded lesson cards with static progress

### Existing Backend APIs
Your backend already has several working endpoints:

1. **User Routes** (`/api/v1/users`)
   - `GET /me` - Get current user profile
   - `PUT /me` - Update user profile
   - `GET /me/stats` - Get user statistics
   - `GET /me/preferences` - Get user preferences

2. **Quiz Routes** (`/api/v1/quizzes`)
   - `POST /results` - Submit quiz results
   - `GET /results/history` - Get quiz history
   - `GET /results/stats` - Get quiz statistics

3. **Badge Routes** (`/api/v1/badges`)
   - `GET /` - Get all available badges
   - `GET /earned` - Get user's earned badges
   - `GET /progress` - Get badge progress

4. **Leaderboard Routes** (`/api/v1/leaderboard`)
   - `GET /global` - Get global rankings
   - `GET /rank/me` - Get current user's rank

---

## Implementation Plan

### Phase 1: Backend API Enhancements

#### 1.1 Create Dashboard Stats Endpoint
**New Endpoint**: `GET /api/v1/users/me/dashboard`

**Purpose**: Aggregate all dashboard data in a single API call for performance

**Response Schema**:
```typescript
{
  user: {
    id: string;
    username: string;
    email: string;
    total_points: number;
    current_streak: number;
    longest_streak: number;
    created_at: string;
  },
  stats: {
    total_quizzes: number;
    total_daily_quizzes: number;
    total_regular_quizzes: number;
    average_accuracy: number;
    total_correct_answers: number;
    best_streak: number;
    current_level: number;
    points_to_next_level: number;
    total_study_time: number; // in seconds
  },
  badges: {
    total_earned: number;
    total_available: number;
    earned_badges: Array<{
      id: string;
      name: string;
      description: string;
      badge_type: string;
      icon_url: string;
      earned_at: string;
    }>;
    available_badges: Array<{
      id: string;
      name: string;
      description: string;
      badge_type: string;
      icon_url: string;
      progress?: number; // percentage to earning
    }>;
  },
  recent_quizzes: Array<{
    id: string;
    quiz_type: string;
    difficulty: string;
    score: number;
    accuracy: number;
    completed_at: string;
  }>;
  recommendations: {
    recommended_difficulty: string;
    weak_areas: string[];
    strong_areas: string[];
    specific_recommendations: string;
  } | null;
}
```

**Implementation Steps**:
1. Create new endpoint in `backend/app/api/routes/users.py`
2. Add method in `UserService` to aggregate dashboard data
3. Use existing service methods to fetch related data
4. Calculate level based on total_points (e.g., every 100 points = 1 level)

#### 1.2 Enhance Quiz Stats Endpoint
**Current**: `GET /api/v1/quizzes/results/stats`

**Enhancements**:
- Add total study time calculation (sum of `time_taken`)
- Add quiz completion counts by difficulty
- Add recent performance trend (last 5-10 quizzes)
- Add time-based analytics (quizzes this week/month)

#### 1.3 Badge Progress Calculation
**Current**: `GET /api/v1/badges/progress`

**Enhancements**:
- Calculate actual progress percentage for unearned badges
- Add "closest to earning" badge recommendation
- Include requirement details in response

---

### Phase 2: Frontend Data Integration

#### 2.1 Create Dashboard Data Hook
**New File**: `frontend/src/hooks/useDashboardData.ts`

**Purpose**: Custom React hook to fetch and manage dashboard data

**Features**:
- Fetch aggregated dashboard data
- Handle loading and error states
- Implement caching with React Query or SWR
- Auto-refresh on focus/interval
- Optimistic updates for user actions

**Implementation**:
```typescript
export const useDashboardData = () => {
  const [data, setData] = useState<DashboardData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  
  // Fetch logic
  // Cache management
  // Error handling
  
  return { data, loading, error, refetch };
};
```

#### 2.2 Create Dashboard Types
**New File**: `frontend/src/types/dashboard.ts`

**Purpose**: TypeScript interfaces for dashboard data

**Types to Define**:
- `DashboardData`
- `UserStats`
- `BadgeData`
- `RecentQuiz`
- `Recommendations`

#### 2.3 Update Dashboard Component
**File**: `frontend/src/pages/Dashboard.tsx`

**Changes**:

1. **Replace Mock Data with Real Data**:
   - Use `useDashboardData()` hook
   - Display loading skeleton while fetching
   - Handle error states gracefully

2. **Dynamic Stats Cards**:
   ```tsx
   // Replace hardcoded values
   <p className="text-3xl font-bold">{data.user.total_points}</p>
   <p className="text-3xl font-bold">{data.user.current_streak} days</p>
   <p className="text-3xl font-bold">{data.stats.total_quizzes}</p>
   ```

3. **Dynamic Progress Bar**:
   ```tsx
   <ProgressBar 
     value={data.user.total_points} 
     max={data.stats.current_level * 100 + 100} 
     variant="primary" 
   />
   <p className="text-sm text-gray-300 text-center">
     {data.stats.points_to_next_level} more points to reach Level {data.stats.current_level + 1}!
   </p>
   ```

4. **Dynamic Badges Display**:
   ```tsx
   {data.badges.earned_badges.map((badge) => (
     <BadgeComponent
       key={badge.id}
       type={mapBadgeTypeToComponent(badge.badge_type)}
       earned={true}
       size="lg"
       tooltip={badge.description}
     />
   ))}
   {data.badges.available_badges.slice(0, 3).map((badge) => (
     <BadgeComponent
       key={badge.id}
       type={mapBadgeTypeToComponent(badge.badge_type)}
       earned={false}
       size="lg"
       tooltip={badge.description}
       progress={badge.progress}
     />
   ))}
   ```

5. **Add Loading State**:
   ```tsx
   if (loading) {
     return <DashboardSkeleton />;
   }
   
   if (error) {
     return <ErrorDisplay message={error} />;
   }
   ```

#### 2.4 Create Skeleton Components
**New File**: `frontend/src/components/DashboardSkeleton.tsx`

**Purpose**: Loading placeholders while data is fetching

**Components**:
- `StatCardSkeleton`
- `BadgesSkeleton`
- `ProgressBarSkeleton`

---

### Phase 3: Lessons Integration (Future Enhancement)

#### 3.1 Database Changes Required
**Note**: Currently, lessons are hardcoded. To make them dynamic, we need:

**New Table**: `lessons`
```sql
CREATE TABLE lessons (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  title TEXT NOT NULL,
  description TEXT NOT NULL,
  duration TEXT NOT NULL,
  difficulty TEXT CHECK (difficulty IN ('beginner', 'intermediate', 'advanced')),
  category TEXT, -- e.g., 'mathematics', 'english', 'science'
  content JSONB, -- lesson content structure
  order_index INTEGER,
  is_published BOOLEAN DEFAULT true,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);
```

**New Table**: `user_lesson_progress`
```sql
CREATE TABLE user_lesson_progress (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID REFERENCES users(id) ON DELETE CASCADE,
  lesson_id UUID REFERENCES lessons(id) ON DELETE CASCADE,
  progress INTEGER DEFAULT 0, -- percentage 0-100
  completed BOOLEAN DEFAULT false,
  last_accessed TIMESTAMP WITH TIME ZONE,
  completed_at TIMESTAMP WITH TIME ZONE,
  UNIQUE(user_id, lesson_id)
);
```

#### 3.2 Lessons API Endpoints
**New Routes**: `/api/v1/lessons`

- `GET /` - List all published lessons
- `GET /:id` - Get lesson details
- `GET /:id/progress` - Get user's progress for a lesson
- `PUT /:id/progress` - Update lesson progress
- `GET /recommended` - Get AI-recommended lessons based on weak areas

#### 3.3 Frontend Lessons Integration
- Fetch lessons from API instead of hardcoded array
- Display actual user progress from database
- Update progress when user completes lesson sections
- Show recommended lessons based on AI personalization data

---

### Phase 4: Real-time Updates & Optimizations

#### 4.1 Implement Real-time Subscriptions
**Using Supabase Realtime**:
- Subscribe to user table changes
- Subscribe to quiz_results inserts
- Subscribe to user_badges changes
- Update dashboard in real-time without refresh

#### 4.2 Caching Strategy
**Options**:
1. **React Query** (Recommended):
   - Automatic background refetching
   - Cache invalidation
   - Optimistic updates
   - Better developer experience

2. **SWR (Stale-While-Revalidate)**:
   - Lightweight alternative
   - Similar features to React Query

**Implementation**:
```typescript
// Install: npm install @tanstack/react-query
import { useQuery } from '@tanstack/react-query';

export const useDashboardData = () => {
  return useQuery({
    queryKey: ['dashboard'],
    queryFn: fetchDashboardData,
    staleTime: 1000 * 60 * 5, // 5 minutes
    refetchOnWindowFocus: true,
  });
};
```

#### 4.3 Performance Optimizations
- Lazy load lesson cards
- Paginate quiz history
- Cache badge icons
- Debounce search/filter operations
- Use React.memo for static components

---

## Data Mapping Reference

### Badge Type Mapping
Map database `badge_type` to Dashboard component types:
```typescript
const badgeTypeMap = {
  'streak': 'streak',
  'accuracy': 'trophy',
  'completion': 'star',
  'milestone': 'crown',
};
```

### Level Calculation
```typescript
const calculateLevel = (totalPoints: number) => {
  return Math.floor(totalPoints / 100) + 1;
};

const calculatePointsToNextLevel = (totalPoints: number) => {
  const currentLevel = calculateLevel(totalPoints);
  const nextLevelPoints = currentLevel * 100;
  return nextLevelPoints - totalPoints;
};
```

### Difficulty Color Coding
```typescript
const difficultyColors = {
  'easy': 'text-green-400 bg-green-500/20',
  'medium': 'text-yellow-400 bg-yellow-500/20',
  'hard': 'text-red-400 bg-red-500/20',
};
```

---

## API Integration Example

### Current Auth Flow
1. User signs in via Clerk
2. JWT token stored in cookies/localStorage
3. Token sent in Authorization header: `Bearer <token>`
4. Backend validates token and extracts `clerk_id`
5. User data fetched from Supabase using `clerk_id`

### Dashboard Data Fetch Flow
```typescript
// frontend/src/hooks/useDashboardData.ts
const fetchDashboardData = async (): Promise<DashboardData> => {
  const token = await getToken(); // Clerk token
  
  const response = await fetch('http://localhost:8000/api/v1/users/me/dashboard', {
    headers: {
      'Authorization': `Bearer ${token}`,
      'Content-Type': 'application/json',
    },
  });
  
  if (!response.ok) {
    throw new Error('Failed to fetch dashboard data');
  }
  
  return response.json();
};
```

---

## Testing Plan

### Backend Tests
1. Test dashboard endpoint returns correct data structure
2. Test with user having no quiz history
3. Test with user having no badges
4. Test level calculation logic
5. Test badge progress calculations

### Frontend Tests
1. Test loading states display correctly
2. Test error handling
3. Test data updates after quiz completion
4. Test badge display with various earned states
5. Test responsive design with real data

### Integration Tests
1. End-to-end test: Sign in → View Dashboard → Complete Quiz → See Updated Stats
2. Test real-time updates
3. Test cache invalidation
4. Test concurrent user actions

---

## Migration Steps

### Step 1: Backend Development (Day 1-2)
1. ✅ Create `/api/v1/users/me/dashboard` endpoint
2. ✅ Implement dashboard data aggregation in UserService
3. ✅ Add level calculation logic
4. ✅ Test endpoint with Postman/curl
5. ✅ Write unit tests

### Step 2: Frontend Setup (Day 2-3)
1. ✅ Install React Query: `npm install @tanstack/react-query`
2. ✅ Create TypeScript types in `types/dashboard.ts`
3. ✅ Create `useDashboardData` hook
4. ✅ Create loading skeleton components
5. ✅ Test API integration

### Step 3: Dashboard Integration (Day 3-4)
1. ✅ Replace mock data with real data in Dashboard.tsx
2. ✅ Implement loading states
3. ✅ Implement error handling
4. ✅ Test with different user states (new user, active user, etc.)
5. ✅ Update styling as needed

### Step 4: Polish & Optimization (Day 4-5)
1. ✅ Add real-time subscriptions
2. ✅ Optimize API calls
3. ✅ Add error boundaries
4. ✅ Performance testing
5. ✅ User acceptance testing

### Step 5: Lessons (Future - Optional)
1. ⏳ Create lessons database tables
2. ⏳ Seed initial lesson data
3. ⏳ Create lessons API endpoints
4. ⏳ Integrate lessons in Dashboard
5. ⏳ Add lesson progress tracking

---

## Environment Variables Required

Ensure these are set in `.env` files:

**Backend** (`.env`):
```env
SUPABASE_URL=your_supabase_url
SUPABASE_KEY=your_supabase_service_role_key
CLERK_PUBLISHABLE_KEY=your_clerk_publishable_key
CLERK_SECRET_KEY=your_clerk_secret_key
```

**Frontend** (`.env`):
```env
VITE_API_URL=http://localhost:8000
VITE_CLERK_PUBLISHABLE_KEY=your_clerk_publishable_key
```

---

## Potential Issues & Solutions

### Issue 1: New Users with No Data
**Problem**: Dashboard shows empty/zero stats for new users
**Solution**: 
- Implement onboarding flow
- Show helpful messages for empty states
- Suggest taking first quiz

### Issue 2: Performance with Large Quiz History
**Problem**: Fetching all quiz results is slow
**Solution**: 
- Paginate quiz history
- Only fetch recent quizzes for dashboard
- Use database indexes

### Issue 3: Badge Icons Missing
**Problem**: `icon_url` may be null in database
**Solution**: 
- Provide default icons
- Create icon mapping based on badge_type
- Store icons in public folder

### Issue 4: Stale Data After Quiz Completion
**Problem**: Dashboard doesn't update immediately after quiz
**Solution**: 
- Invalidate React Query cache after quiz submission
- Implement optimistic updates
- Use Supabase realtime subscriptions

---

## Success Metrics

After implementation, verify:
- ✅ Dashboard loads within 2 seconds
- ✅ Real user data displays correctly
- ✅ Stats update after quiz completion
- ✅ Loading states provide good UX
- ✅ Error handling works gracefully
- ✅ No console errors
- ✅ Mobile responsive
- ✅ Accessible (keyboard navigation, screen readers)

---

## Next Steps After Review

1. **Review this plan** and provide feedback
2. **Confirm API endpoint structure** matches your needs
3. **Prioritize features** (what's must-have vs nice-to-have)
4. **Approve migration schedule** 
5. **Begin implementation** starting with backend

---

## Questions for Consideration

1. Should we implement lessons integration now or later?
2. Do you want real-time updates or is manual refresh acceptable?
3. What should happen for brand new users with no quiz history?
4. Do you have existing badge data in the database, or should we seed some?
5. Should we add analytics tracking for user engagement?
6. What's the priority: functionality first or polish first?

---

**Document Version**: 1.0  
**Created**: December 10, 2025  
**Status**: Awaiting Review  
**Next Action**: Review and approve plan before implementation
