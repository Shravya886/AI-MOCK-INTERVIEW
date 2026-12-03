export const dynamic = "force-dynamic";

import MobileHeader from "@/components/MobileHeader";
import { getLeaderboard } from "@/utils/queries";
import { Medal, Trophy, Users } from "lucide-react";

const LeaderboardPage = async () => {
  const leaderboard = await getLeaderboard();

  return (
    <div className="min-h-full">
      <MobileHeader />
      <div className="mx-auto max-w-4xl px-4 py-8 sm:px-6 lg:py-12">
        <div className="mb-8 flex items-center gap-4">
          <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-amber-100 text-amber-600">
            <Trophy className="h-7 w-7" />
          </div>
          <div>
            <h1 className="text-3xl font-bold text-neutral-800">Leaderboard</h1>
            <p className="mt-1 text-sm text-neutral-500">
              See how learners rank by points earned.
            </p>
          </div>
        </div>

        <section className="overflow-hidden rounded-2xl border border-neutral-200 bg-white shadow-sm">
          <div className="flex items-center justify-between border-b border-neutral-200 px-5 py-4 sm:px-6">
            <h2 className="font-semibold text-neutral-800">Top learners</h2>
            <div className="flex items-center gap-2 text-sm text-neutral-500">
              <Users className="h-4 w-4" />
              {leaderboard.length} {leaderboard.length === 1 ? "learner" : "learners"}
            </div>
          </div>

          {leaderboard.length === 0 ? (
            <div className="px-6 py-16 text-center">
              <Medal className="mx-auto h-10 w-10 text-neutral-300" />
              <p className="mt-4 font-medium text-neutral-700">
                No scores yet
              </p>
              <p className="mt-1 text-sm text-neutral-500">
                Choose a course and complete lessons to earn points.
              </p>
            </div>
          ) : (
            <ol>
              {leaderboard.map((learner, index) => (
                <li
                  key={`${learner.userName}-${index}`}
                  className="flex items-center gap-4 border-b border-neutral-100 px-5 py-4 last:border-b-0 sm:px-6"
                >
                  <span
                    className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-sm font-bold ${
                      index === 0
                        ? "bg-amber-100 text-amber-700"
                        : index === 1
                          ? "bg-slate-100 text-slate-600"
                          : index === 2
                            ? "bg-orange-100 text-orange-700"
                            : "bg-neutral-100 text-neutral-500"
                    }`}
                  >
                    {index + 1}
                  </span>
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-violet-100 font-semibold text-violet-700">
                    {learner.userName.slice(0, 1).toUpperCase()}
                  </div>
                  <span className="min-w-0 flex-1 truncate font-medium text-neutral-800">
                    {learner.userName}
                  </span>
                  <span className="shrink-0 font-semibold text-amber-600">
                    {learner.points} {learner.points === 1 ? "point" : "points"}
                  </span>
                </li>
              ))}
            </ol>
          )}
        </section>
      </div>
    </div>
  );
};

export default LeaderboardPage;
