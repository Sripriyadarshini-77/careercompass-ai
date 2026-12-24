# CareerCompass AI — Supabase Setup & Testing Guide

This project uses **Supabase Authentication**, **PostgreSQL**, **Row Level Security (RLS)**, and `@supabase/supabase-js` v2 directly from Vanilla JavaScript (no build step, GitHub Pages compatible).

> **Important Security Note:** Never paste a `service_role` key into browser code. Only use your **Project URL** and **anon / publishable key** in `js/supabase-config.js`.

## 1. Create a Supabase Project
1. Go to [supabase.com](https://supabase.com/) and create a new free project.
2. Wait for the database to finish provisioning.

## 2. Run the SQL Schema & RLS Policies
1. In your Supabase Dashboard, open **SQL Editor → New Query**.
2. Paste the entire contents of `supabase/schema.sql`.
3. Click **Run**.
4. Verify in **Table Editor** that all 6 tables exist with **RLS Enabled**:
   - `profiles`
   - `assessments`
   - `career_recommendations`
   - `learning_roadmaps`
   - `resume_analysis`
   - `user_progress`

## 3. Configure Frontend Credentials
1. In Supabase Dashboard, go to **Project Settings → API**.
2. Copy your **Project URL** and **anon / publishable key**.
3. Open `js/supabase-config.js` and replace:
   ```js
   const SUPABASE_URL = "https://YOUR_PROJECT_REF.supabase.co";
   const SUPABASE_ANON_KEY = "YOUR_PUBLISHABLE_OR_ANON_KEY";
   ```

## 4. Configure Auth Redirect URLs
1. In Supabase Dashboard, go to **Authentication → URL Configuration**.
2. Add your local dev URL (e.g. `http://localhost:5500/index.html`) and your GitHub Pages URL (e.g. `https://<username>.github.io/<repo>/`) to **Redirect URLs**.
3. Under **Authentication → Providers → Email**, keep **Email** enabled. (Optionally disable email confirmation during quick local testing, then re-enable for production.)

## 5. Live Testing Checklist
Run these tests once your Supabase credentials are added:
- [ ] **Register** a new user (User A) and verify a row is automatically created in `profiles`.
- [ ] **Login & Logout** — confirm protected user data clears from the UI on logout.
- [ ] **Session Restore** — refresh the browser while signed in and verify dashboard data reloads from Supabase.
- [ ] **Forgot / Reset Password** — request a reset email, follow the link, and verify the New Password modal opens on `PASSWORD_RECOVERY`.
- [ ] **Career Advisor** — submit profile; verify `profiles` and `career_recommendations` update in Supabase.
- [ ] **Skill Assessment** — submit 16 answers; verify a row is inserted into `assessments` with `score` and `result`.
- [ ] **Career Roadmap** — toggle milestones; verify `learning_roadmaps` upserts `milestones` and `completion_percentage`.
- [ ] **Resume Analyzer** — run a resume review; verify `resume_analysis` stores the summary JSON and `ats_score` (keyword match %).
- [ ] **User Progress** — verify activity entries appear in `user_progress`.
- [ ] **RLS Data Isolation** — sign up as a second user (User B) and confirm User B cannot read, update, or delete User A's rows.
