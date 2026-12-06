# AI Mock Interview Platform


An AI-powered interview preparation and career learning platform. Create
personalized mock interviews, practice answers, review feedback, and plan what
to learn next.

For a complete product overview, user workflow, feature guide, and codebase map,
see the [Project Guide](./PROJECT_GUIDE.md).

## Features

### Interview practice

- Generate role-specific interview questions using job details, experience,
  interview category, difficulty, and a selected question count.
- Practice Technical, HR, Behavioral, Aptitude, and Custom interviews.
- Submit answers by typing or record speech for transcription; review and edit
  transcripts before submitting.
- Get AI-generated answer scores and feedback, interview summaries, and
  suggestions for what to practice next.
- Use a STAR (Situation, Task, Action, Result) guide and receive separate,
  evidence-based STAR feedback for behavioral answers.
- Optionally upload a PDF resume for resume-to-job matching and review saved
  structured resume profiles.

### Communication and interview insights

- Review approximate speaking pace, filler-word counts, quiet-volume periods,
  and long pauses from recorded answers.
- Optionally enable on-device webcam observations for practical framing and
  camera setup guidance.
- Compare recent interview results and revisit saved interview history.

### Learning and career planning

- Explore curated technical questions, explanations, examples, and related
  topics.
- Search and filter questions, bookmark topics, and track understanding.
- Generate a career learning roadmap with stages, recommended resources, and
  project ideas.
- Track roadmap topic progress and ask the AI Career Mentor for guidance.

## Getting Started
To get started with the AI-Powered Mock Interview Platform, follow these steps:

### Environment variables

Configure these values in `.env.local` (never commit the file):

- `NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY`
- `CLERK_SECRET_KEY`
- `DRIZZLE_DB_URL` — Neon PostgreSQL connection string
- `GEMINI_API_KEY` — server-side Gemini API key
- `GEMINI_MODEL` — optional model override; defaults to `gemini-3.5-flash-lite`

The existing Clerk redirect and public UI variables may also be configured:
`NEXT_PUBLIC_CLERK_SIGN_IN_URL`, `NEXT_PUBLIC_CLERK_SIGN_UP_URL`,
`NEXT_PUBLIC_CLERK_AFTER_SIGN_IN_URL`, `NEXT_PUBLIC_CLERK_AFTER_SIGN_UP_URL`,
`NEXT_PUBLIC_INFORMATION`, and `NEXT_PUBLIC_QUESTION_NOTE`.

Example `.env.local` shape (replace every placeholder locally; do not commit real
credentials):

```dotenv
NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY=pk_test_replace_me
CLERK_SECRET_KEY=sk_test_replace_me
DRIZZLE_DB_URL=postgresql://user:password@host/database?sslmode=require
GEMINI_API_KEY=replace_me
# Optional:
GEMINI_MODEL=gemini-3.5-flash-lite
```

### Database update

The app's additive, idempotent SQL migrations should be applied in order before
deploying to the configured Neon database. For example, with PostgreSQL's
`psql` installed:

```bash
export DRIZZLE_DB_URL="$(node -e 'require("dotenv").config({ path: ".env.local" }); process.stdout.write(process.env.DRIZZLE_DB_URL || "")')"
test -n "$DRIZZLE_DB_URL" || { echo "DRIZZLE_DB_URL is missing from .env.local"; exit 1; }
psql "$DRIZZLE_DB_URL" -v ON_ERROR_STOP=1 -f drizzle/0001_add_candidate_owner_ids.sql
psql "$DRIZZLE_DB_URL" -v ON_ERROR_STOP=1 -f drizzle/0002_add_visual_observations.sql
psql "$DRIZZLE_DB_URL" -v ON_ERROR_STOP=1 -f drizzle/0003_ai_learning_roadmap.sql
psql "$DRIZZLE_DB_URL" -v ON_ERROR_STOP=1 -f drizzle/0004_behavioral_monitoring.sql
psql "$DRIZZLE_DB_URL" -v ON_ERROR_STOP=1 -f drizzle/0005_career_mentor.sql
psql "$DRIZZLE_DB_URL" -v ON_ERROR_STOP=1 -f drizzle/0006_technical_question_progress.sql
```

On Windows PowerShell, load the URL from `.env.local` without printing it,
then run the migration:

```powershell
$dbUrlLine = Get-Content .env.local | Where-Object { $_ -match '^DRIZZLE_DB_URL=' } | Select-Object -First 1
if (-not $dbUrlLine) { throw 'DRIZZLE_DB_URL is missing from .env.local' }
$env:DRIZZLE_DB_URL = ($dbUrlLine -replace '^DRIZZLE_DB_URL=', '').Trim().Trim('"').Trim("'")
psql "$env:DRIZZLE_DB_URL" -v ON_ERROR_STOP=1 -f drizzle\0001_add_candidate_owner_ids.sql
psql "$env:DRIZZLE_DB_URL" -v ON_ERROR_STOP=1 -f drizzle\0002_add_visual_observations.sql
psql "$env:DRIZZLE_DB_URL" -v ON_ERROR_STOP=1 -f drizzle\0003_ai_learning_roadmap.sql
psql "$env:DRIZZLE_DB_URL" -v ON_ERROR_STOP=1 -f drizzle\0004_behavioral_monitoring.sql
psql "$env:DRIZZLE_DB_URL" -v ON_ERROR_STOP=1 -f drizzle\0005_career_mentor.sql
psql "$env:DRIZZLE_DB_URL" -v ON_ERROR_STOP=1 -f drizzle\0006_technical_question_progress.sql
Remove-Item Env:\DRIZZLE_DB_URL
```

The migrations add owner, interview, roadmap, career mentor, behavioral
monitoring, and question-progress structures. They do not drop tables or delete
existing records.
Legacy interview records remain accessible to the account whose current Clerk
email matches their existing owner email; new records are bound to the stable
Clerk user ID. Raw resume text and uploaded PDF bytes are not stored.

The Technical Knowledge Explorer uses a curated question bank in
`data/technical-question-bank.js`. Bookmarks, understood status, and recent
views are saved per authenticated student in
`technical_question_progress`; apply migration
`drizzle/0006_technical_question_progress.sql` before deploying it. AI
explanations are generated only when a student explicitly requests them.

### Interview progress and saved profiles

The dashboard shows interview completion and answer-score summaries, including
a comparison of the three most recent scored interviews with the three before
them. Interview reports summarize rubric averages and recurring feedback as
practice suggestions; these are not hiring predictions. Saved structured
resume analyses can be reviewed or deleted from the dashboard. The source PDF
and extracted raw resume text are not retained.

Voice estimates are based on the transcript and recording duration, are kept
separate from answer-quality scores, and are not a fluency or emotion
assessment. After explicit opt-in, webcam frames are analyzed locally in the
browser for approximate face presence/count, framing, head/gaze direction, and
upper-body positioning. No still photo is captured. Video is not uploaded or
stored; the report can retain aggregate
prompt counts and analysis duration. These observations are not used to infer
honesty, confidence, intelligence, personality, or psychological states.
During the interview, camera-based prompts offer practical setup suggestions
when repeated visual cues occur. The report can also suggest adjustments based
on the recorded prompt counts. These cues cannot determine confidence, tension,
honesty, or personality.

Behavioral and HR interviews include a STAR answer guide (Situation, Task,
Action, Result). Their answer reports score each STAR component and show
evidence-based feedback separately; video observations do not contribute to
behavioral answer evaluation.

The browser downloads MediaPipe WebAssembly and model assets from jsDelivr and
Google's model hosting when visual analysis is enabled. Camera frames remain
in the browser and are not sent to those services. Camera and microphone access
require browser permission; visual analysis can be declined while continuing
with a text-only interview.

### Install and run

Requirements: Node.js 18.17 or newer, pnpm, a Clerk application, a Neon
PostgreSQL database, a Google Gemini API key, and `psql` if applying migrations
from the command line.

From the project directory, use the pnpm lockfile to install dependencies
consistently:

```bash
pnpm install --frozen-lockfile
```

If cloning from GitHub, use the clone URL for the repository where this project
is published.

Create `.env.local` in the project root using the example above. Apply the
database migrations in order, then start the development server:

```bash
pnpm dev
```

Open [http://localhost:3000](http://localhost:3000). Available package scripts:

```bash
pnpm dev          # Start the development server
pnpm run build    # Create a production build
pnpm start        # Serve the production build
pnpm db:push      # Push the Drizzle schema to the configured database
pnpm db:studio    # Open Drizzle Studio
```

Use the ordered SQL migrations above for deployments that need the complete
database changes. Stop the development server before running `pnpm run build`;
both commands use the `.next` directory.

## Technologies Used
- Next.js 14 App Router and React: Web application and API routes.
- Tailwind CSS and Radix UI: Styling and accessible interface components.
- Clerk: User authentication.
- Google Gemini API: Interview, feedback, resume, and learning generation.
- Neon PostgreSQL and Drizzle ORM: Persistent application data and schema access.

## Usage

- Create an account and open the dashboard.
- Create an interview by entering a role, job description, and experience level.
  Choose Technical, HR, Behavioral, Aptitude, or Custom; select a difficulty
  and question count. Resume matching is optional.
- Answer generated questions by typing or recording speech for transcription.
- Review answer evaluations, interview feedback, and optional communication
  observations.
- Use the Technical Knowledge Explorer or Career Roadmap & Mentor to plan
  continued practice.

See the [Project Guide](./PROJECT_GUIDE.md) for a detailed workflow, feature
descriptions, architecture, and data-handling notes.

## Author

**Shravya**

## Contributing

Contributions are welcome:

1. Fork the repository after it is published.
2. Create a branch for your change.
3. Make and test your changes.
4. Open a pull request describing the update.
