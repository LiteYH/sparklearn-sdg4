-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- 1. Users Table
CREATE TABLE users (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    clerk_id TEXT UNIQUE NOT NULL,
    username TEXT NOT NULL,
    email TEXT NOT NULL,
    total_points INTEGER DEFAULT 0,
    current_streak INTEGER DEFAULT 0,
    longest_streak INTEGER DEFAULT 0,
    last_daily_quiz_date DATE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 2. Quiz Results Table
CREATE TABLE quiz_results (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    quiz_type TEXT NOT NULL CHECK (quiz_type IN ('daily', 'regular')),
    difficulty TEXT NOT NULL CHECK (difficulty IN ('easy', 'medium', 'hard')),
    total_questions INTEGER NOT NULL,
    correct_answers INTEGER NOT NULL,
    score INTEGER NOT NULL,
    accuracy FLOAT NOT NULL,
    time_taken INTEGER,
    completed_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 3. AI Personalization Table
CREATE TABLE ai_personalization (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID UNIQUE NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    summary TEXT NOT NULL,
    weak_areas JSONB DEFAULT '[]'::jsonb,
    strong_areas JSONB DEFAULT '[]'::jsonb,
    recommended_difficulty TEXT NOT NULL CHECK (recommended_difficulty IN ('easy', 'medium', 'hard')),
    specific_recommendations TEXT,
    last_quiz_result_id UUID REFERENCES quiz_results(id) ON DELETE SET NULL,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 4. Badges Table
CREATE TABLE badges (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    name TEXT NOT NULL,
    description TEXT NOT NULL,
    badge_type TEXT NOT NULL CHECK (badge_type IN ('streak', 'accuracy', 'completion', 'milestone')),
    requirement JSONB NOT NULL,
    icon_url TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 5. User Badges Table
CREATE TABLE user_badges (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    badge_id UUID NOT NULL REFERENCES badges(id) ON DELETE CASCADE,
    earned_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    UNIQUE(user_id, badge_id)
);

-- 6. User Preferences Table
CREATE TABLE user_preferences (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID UNIQUE NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    preferred_difficulty TEXT DEFAULT 'medium' CHECK (preferred_difficulty IN ('easy', 'medium', 'hard')),
    preferred_questions_count INTEGER DEFAULT 10,
    daily_reminder_enabled BOOLEAN DEFAULT true,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create Indexes for Performance
CREATE INDEX idx_users_clerk_id ON users(clerk_id);
CREATE INDEX idx_quiz_results_user_id ON quiz_results(user_id);
CREATE INDEX idx_quiz_results_completed_at ON quiz_results(completed_at);
CREATE INDEX idx_user_badges_user_id ON user_badges(user_id);
CREATE INDEX idx_ai_personalization_user_id ON ai_personalization(user_id);

-- Create Updated_at Trigger Function
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Apply Triggers
CREATE TRIGGER update_users_updated_at BEFORE UPDATE ON users
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_user_preferences_updated_at BEFORE UPDATE ON user_preferences
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_ai_personalization_updated_at BEFORE UPDATE ON ai_personalization
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- Insert Default Badges
INSERT INTO badges (name, description, badge_type, requirement) VALUES
-- Streak Badges
('Getting Started', 'Complete your first 3-day streak', 'streak', '{"streak_days": 3}'),
('Week Warrior', 'Maintain a 7-day streak', 'streak', '{"streak_days": 7}'),
('Month Master', 'Achieve a 30-day streak', 'streak', '{"streak_days": 30}'),
('Century Club', 'Reach an incredible 100-day streak', 'streak', '{"streak_days": 100}'),

-- Accuracy Badges
('Sharp Shooter', 'Score 80%+ accuracy in 5 quizzes', 'accuracy', '{"min_accuracy": 80, "min_quizzes": 5}'),
('Perfect Score', 'Get 100% on any quiz', 'accuracy', '{"min_accuracy": 100, "min_quizzes": 1}'),
('Consistency King', 'Maintain 90%+ accuracy in 10 quizzes', 'accuracy', '{"min_accuracy": 90, "min_quizzes": 10}'),

-- Completion Badges
('First Steps', 'Complete your first quiz', 'completion', '{"total_quizzes": 1}'),
('Quiz Enthusiast', 'Complete 10 quizzes', 'completion', '{"total_quizzes": 10}'),
('Quiz Master', 'Complete 50 quizzes', 'completion', '{"total_quizzes": 50}'),
('Quiz Legend', 'Complete 100 quizzes', 'completion', '{"total_quizzes": 100}'),

-- Milestone Badges
('Point Pioneer', 'Reach 100 points', 'milestone', '{"total_points": 100}'),
('Point Prodigy', 'Reach 1,000 points', 'milestone', '{"total_points": 1000}'),
('Point Legend', 'Reach 10,000 points', 'milestone', '{"total_points": 10000}');

-- Enable Row Level Security (RLS)
ALTER TABLE users ENABLE ROW LEVEL SECURITY;
ALTER TABLE quiz_results ENABLE ROW LEVEL SECURITY;
ALTER TABLE ai_personalization ENABLE ROW LEVEL SECURITY;
ALTER TABLE badges ENABLE ROW LEVEL SECURITY;
ALTER TABLE user_badges ENABLE ROW LEVEL SECURITY;
ALTER TABLE user_preferences ENABLE ROW LEVEL SECURITY;

-- RLS Policies (Users can only access their own data)
CREATE POLICY "Users can view own data" ON users
    FOR SELECT USING (auth.uid()::text = clerk_id);

CREATE POLICY "Users can update own data" ON users
    FOR UPDATE USING (auth.uid()::text = clerk_id);

CREATE POLICY "Users can view own quiz results" ON quiz_results
    FOR SELECT USING (user_id IN (SELECT id FROM users WHERE clerk_id = auth.uid()::text));

CREATE POLICY "Users can insert own quiz results" ON quiz_results
    FOR INSERT WITH CHECK (user_id IN (SELECT id FROM users WHERE clerk_id = auth.uid()::text));

CREATE POLICY "Users can view own personalization" ON ai_personalization
    FOR SELECT USING (user_id IN (SELECT id FROM users WHERE clerk_id = auth.uid()::text));

CREATE POLICY "Users can update own personalization" ON ai_personalization
    FOR ALL USING (user_id IN (SELECT id FROM users WHERE clerk_id = auth.uid()::text));

CREATE POLICY "Everyone can view badges" ON badges
    FOR SELECT USING (true);

CREATE POLICY "Users can view own badges" ON user_badges
    FOR SELECT USING (user_id IN (SELECT id FROM users WHERE clerk_id = auth.uid()::text));

CREATE POLICY "Users can view own preferences" ON user_preferences
    FOR ALL USING (user_id IN (SELECT id FROM users WHERE clerk_id = auth.uid()::text));