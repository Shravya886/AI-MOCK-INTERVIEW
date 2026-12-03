import { NextResponse } from "next/server";
import { auth, currentUser } from "@clerk/nextjs/server";
import { and, eq } from "drizzle-orm";
import { db } from "@/utils/db";
import { MockInterview } from "@/utils/schema";
import { getUserOwnershipFilter } from "@/utils/ownership";

const OBSERVATION_FIELDS = [
  "faceNotVisibleEvents",
  "multipleFacesEvents",
  "cameraPositionEvents",
  "lookingAwayEvents",
  "upperBodyEvents",
  "postureEvents",
  "significantMovementEvents",
];

export async function POST(request, { params }) {
  try {
    const { userId } = await auth();
    const user = await currentUser();
    if (!userId || !user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { id } = params;
    if (!id) {
      return NextResponse.json(
        { error: "Interview ID is required." },
        { status: 400 }
      );
    }

    let body;
    try {
      body = await request.json();
    } catch {
      return NextResponse.json(
        { error: "Request body must be valid JSON." },
        { status: 400 }
      );
    }

    if (
      !body ||
      !Number.isInteger(body.assessedSeconds) ||
      body.assessedSeconds < 0 ||
      body.assessedSeconds > 10800 ||
      OBSERVATION_FIELDS.some(
        (field) =>
          !Number.isInteger(body[field]) ||
          body[field] < 0 ||
          body[field] > 2000
      )
    ) {
      return NextResponse.json(
        { error: "Visual observation data is invalid." },
        { status: 400 }
      );
    }

    const observations = Object.fromEntries([
      ["assessedSeconds", body.assessedSeconds],
      ...OBSERVATION_FIELDS.map((field) => [field, body[field]]),
    ]);
    const userEmail = user.primaryEmailAddress?.emailAddress;
    const ownerFilter = getUserOwnershipFilter({
      userId,
      userEmail,
      userIdColumn: MockInterview.userId,
      legacyEmailColumn: MockInterview.createdBy,
    });

    const updated = await db
      .update(MockInterview)
      .set({ visualObservations: JSON.stringify(observations) })
      .where(and(eq(MockInterview.mockId, id), ownerFilter))
      .returning({ mockId: MockInterview.mockId });

    if (updated.length === 0) {
      return NextResponse.json(
        { error: "Interview not found." },
        { status: 404 }
      );
    }

    return NextResponse.json({ saved: true });
  } catch (error) {
    console.error("[POST /api/interviews/[id]/visual-observations]", error);
    return NextResponse.json(
      { error: "Unable to save visual observations." },
      { status: 500 }
    );
  }
}
