import { NextResponse } from "next/server";
import { auth } from "@clerk/nextjs/server";
import { currentUser } from "@clerk/nextjs/server";
import { db } from "@/utils/db";
import { MockInterview } from "@/utils/schema";
import { and, eq } from "drizzle-orm";
import { sql } from "drizzle-orm";
import { getUserOwnershipFilter } from "@/utils/ownership";

// GET /api/interviews/[id] — fetch a single interview by ID (auth-gated)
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

    const result = await db
      .select({
        mockId: MockInterview.mockId,
        jsonMockResp: MockInterview.jsonMockResp,
        jobPosition: MockInterview.jobPosition,
        jobDesc: MockInterview.jobDesc,
        jobExperience: MockInterview.jobExperience,
        interviewCategory: MockInterview.interviewCategory,
        difficulty: MockInterview.difficulty,
        questionCount: MockInterview.questionCount,
        resumeAnalysis: MockInterview.resumeAnalysis,
        visualObservations: MockInterview.visualObservations,
        createdAt: MockInterview.createdAt,
      })
      .from(MockInterview)
      .where(and(eq(MockInterview.mockId, id), ownerFilter));

    if (!result || result.length === 0) {
      return NextResponse.json({ error: "Interview not found" }, { status: 404 });
    }

    return NextResponse.json(result[0]);
  } catch (error) {
    console.error("[GET /api/interviews/[id]]", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}

export async function DELETE(request, { params }) {
  try {
    const { userId } = await auth();
    const user = await currentUser();
    if (!userId || !user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { id } = params;
    if (!id) {
      return NextResponse.json(
        { error: "Interview ID is required" },
        { status: 400 }
      );
    }

    const userEmail = user.primaryEmailAddress?.emailAddress;
    const ownerCondition = userEmail
      ? sql`("user_id" = ${userId} OR ("user_id" IS NULL AND "createdBy" = ${userEmail}))`
      : sql`"user_id" = ${userId}`;
    const result = await db.execute(sql`
      WITH owned_interview AS (
        SELECT "mockId"
        FROM "mockInterview"
        WHERE "mockId" = ${id} AND ${ownerCondition}
      ),
      deleted_answers AS (
        DELETE FROM "userAnswer"
        WHERE "mockId" IN (SELECT "mockId" FROM owned_interview)
        RETURNING "id"
      )
      DELETE FROM "mockInterview"
      WHERE "mockId" IN (SELECT "mockId" FROM owned_interview)
      RETURNING "mockId"
    `);

    if (result.rows.length === 0) {
      return NextResponse.json({ error: "Interview not found" }, { status: 404 });
    }

    return NextResponse.json({ deleted: true });
  } catch (error) {
    console.error("[DELETE /api/interviews/[id]]", error);
    return NextResponse.json(
      { error: "Unable to delete this interview." },
      { status: 500 }
    );
  }
}
