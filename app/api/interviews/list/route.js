export const dynamic = "force-dynamic";

import { NextResponse } from "next/server";
import { auth, currentUser } from "@clerk/nextjs/server";
import { db } from "@/utils/db";
import { MockInterview, UserAnswer } from "@/utils/schema";
import { avg, count, desc, sql } from "drizzle-orm";
import { getUserOwnershipFilter } from "@/utils/ownership";

// GET /api/interviews/list — fetch all interviews for the currently logged-in user
export async function GET() {
  try {
    const { userId } = await auth();
    const user = await currentUser();
    if (!userId || !user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const userEmail = user.primaryEmailAddress?.emailAddress;
    const ownerFilter = getUserOwnershipFilter({
      userId,
      userEmail,
      userIdColumn: MockInterview.userId,
      legacyEmailColumn: MockInterview.createdBy,
    });

    const result = await db
      .select({
        mockId: MockInterview.mockId,
        jobPosition: MockInterview.jobPosition,
        jobExperience: MockInterview.jobExperience,
        interviewCategory: MockInterview.interviewCategory,
        difficulty: MockInterview.difficulty,
        questionCount: MockInterview.questionCount,
        createdAt: MockInterview.createdAt,
      })
      .from(MockInterview)
      .where(ownerFilter)
      .orderBy(desc(MockInterview.id));

    const answerOwnerFilter = getUserOwnershipFilter({
      userId,
      userEmail,
      userIdColumn: UserAnswer.userId,
      legacyEmailColumn: UserAnswer.userEmail,
    });
    const answerSummaries = await db
      .select({
        mockId: UserAnswer.mockIdRef,
        answerCount: count(UserAnswer.id),
        averageRating: avg(sql`NULLIF(${UserAnswer.rating}, '')::numeric`),
      })
      .from(UserAnswer)
      .where(answerOwnerFilter)
      .groupBy(UserAnswer.mockIdRef);

    const summaryByInterview = new Map(
      answerSummaries.map((summary) => [
        summary.mockId,
        {
          answerCount: Number(summary.answerCount),
          averageRating: Number(summary.averageRating ?? 0),
        },
      ])
    );

    return NextResponse.json(
      result.map((interview) => {
        const summary = summaryByInterview.get(interview.mockId) ?? {
          answerCount: 0,
          averageRating: 0,
        };
        const questionCount = Math.max(1, Number(interview.questionCount) || 5);

        return {
          ...interview,
          answerCount: summary.answerCount,
          averageRating: Number(summary.averageRating.toFixed(1)),
          completionPercent: Math.min(
            100,
            Math.round((summary.answerCount / questionCount) * 100)
          ),
        };
      })
    );
  } catch (error) {
    console.error("[GET /api/interviews/list]", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
