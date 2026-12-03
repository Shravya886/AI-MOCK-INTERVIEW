# AI-Powered Mock Interview Platform

[Mohamed Amaan Profile](https://amaan.devtree.site/)

## Tech Blog and Products
[DevBlog](https://www.devblog.blog/)


<img width="1901" height="874" alt="Screenshot 2026-02-08 153126" src="https://github.com/user-attachments/assets/39ced7a0-22a4-4329-93a5-0d9991dba2c9" />


## Description
This is an advanced and interactive AI-powered mock interview platform designed to help job seekers practice and improve their interview skills. Built with Next.js, Tailwind CSS, and Gemini Api,PostgreSQL, Drizzle ORM, it provides users with a good interview experience to enhance their chances of landing their dream job.

## Features
- AI-driven Interview: interview questions and feedback powered by AI.
- Personalized Interview Experiences: Tailor interview sessions based on job roles and industries.
- User Experience Level Questions: Questions are adjusted based on the user's experience level, ensuring relevance and appropriate difficulty.
- Detailed Feedback and Insights: Receive detailed feedback on your performance, including strengths, areas for improvement, and actionable tips.
- Question Bank: Access a wide range of interview questions across different domains and difficulty levels.
- Overall Grade: Receive an overall grade for each interview session, providing a quick assessment of your performance.
- Recent Interviews: Easily access and review your recent interview sessions directly from the home page.

## Getting Started
To get started with the AI-Powered Mock Interview Platform, follow these steps:

### Environment variables

Configure these values in `.env.local` (never commit the file):

- `NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY`
- `CLERK_SECRET_KEY`
- `DRIZZLE_DB_URL` — Neon PostgreSQL connection string
- `GEMINI_API_KEY` — server-side Gemini API key

The existing Clerk redirect and public UI variables may also be configured:
`NEXT_PUBLIC_CLERK_SIGN_IN_URL`, `NEXT_PUBLIC_CLERK_SIGN_UP_URL`,
`NEXT_PUBLIC_CLERK_AFTER_SIGN_IN_URL`, `NEXT_PUBLIC_CLERK_AFTER_SIGN_UP_URL`,
`NEXT_PUBLIC_INFORMATION`, and `NEXT_PUBLIC_QUESTION_NOTE`.

### Database update

The candidate resume and interview ownership changes include an additive,
idempotent SQL migration. Before deploying the updated app, apply
`drizzle/0001_add_candidate_owner_ids.sql` and then
`drizzle/0002_add_visual_observations.sql` to the configured Neon database.
For example, with PostgreSQL's `psql` installed:

```bash
psql "$DRIZZLE_DB_URL" -v ON_ERROR_STOP=1 -f drizzle/0001_add_candidate_owner_ids.sql
psql "$DRIZZLE_DB_URL" -v ON_ERROR_STOP=1 -f drizzle/0002_add_visual_observations.sql
```

On Windows PowerShell, load the URL from `.env.local` without printing it,
then run the migration:

```powershell
$dbUrlLine = Get-Content .env.local | Where-Object { $_ -match '^DRIZZLE_DB_URL=' } | Select-Object -First 1
if (-not $dbUrlLine) { throw 'DRIZZLE_DB_URL is missing from .env.local' }
$env:DRIZZLE_DB_URL = ($dbUrlLine -replace '^DRIZZLE_DB_URL=', '').Trim().Trim('"').Trim("'")
psql "$env:DRIZZLE_DB_URL" -v ON_ERROR_STOP=1 -f drizzle\0001_add_candidate_owner_ids.sql
psql "$env:DRIZZLE_DB_URL" -v ON_ERROR_STOP=1 -f drizzle\0002_add_visual_observations.sql
Remove-Item Env:\DRIZZLE_DB_URL
```

The migrations add owner, assessment, and visual-observation columns and create
the structured resume-profile table. They do not drop tables or delete existing records.
Legacy interview and question records remain accessible to the account whose
current Clerk email matches their existing owner email; new records are bound
to the stable Clerk user ID. Raw resume text and uploaded PDF bytes are not
stored.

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

Use the pnpm lockfile for installs so Radix dependencies stay aligned:

```bash
pnpm install --frozen-lockfile
pnpm dev
```

Run the production build with `pnpm run build` and production server with
`pnpm start`.

1. Clone this repository:
   ```bash
   git clone https://github.com/modamaan/Ai-mock-Interview.git

2. Navigate to the project directory:
   ```bash
   cd ai-mock-interview

3. Install dependencies by running: `pnpm install --frozen-lockfile`

4. Apply the database update above, then start the server with `pnpm dev`

5. Access the Application: Open your browser and go to http://localhost:3000 to access the application.

## Technologies Used
- Next.js: A React framework for building server-side rendered and static web applications.
- Gemini API: Provides an interface for accessing the AI interview functionalities.
- PostgreSQL: A powerful, open-source object-relational database system.
- Neon Serverless: A serverless deployment for PostgreSQL, offering scalability and ease of use.
- Drizzle ORM: An ORM that makes database interactions simpler and more intuitive.

## Usage
To use the AI-Powered Mock Interview Platform, follow these guidelines:
- Create an Account: Sign up to start your mock interview sessions.
- Choose Interview Type: Select the type of interview (e.g., technical, behavioral) and job role
- Start Interview: Begin your mock interview and respond to the AI-generated questions.
- Receive Feedback: After completing the interview, get detailed feedback and insights to improve.
- Review Recent Interviews: Access your most recent interviews directly from the home page for quick review and continued improvement.

## Feedback

If you have any feedback, please reach me at [mohamedamaan319@gmail.com](mailto:mohamedamaan319@gmail.com) or connect with me on [LinkedIn](https://www.linkedin.com/in/mohamedamaan319/).


## Contributing
Contributions are welcome! If you'd like to contribute to this project, please follow these steps:
1. Fork this repository.
2. Create a new branch for your feature or bug fix.
3. Make your changes and commit them to your branch.
4. Push your changes to your forked repository.
5. Submit a pull request to the main repository.


## Support

Show your support by 🌟 the project!!
