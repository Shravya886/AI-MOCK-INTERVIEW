import { NextResponse } from "next/server";
import { auth } from "@clerk/nextjs/server";
import { currentUser } from "@clerk/nextjs/server";
import { db } from "@/utils/db";
import { MockInterview, UserAnswer } from "@/utils/schema";
import { and, asc, eq } from "drizzle-orm";
import { getUserOwnershipFilter } from "@/utils/ownership";

// GET /api/interviews/[id]/feedback — fetch all answers+feedback for an interview
export async function GET(request, { params }) {
  try {
    const { userId } = await auth();
    const user = await currentUser();
    if (!userId || !user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { id } = params;
    if (!id) {
      return NextResponse.json({ error: "Interview ID is required" }, { status: 400 });
    }

    const userEmail = user.primaryEmailAddress?.emailAddress;
    const ownerFilter = getUserOwnershipFilter({
      userId,
      userEmail,
      userIdColumn: MockInterview.userId,
      legacyEmailColumn: MockInterview.createdBy,
    });
    const ownedInterview = await db
      .select({ id: MockInterview.id })
      .from(MockInterview)
      .where(and(eq(MockInterview.mockId, id), ownerFilter))
      .limit(1);

    if (ownedInterview.length === 0) {
      return NextResponse.json({ error: "Interview not found" }, { status: 404 });
    }

    const answerOwnerFilter = getUserOwnershipFilter({
      userId,
      userEmail,
      userIdColumn: UserAnswer.userId,
      legacyEmailColumn: UserAnswer.userEmail,
    });
    const result = await db
      .select({
        question: UserAnswer.question,
        correctAns: UserAnswer.correctAns,
        userAns: UserAnswer.userAns,
        feedback: UserAnswer.feedback,
        rating: UserAnswer.rating,
        evaluation: UserAnswer.evaluation,
        voiceAnalysis: UserAnswer.voiceAnalysis,
      })
      .from(UserAnswer)
      .where(and(eq(UserAnswer.mockIdRef, id), answerOwnerFilter))
      .orderBy(asc(UserAnswer.id));

    return NextResponse.json(
      result.map((answer) => ({
        ...answer,
        evaluation: answer.evaluation
          ? JSON.parse(answer.evaluation)
          : null,
        voiceAnalysis: answer.voiceAnalysis
          ? JSON.parse(answer.voiceAnalysis)
          : null,
      }))
    );
  } catch (error) {
    console.error("[GET /api/interviews/[id]/feedback]", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
