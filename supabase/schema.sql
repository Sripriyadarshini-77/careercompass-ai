-- ============================================================================
-- CareerCompass AI — Complete Supabase PostgreSQL Schema & RLS Policies
-- Paste this ENTIRE file into Supabase Dashboard -> SQL Editor and click Run.
-- Safe to re-run: never drops tables, truncates, or deletes user data.
-- ============================================================================

-- Enable pgcrypto for gen_random_uuid() (usually enabled by default in Supabase)
CREATE EXTENSION IF NOT EXISTS pgcrypto;

-- ----------------------------------------------------------------------------
-- Helper trigger function: automatically maintain updated_at timestamps
-- ----------------------------------------------------------------------------
CREATE OR REPLACE FUNCTION public.set_updated_at()
RETURNS TRIGGER
LANGUAGE plpgsql
AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$;

-- ----------------------------------------------------------------------------
-- 1. profiles (1:1 with auth.users)
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.profiles (
  id          UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  full_name   TEXT NOT NULL DEFAULT '',
  email       TEXT NOT NULL,
  education   JSONB NOT NULL DEFAULT '{}'::jsonb,
  skills      TEXT[] NOT NULL DEFAULT ARRAY[]::TEXT[],
  interests   TEXT[] NOT NULL DEFAULT ARRAY[]::TEXT[],
  created_at  TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at  TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  CONSTRAINT profiles_email_not_empty CHECK (char_length(trim(email)) > 3)
);

CREATE INDEX IF NOT EXISTS idx_profiles_email
  ON public.profiles(email);

DROP TRIGGER IF EXISTS trg_profiles_updated_at ON public.profiles;
CREATE TRIGGER trg_profiles_updated_at
  BEFORE UPDATE ON public.profiles
  FOR EACH ROW
  EXECUTE FUNCTION public.set_updated_at();

-- Automatically create a profile row whenever a new auth user signs up
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  INSERT INTO public.profiles (id, full_name, email)
  VALUES (
    NEW.id,
    COALESCE(NEW.raw_user_meta_data->>'full_name', ''),
    COALESCE(NEW.email, '')
  )
  ON CONFLICT (id) DO NOTHING;
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW
  EXECUTE FUNCTION public.handle_new_user();

-- ----------------------------------------------------------------------------
-- 2. assessments
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.assessments (
  id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id     UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  answers     JSONB NOT NULL DEFAULT '{}'::jsonb,
  score       INTEGER NOT NULL CHECK (score >= 0 AND score <= 100),
  result      JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_at  TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_assessments_user_created
  ON public.assessments(user_id, created_at DESC);

-- ----------------------------------------------------------------------------
-- 3. career_recommendations
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.career_recommendations (
  id                     UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id                UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  career_role            TEXT NOT NULL CHECK (char_length(trim(career_role)) > 0),
  match_score            INTEGER NOT NULL CHECK (match_score >= 0 AND match_score <= 100),
  recommendation_details JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_at             TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_career_recommendations_user_score
  ON public.career_recommendations(user_id, match_score DESC);

-- ----------------------------------------------------------------------------
-- 4. learning_roadmaps
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.learning_roadmaps (
  id                    UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id               UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  career_role           TEXT NOT NULL CHECK (char_length(trim(career_role)) > 0),
  milestones            JSONB NOT NULL DEFAULT '{}'::jsonb,
  completion_percentage INTEGER NOT NULL DEFAULT 0
    CHECK (completion_percentage >= 0 AND completion_percentage <= 100),
  updated_at            TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  CONSTRAINT uq_learning_roadmaps_user_role UNIQUE (user_id, career_role)
);

CREATE INDEX IF NOT EXISTS idx_learning_roadmaps_user
  ON public.learning_roadmaps(user_id);

DROP TRIGGER IF EXISTS trg_learning_roadmaps_updated_at ON public.learning_roadmaps;
CREATE TRIGGER trg_learning_roadmaps_updated_at
  BEFORE UPDATE ON public.learning_roadmaps
  FOR EACH ROW
  EXECUTE FUNCTION public.set_updated_at();

-- ----------------------------------------------------------------------------
-- 5. resume_analysis
--    Note: ats_score holds the role keyword match % (basic review, not a guaranteed ATS score).
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.resume_analysis (
  id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id         UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  file_name       TEXT NOT NULL CHECK (char_length(trim(file_name)) > 0),
  analysis_result JSONB NOT NULL DEFAULT '{}'::jsonb,
  ats_score       INTEGER NOT NULL DEFAULT 0 CHECK (ats_score >= 0 AND ats_score <= 100),
  created_at      TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_resume_analysis_user_created
  ON public.resume_analysis(user_id, created_at DESC);

-- ----------------------------------------------------------------------------
-- 6. user_progress
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.user_progress (
  id            UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id       UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  activity_name TEXT NOT NULL CHECK (char_length(trim(activity_name)) > 0),
  status        TEXT NOT NULL DEFAULT 'completed'
    CHECK (status IN ('in_progress', 'completed', 'reset')),
  completed_at  TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_user_progress_user_completed
  ON public.user_progress(user_id, completed_at DESC);

-- ============================================================================
-- ROW LEVEL SECURITY (RLS)
-- Strict auth.uid() ownership policies scoped to authenticated users.
-- ============================================================================

ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.assessments ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.career_recommendations ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.learning_roadmaps ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.resume_analysis ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.user_progress ENABLE ROW LEVEL SECURITY;

-- 1. profiles policies
DROP POLICY IF EXISTS "profiles_select_own" ON public.profiles;
CREATE POLICY "profiles_select_own"
  ON public.profiles FOR SELECT
  TO authenticated
  USING (auth.uid() = id);

DROP POLICY IF EXISTS "profiles_insert_own" ON public.profiles;
CREATE POLICY "profiles_insert_own"
  ON public.profiles FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = id);

DROP POLICY IF EXISTS "profiles_update_own" ON public.profiles;
CREATE POLICY "profiles_update_own"
  ON public.profiles FOR UPDATE
  TO authenticated
  USING (auth.uid() = id)
  WITH CHECK (auth.uid() = id);

DROP POLICY IF EXISTS "profiles_delete_own" ON public.profiles;
CREATE POLICY "profiles_delete_own"
  ON public.profiles FOR DELETE
  TO authenticated
  USING (auth.uid() = id);

-- 2. assessments policies
DROP POLICY IF EXISTS "assessments_select_own" ON public.assessments;
CREATE POLICY "assessments_select_own"
  ON public.assessments FOR SELECT
  TO authenticated
  USING (auth.uid() = user_id);

DROP POLICY IF EXISTS "assessments_insert_own" ON public.assessments;
CREATE POLICY "assessments_insert_own"
  ON public.assessments FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "assessments_update_own" ON public.assessments;
CREATE POLICY "assessments_update_own"
  ON public.assessments FOR UPDATE
  TO authenticated
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "assessments_delete_own" ON public.assessments;
CREATE POLICY "assessments_delete_own"
  ON public.assessments FOR DELETE
  TO authenticated
  USING (auth.uid() = user_id);

-- 3. career_recommendations policies
DROP POLICY IF EXISTS "career_recommendations_select_own" ON public.career_recommendations;
CREATE POLICY "career_recommendations_select_own"
  ON public.career_recommendations FOR SELECT
  TO authenticated
  USING (auth.uid() = user_id);

DROP POLICY IF EXISTS "career_recommendations_insert_own" ON public.career_recommendations;
CREATE POLICY "career_recommendations_insert_own"
  ON public.career_recommendations FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "career_recommendations_update_own" ON public.career_recommendations;
CREATE POLICY "career_recommendations_update_own"
  ON public.career_recommendations FOR UPDATE
  TO authenticated
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "career_recommendations_delete_own" ON public.career_recommendations;
CREATE POLICY "career_recommendations_delete_own"
  ON public.career_recommendations FOR DELETE
  TO authenticated
  USING (auth.uid() = user_id);

-- 4. learning_roadmaps policies
DROP POLICY IF EXISTS "learning_roadmaps_select_own" ON public.learning_roadmaps;
CREATE POLICY "learning_roadmaps_select_own"
  ON public.learning_roadmaps FOR SELECT
  TO authenticated
  USING (auth.uid() = user_id);

DROP POLICY IF EXISTS "learning_roadmaps_insert_own" ON public.learning_roadmaps;
CREATE POLICY "learning_roadmaps_insert_own"
  ON public.learning_roadmaps FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "learning_roadmaps_update_own" ON public.learning_roadmaps;
CREATE POLICY "learning_roadmaps_update_own"
  ON public.learning_roadmaps FOR UPDATE
  TO authenticated
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "learning_roadmaps_delete_own" ON public.learning_roadmaps;
CREATE POLICY "learning_roadmaps_delete_own"
  ON public.learning_roadmaps FOR DELETE
  TO authenticated
  USING (auth.uid() = user_id);

-- 5. resume_analysis policies
DROP POLICY IF EXISTS "resume_analysis_select_own" ON public.resume_analysis;
CREATE POLICY "resume_analysis_select_own"
  ON public.resume_analysis FOR SELECT
  TO authenticated
  USING (auth.uid() = user_id);

DROP POLICY IF EXISTS "resume_analysis_insert_own" ON public.resume_analysis;
CREATE POLICY "resume_analysis_insert_own"
  ON public.resume_analysis FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "resume_analysis_update_own" ON public.resume_analysis;
CREATE POLICY "resume_analysis_update_own"
  ON public.resume_analysis FOR UPDATE
  TO authenticated
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "resume_analysis_delete_own" ON public.resume_analysis;
CREATE POLICY "resume_analysis_delete_own"
  ON public.resume_analysis FOR DELETE
  TO authenticated
  USING (auth.uid() = user_id);

-- 6. user_progress policies
DROP POLICY IF EXISTS "user_progress_select_own" ON public.user_progress;
CREATE POLICY "user_progress_select_own"
  ON public.user_progress FOR SELECT
  TO authenticated
  USING (auth.uid() = user_id);

DROP POLICY IF EXISTS "user_progress_insert_own" ON public.user_progress;
CREATE POLICY "user_progress_insert_own"
  ON public.user_progress FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "user_progress_update_own" ON public.user_progress;
CREATE POLICY "user_progress_update_own"
  ON public.user_progress FOR UPDATE
  TO authenticated
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "user_progress_delete_own" ON public.user_progress;
CREATE POLICY "user_progress_delete_own"
  ON public.user_progress FOR DELETE
  TO authenticated
  USING (auth.uid() = user_id);
