
import React from "react";
import Contect from "./_components/Contect";
import Link from "next/link";

export const metadata = {
  title: "AI Mock Interview | Prepare Smarter",
  description:
    "Practice interviews, improve your answers, and prepare for your dream job with AI-powered interview preparation.",
};

const features = [
  {
    number: "01",
    title: "AI Interview Practice",
    description:
      "Prepare for technical, behavioral, and role-specific interviews in a realistic practice environment.",
    icon: "✦",
  },
  {
    number: "02",
    title: "Personalized Feedback",
    description:
      "Understand what went well in your answers and discover where you can improve.",
    icon: "◎",
  },
  {
    number: "03",
    title: "Performance Insights",
    description:
      "Review your interview results, recognize weaknesses, and prepare more effectively for your next attempt.",
    icon: "↗",
  },
];

const steps = [
  {
    number: "01",
    title: "Choose your role",
    description: "Select the job role and experience level you want to prepare for.",
  },
  {
    number: "02",
    title: "Start practicing",
    description: "Answer interview questions and challenge yourself in a practice session.",
  },
  {
    number: "03",
    title: "Learn and improve",
    description: "Review the available feedback and use it to prepare for your next interview.",
  },
];

export default function Page() {
  return (
    <main className="min-h-screen overflow-hidden bg-white text-slate-900">
      {/* Navigation */}
      <header className="sticky top-0 z-50 border-b border-slate-200/80 bg-white/90 backdrop-blur-xl">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-6 py-4 lg:px-10">
          <Link href="/" className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-violet-600 to-indigo-600 text-xl font-bold text-white shadow-lg shadow-violet-200">
              A
            </div>

            <div>
              <h1 className="text-lg font-bold tracking-tight text-slate-900">
                InterviewAI
              </h1>
              <p className="text-xs text-slate-500">
                Your practice partner
              </p>
            </div>
          </Link>

          <nav className="hidden items-center gap-8 md:flex">
            <a
              href="#features"
              className="text-sm font-medium text-slate-600 transition hover:text-violet-700"
            >
              Features
            </a>
            <a
              href="#how-it-works"
              className="text-sm font-medium text-slate-600 transition hover:text-violet-700"
            >
              How it works
            </a>
            <a
              href="#contact"
              className="text-sm font-medium text-slate-600 transition hover:text-violet-700"
            >
              Contact
            </a>
          </nav>

          <Link
            href="/dashboard"
            className="rounded-xl bg-slate-900 px-5 py-2.5 text-sm font-semibold text-white shadow-md transition hover:bg-violet-700"
          >
            Get Started <span className="ml-1">↗</span>
          </Link>
        </div>
      </header>

      {/* Hero */}
      <section className="relative isolate overflow-hidden bg-slate-950">
        <div className="absolute -left-32 -top-20 -z-10 h-96 w-96 rounded-full bg-violet-600/30 blur-3xl" />
        <div className="absolute -bottom-40 right-0 -z-10 h-96 w-96 rounded-full bg-indigo-500/20 blur-3xl" />

        <div className="mx-auto grid max-w-7xl items-center gap-14 px-6 py-20 md:py-28 lg:grid-cols-2 lg:px-10">
          <div>
            <div className="mb-7 inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/5 px-4 py-2 text-sm text-violet-200">
              <span className="h-2 w-2 rounded-full bg-emerald-400" />
              Practice with confidence
            </div>

            <h2 className="max-w-2xl text-4xl font-bold leading-tight tracking-tight text-white sm:text-5xl lg:text-6xl">
              Your next opportunity starts with{" "}
              <span className="bg-gradient-to-r from-violet-400 to-indigo-300 bg-clip-text text-transparent">
                better preparation.
              </span>
            </h2>

            <p className="mt-6 max-w-xl text-base leading-8 text-slate-300 sm:text-lg">
              Turn interview anxiety into confidence. Practice your answers,
              discover opportunities to improve, and prepare for the career
              you want.
            </p>

            <div className="mt-9 flex flex-wrap gap-4">
              <Link
                href="/dashboard"
                className="rounded-xl bg-gradient-to-r from-violet-600 to-indigo-600 px-6 py-3.5 font-semibold text-white shadow-lg shadow-violet-950/40 transition hover:-translate-y-0.5 hover:from-violet-500 hover:to-indigo-500"
              >
                Start an Interview <span className="ml-2">→</span>
              </Link>

              <a
                href="#how-it-works"
                className="rounded-xl border border-white/20 px-6 py-3.5 font-semibold text-white transition hover:bg-white/10"
              >
                Explore the Platform
              </a>
            </div>

            <div className="mt-10 flex flex-wrap gap-x-7 gap-y-3 text-sm text-slate-400">
              <span>✓ Practice at your own pace</span>
              <span>✓ Review your performance</span>
            </div>
          </div>

          {/* Decorative interview preview */}
          <div className="relative mx-auto w-full max-w-lg">
            <div className="absolute -inset-5 rounded-[2rem] bg-gradient-to-br from-violet-500/20 to-indigo-500/10 blur-2xl" />

            <div className="relative rounded-3xl border border-white/10 bg-white/[0.07] p-5 shadow-2xl backdrop-blur-xl sm:p-7">
              <div className="flex items-center justify-between border-b border-white/10 pb-5">
                <div>
                  <p className="text-sm font-medium text-slate-300">
                    INTERVIEW SESSION
                  </p>
                  <h3 className="mt-1 text-xl font-semibold text-white">
                    Frontend Developer
                  </h3>
                </div>

                <div className="rounded-full bg-emerald-400/10 px-3 py-1.5 text-xs font-medium text-emerald-300">
                  Practice mode
                </div>
              </div>

              <div className="mt-6 rounded-2xl border border-white/10 bg-slate-900/70 p-5">
                <p className="text-xs font-semibold uppercase tracking-widest text-violet-300">
                  Sample interview question
                </p>

                <p className="mt-3 text-lg font-medium leading-7 text-white">
                  How would you manage state in a React application?
                </p>

                <div className="mt-6 flex items-center gap-3">
                  <div className="flex h-10 w-10 items-center justify-center rounded-full bg-violet-500/20 text-lg text-violet-300">
                    ✦
                  </div>

                  <div>
                    <p className="text-sm font-medium text-white">
                      AI Interview Assistant
                    </p>
                    <p className="text-xs text-slate-400">
                      Practice your answer
                    </p>
                  </div>
                </div>
              </div>

              <div className="mt-5 grid grid-cols-2 gap-3">
                <div className="rounded-2xl border border-white/10 bg-white/5 p-4">
                  <p className="text-sm text-slate-400">Your goal</p>
                  <p className="mt-2 font-semibold text-white">
                    Answer clearly
                  </p>
                </div>

                <div className="rounded-2xl border border-white/10 bg-white/5 p-4">
                  <p className="text-sm text-slate-400">Next step</p>
                  <p className="mt-2 font-semibold text-white">
                    Review feedback
                  </p>
                </div>
              </div>

              <p className="mt-5 text-center text-xs text-slate-500">
                Illustrative preview · Not a live interview session
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Intro strip */}
      <section className="border-b border-slate-100 bg-slate-50">
        <div className="mx-auto grid max-w-7xl gap-6 px-6 py-9 sm:grid-cols-3 lg:px-10">
          <div className="text-center sm:text-left">
            <p className="text-lg font-bold text-slate-900">
              Practice with purpose
            </p>
            <p className="mt-1 text-sm text-slate-500">
              Focus on the roles you want.
            </p>
          </div>

          <div className="text-center sm:text-left">
            <p className="text-lg font-bold text-slate-900">
              Learn from feedback
            </p>
            <p className="mt-1 text-sm text-slate-500">
              Recognize strengths and weaknesses.
            </p>
          </div>

          <div className="text-center sm:text-left">
            <p className="text-lg font-bold text-slate-900">
              Improve every attempt
            </p>
            <p className="mt-1 text-sm text-slate-500">
              Make every practice session count.
            </p>
          </div>
        </div>
      </section>

      {/* Features */}
      <section id="features" className="scroll-mt-24 px-6 py-20 lg:px-10 lg:py-28">
        <div className="mx-auto max-w-7xl">
          <div className="mx-auto max-w-2xl text-center">
            <p className="text-sm font-bold uppercase tracking-[0.2em] text-violet-700">
              Built for your growth
            </p>

            <h2 className="mt-4 text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl">
              Prepare smarter, one interview at a time.
            </h2>

            <p className="mt-5 leading-7 text-slate-600">
              Build your interview skills with practice, actionable feedback,
              and insights into your performance.
            </p>
          </div>

          <div className="mt-14 grid gap-6 md:grid-cols-3">
            {features.map((feature) => (
              <article
                key={feature.number}
                className="group rounded-2xl border border-slate-200 bg-white p-7 transition duration-300 hover:-translate-y-1 hover:border-violet-200 hover:shadow-xl hover:shadow-violet-100/60"
              >
                <div className="flex items-center justify-between">
                  <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-violet-50 text-2xl text-violet-700 transition group-hover:bg-violet-600 group-hover:text-white">
                    {feature.icon}
                  </div>

                  <span className="text-sm font-semibold text-slate-300">
                    {feature.number}
                  </span>
                </div>

                <h3 className="mt-7 text-xl font-bold text-slate-900">
                  {feature.title}
                </h3>

                <p className="mt-3 leading-7 text-slate-600">
                  {feature.description}
                </p>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* How it works */}
      <section
        id="how-it-works"
        className="scroll-mt-24 bg-slate-50 px-6 py-20 lg:px-10 lg:py-24"
      >
        <div className="mx-auto max-w-7xl">
          <div className="mx-auto max-w-2xl text-center">
            <p className="text-sm font-bold uppercase tracking-[0.2em] text-violet-700">
              Simple process
            </p>

            <h2 className="mt-4 text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl">
              From preparation to progress.
            </h2>
          </div>

          <div className="mt-14 grid gap-8 md:grid-cols-3">
            {steps.map((step) => (
              <div key={step.number} className="relative">
                <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-slate-900 text-lg font-bold text-white shadow-lg shadow-slate-200">
                  {step.number}
                </div>

                <h3 className="mt-6 text-xl font-bold text-slate-900">
                  {step.title}
                </h3>

                <p className="mt-3 leading-7 text-slate-600">
                  {step.description}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Call to action */}
      <section className="px-6 py-20 lg:px-10">
        <div className="relative mx-auto max-w-7xl overflow-hidden rounded-3xl bg-slate-950 px-7 py-14 text-center sm:px-14 sm:py-16">
          <div className="absolute -right-20 -top-32 h-72 w-72 rounded-full bg-violet-600/30 blur-3xl" />
          <div className="absolute -bottom-40 -left-20 h-72 w-72 rounded-full bg-indigo-600/20 blur-3xl" />

          <div className="relative">
            <h2 className="text-3xl font-bold text-white sm:text-4xl">
              Your next interview is an opportunity.
            </h2>

            <p className="mx-auto mt-5 max-w-xl leading-7 text-slate-300">
              Start practicing today and take the next step toward your
              professional goals.
            </p>

            <Link
              href="/dashboard"
              className="mt-8 inline-flex items-center rounded-xl bg-white px-6 py-3.5 font-semibold text-slate-900 transition hover:bg-violet-100"
            >
              Start Practicing <span className="ml-2">→</span>
            </Link>
          </div>
        </div>
      </section>

      {/* Contact */}
      <section
        id="contact"
        className="scroll-mt-24 border-t border-slate-200 bg-white px-6 py-16 lg:px-10"
      >
        <Contect />
      </section>

      {/* Footer */}
      <footer className="border-t border-slate-800 bg-slate-950 px-6 py-8 text-center text-sm text-slate-400">
        <p>
          © {new Date().getFullYear()} InterviewAI. Built to support your
          interview preparation.
        </p>
      </footer>
    </main>
  );
}

