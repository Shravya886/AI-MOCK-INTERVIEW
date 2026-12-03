ALTER TABLE IF EXISTS "mockInterview"
  ADD COLUMN IF NOT EXISTS "user_id" text,
  ADD COLUMN IF NOT EXISTS "interview_category" varchar(100) NOT NULL DEFAULT 'technical',
  ADD COLUMN IF NOT EXISTS "difficulty" varchar(50) NOT NULL DEFAULT 'intermediate',
  ADD COLUMN IF NOT EXISTS "question_count" integer NOT NULL DEFAULT 5,
  ADD COLUMN IF NOT EXISTS "resume_analysis" text;

ALTER TABLE IF EXISTS "question"
  ADD COLUMN IF NOT EXISTS "user_id" text;

ALTER TABLE IF EXISTS "userAnswer"
  ADD COLUMN IF NOT EXISTS "user_id" text,
  ADD COLUMN IF NOT EXISTS "evaluation" text,
  ADD COLUMN IF NOT EXISTS "voice_analysis" text;

CREATE INDEX IF NOT EXISTS "mockInterview_user_id_idx"
  ON "mockInterview" ("user_id");

CREATE INDEX IF NOT EXISTS "question_user_id_idx"
  ON "question" ("user_id");

CREATE INDEX IF NOT EXISTS "userAnswer_user_id_idx"
  ON "userAnswer" ("user_id");

CREATE TABLE IF NOT EXISTS "candidate_resumes" (
  "id" serial PRIMARY KEY,
  "user_id" text NOT NULL,
  "original_file_name" text NOT NULL,
  "profile_json" text NOT NULL,
  "created_at" timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS "candidate_resumes_user_id_idx"
  ON "candidate_resumes" ("user_id");
