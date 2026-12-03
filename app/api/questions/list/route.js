export const dynamic = "force-dynamic";

import { NextResponse } from "next/server";
import { auth, currentUser } from "@clerk/nextjs/server";
import { db } from "@/utils/db";
import { Question } from "@/utils/schema";
import { desc } from "drizzle-orm";
import { getUserOwnershipFilter } from "@/utils/ownership";

export async function GET(request) {
  try {
    const { userId } = await auth();
    const user = await currentUser();
    if (!userId || !user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const email = user.primaryEmailAddress?.emailAddress;

    const ownerFilter = getUserOwnershipFilter({
      userId,
      userEmail: email,
      userIdColumn: Question.userId,
      legacyEmailColumn: Question.createdBy,
    });

    const result = await db
      .select({
        mockId: Question.mockId,
        jobPosition: Question.jobPosition,
        jobDesc: Question.jobDesc,
        jobExperience: Question.jobExperience,
        typeQuestion: Question.typeQuestion,
        company: Question.company,
        createdAt: Question.createdAt,
      })
      .from(Question)
      .where(ownerFilter)
      .orderBy(desc(Question.id));

    return NextResponse.json(result);
  } catch (error) {
    console.error("[GET /api/questions/list]", error);
    return NextResponse.json({ error: "Failed to fetch question list" }, { status: 500 });
  }
}
