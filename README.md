# 🎯 AI Mock Interview Platform

### Practice Smarter. Interview Better. Build Your Future.

An AI-powered interview preparation platform designed to help students become interview-ready through personalized mock interviews, intelligent feedback, technical practice, and career guidance.

---

## ✨ About the Project

What if you could prepare for an interview anytime, without waiting for an interviewer?

The **AI Mock Interview Platform** brings the interview experience to your screen. It uses AI to generate personalized interview questions, evaluate responses, analyse performance, and provide meaningful feedback to help students improve their interview skills.

Whether you're preparing for your first technical interview or exploring your next career opportunity, this platform brings interview preparation and career learning together in one place.

## 🚀 Features

| Feature | Description |
|---|---|
| 🤖 AI Mock Interviews | Practice Technical, HR, Behavioral, Aptitude and Custom interviews. |
| 📝 Smart Question Generation | Get interview questions tailored to your selected role and preferences. |
| 🎤 Voice & Text Interviews | Practise by speaking or submitting written answers. |
| 📊 AI Performance Analysis | Receive answer evaluations, scores and improvement suggestions. |
| 📄 Resume–JD Matching | Analyse resume compatibility with job descriptions and identify skill gaps. |
| 📷 Webcam Guidance | Optional on-device webcam monitoring and presentation guidance. |
| 💻 Technical Question Explorer | Explore programming and computer science interview questions. |
| ⭐ Bookmarks & Learning Progress | Save important questions and track your learning progress. |
| 🧭 AI Career Hub | Explore personalized career roadmaps and learning resources. |
| 💬 AI Career Mentor | Get AI-powered guidance for career-related questions. |

## 🧠 How It Works

**01 — Choose Your Interview**

Select your preferred interview type, job role, experience level and other preferences.

**02 — Generate Questions**

AI generates relevant interview questions based on your selected requirements and available profile information.

**03 — Attend Your Interview**

Answer questions through voice or text and practise in an interview-like environment.

**04 — Get AI Feedback**

Review your answers, performance scores, strengths and areas that need improvement.

**05 — Keep Learning**

Explore technical questions, improve your knowledge and use personalized career guidance to prepare for future opportunities.

---

## 🛠️ Technology Stack

| Technology | Purpose |
|---|---|
| Next.js 14 | Application framework and API routes |
| React | Frontend development |
| Tailwind CSS | Styling and responsive layouts |
| Radix UI | Accessible interface components |
| Clerk | Authentication and user management |
| Google Gemini | AI question generation, evaluation and learning content |
| Neon PostgreSQL | Serverless database |
| Drizzle ORM | Database queries and schema management |
| MediaPipe | Optional on-device webcam guidance |
| Browser Media APIs | Audio recording and media access |

## ⚙️ Getting Started

Want to run the project locally? Follow these steps.

### Prerequisites

Make sure you have:

- Node.js 18.17 or newer
- pnpm
- Clerk account and API keys
- Neon PostgreSQL database
- Google Gemini API key
- PostgreSQL `psql` CLI (only if applying SQL migrations manually)

### 1. Clone the Repository

```bash
git clone YOUR_REPOSITORY_URL
cd Ai-mock-Interview
```

Replace `YOUR_REPOSITORY_URL` with your GitHub repository URL.

### 2. Install Dependencies

```bash
pnpm install --frozen-lockfile
```

### 3. Configure Environment Variables

Create a `.env.local` file in the root directory.

Add your credentials:

```env
NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY=your_clerk_publishable_key
CLERK_SECRET_KEY=your_clerk_secret_key
DRIZZLE_DB_URL=your_neon_postgresql_connection_string
GEMINI_API_KEY=your_gemini_api_key
```

Replace the placeholder values with your actual credentials.

**Important:** Never upload `.env.local` or expose your API keys publicly.

### 4. Set Up the Database

Initialize or update your database schema:

```bash
pnpm db:push
```

For existing databases, versioned SQL migrations are available in the `drizzle/` directory.

Apply migrations `0001` through `0006` in numerical order using PostgreSQL `psql`, if required.

### 5. Start the Development Server

```bash
pnpm dev
```

Open your browser:

**http://localhost:3000**

🎉 You're ready to explore the application!

### 6. Production Build

To create and run a production build:

```bash
pnpm run build
pnpm start
```

Stop the development server before building because both use the `.next` directory.

---

## 🔐 Environment & Security

- Keep API keys and database credentials private.
- Never commit `.env.local` to GitHub.
- Use environment variables for sensitive configuration.
- Use test accounts and sample data during development.

---

## 🎯 Project Goal

The goal of this project is to make interview preparation more accessible, interactive and personalized.

Instead of simply practising questions, students can experience an AI-assisted preparation environment that combines interview practice, performance feedback, technical learning and career guidance.

---

**Final-Year Project | Bachelor of Technology – Computer Science and Engineering
**
Developed as a final-year academic project by a team of CSE students, driven by a shared interest in Artificial Intelligence, Machine Learning and building practical solutions.
---

⭐ **If you find this project interesting, consider giving the repository a star!**

*Built with curiosity, code and a passion for AI.*
