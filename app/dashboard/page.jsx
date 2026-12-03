import React from "react";
import { Sparkles, Target, TrendingUp } from "lucide-react";
import AddNewInterview from "./_components/AddNewInterview";
import InterviewList from "./_components/InterviewList";
import SavedResumeProfiles from "./_components/SavedResumeProfiles";

const Dashboard = () => {
  return (
    <main className="min-h-screen bg-slate-50 px-4 py-8 sm:px-6 lg:px-10">
      <div className="mx-auto max-w-7xl">

        {/* Welcome Section */}
        <section className="relative overflow-hidden rounded-3xl bg-gradient-to-r from-slate-950 via-indigo-950 to-violet-900 p-8 text-white shadow-xl sm:p-10">
          <div className="relative z-10 max-w-2xl">
            <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-4 py-2 text-sm text-indigo-100">
              <Sparkles size={16} />
              Your AI Interview Workspace
            </div>

            <h1 className="text-3xl font-bold tracking-tight sm:text-4xl lg:text-5xl">
              Turn practice into
              <span className="block text-violet-300">
                interview success.
              </span>
            </h1>

            <p className="mt-4 max-w-xl text-sm leading-7 text-slate-300 sm:text-base">
              Build confidence, practice job-specific questions, and prepare
              for your next opportunity with AI-powered interview practice.
            </p>

            <div className="mt-6 flex flex-wrap gap-3 text-sm text-slate-200">
              <span className="rounded-full bg-white/10 px-4 py-2">
                Personalized practice
              </span>
              <span className="rounded-full bg-white/10 px-4 py-2">
                AI-powered feedback
              </span>
            </div>
          </div>

          <div className="pointer-events-none absolute -right-16 -top-20 h-64 w-64 rounded-full bg-violet-500/20 blur-3xl" />
          <div className="pointer-events-none absolute -bottom-24 right-24 h-64 w-64 rounded-full bg-indigo-400/20 blur-3xl" />
        </section>

        {/* Overview Cards */}
        <section className="my-8 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition hover:-translate-y-1 hover:shadow-md">
            <div className="mb-4 flex h-11 w-11 items-center justify-center rounded-xl bg-violet-100 text-violet-700">
              <Sparkles size={22} />
            </div>
            <h3 className="font-semibold text-slate-900">
              AI Mock Interviews
            </h3>
            <p className="mt-2 text-sm leading-6 text-slate-500">
              Practice questions tailored to your target role and skills.
            </p>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition hover:-translate-y-1 hover:shadow-md">
            <div className="mb-4 flex h-11 w-11 items-center justify-center rounded-xl bg-indigo-100 text-indigo-700">
              <Target size={22} />
            </div>
            <h3 className="font-semibold text-slate-900">
              Identify Skill Gaps
            </h3>
            <p className="mt-2 text-sm leading-6 text-slate-500">
              Discover areas where you can improve your interview answers.
            </p>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition hover:-translate-y-1 hover:shadow-md sm:col-span-2 lg:col-span-1">
            <div className="mb-4 flex h-11 w-11 items-center justify-center rounded-xl bg-emerald-100 text-emerald-700">
              <TrendingUp size={22} />
            </div>
            <h3 className="font-semibold text-slate-900">
              Track Your Progress
            </h3>
            <p className="mt-2 text-sm leading-6 text-slate-500">
              Review your previous interviews and learn from your feedback.
            </p>
          </div>
        </section>

        {/* Create Interview */}
        <section className="mb-10">
          <div className="mb-5">
            <h2 className="text-2xl font-bold tracking-tight text-slate-900">
              Start Practicing
            </h2>
            <p className="mt-2 text-sm text-slate-500">
              Create a new interview session and take the next step toward
              your career goals.
            </p>
          </div>

          <div className="grid grid-cols-1 gap-5 md:grid-cols-3">
            <AddNewInterview />
          </div>
        </section>

        <section className="mb-10">
          <SavedResumeProfiles />
        </section>

        {/* Interview History */}
        <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-7">
          <div className="mb-6">
            <h2 className="text-2xl font-bold text-slate-900">
              Your Interview History
            </h2>
            <p className="mt-2 text-sm text-slate-500">
              Revisit your previous sessions and review your preparation.
            </p>
          </div>

          <InterviewList />
        </section>

        <footer className="py-8 text-center text-sm text-slate-400">
          Practice consistently. Improve confidently. Succeed together.
        </footer>

      </div>
    </main>
  );
};

export default Dashboard;