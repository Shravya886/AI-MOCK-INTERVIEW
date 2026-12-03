import { NextResponse } from "next/server";
import { auth } from "@clerk/nextjs/server";
import { currentUser } from "@clerk/nextjs/server";
import { db } from "@/utils/db";
import { Question } from "@/utils/schema";
import { eq } from "drizzle-orm";
import { and } from "drizzle-orm";
import { getUserOwnershipFilter } from "@/utils/ownership";

export async function GET(request, { params }) {
  try {
    const { userId } = await auth();
    const user = await currentUser();
    if (!userId || !user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { id } = params;
    if (!id) {
      return NextResponse.json({ error: "Question ID is required" }, { status: 400 });
    }

    const ownerFilter = getUserOwnershipFilter({
      userId,
      userEmail: user.primaryEmailAddress?.emailAddress,
      userIdColumn: Question.userId,
      legacyEmailColumn: Question.createdBy,
    });

    const result = await db
      .select({
        mockId: Question.mockId,
        MockQuestionJsonResp: Question.MockQuestionJsonResp,
        jobPosition: Question.jobPosition,
        jobDesc: Question.jobDesc,
        jobExperience: Question.jobExperience,
        typeQuestion: Question.typeQuestion,
        company: Question.company,
        createdAt: Question.createdAt,
      })
      .from(Question)
      .where(and(eq(Question.mockId, id), ownerFilter));

    if (!result || result.length === 0) {
      return NextResponse.json({ error: "Questions not found" }, { status: 404 });
    }

    return NextResponse.json(result[0]);
  } catch (error) {
    console.error(`[GET /api/questions/${params.id}]`, error);
    return NextResponse.json({ error: "Failed to fetch questions details" }, { status: 500 });
  }
}
