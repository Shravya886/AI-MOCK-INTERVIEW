import { NextResponse } from "next/server";
import { auth } from "@clerk/nextjs/server";
import { rateLimit } from "@/utils/rateLimit";
import {
  GeminiConfigurationError,
  GeminiResponseError,
  generateGeminiText,
} from "@/utils/gemini";

export const runtime = "nodejs";

const MAX_AUDIO_SIZE = 15 * 1024 * 1024;
const SUPPORTED_AUDIO_TYPES = new Set([
  "audio/webm",
  "audio/ogg",
  "audio/mp4",
  "audio/mpeg",
  "audio/wav",
  "audio/x-wav",
  "audio/aac",
]);

export async function POST(request) {
  try {
    const { userId } = await auth();

    if (!userId) {
      return NextResponse.json(
        { error: "Unauthorized" },
        { status: 401 }
      );
    }

    const rateLimitResult = rateLimit(`transcribe:${userId}`, {
      limit: 10,
      windowMs: 5 * 60_000,
    });
    if (!rateLimitResult.success) {
      return NextResponse.json(
        { error: "Too many transcription requests. Please wait before trying again." },
        {
          status: 429,
          headers: {
            "Retry-After": String(
              Math.ceil((rateLimitResult.resetAt - Date.now()) / 1000)
            ),
          },
        }
      );
    }

    const formData = await request.formData();
    const audioFile = formData.get("audio");

    if (
      !audioFile ||
      typeof audioFile.arrayBuffer !== "function" ||
      typeof audioFile.type !== "string"
    ) {
      return NextResponse.json(
        { error: "No audio file provided" },
        { status: 400 }
      );
    }

    const mimeType = audioFile.type.split(";")[0].trim().toLowerCase();
    if (!SUPPORTED_AUDIO_TYPES.has(mimeType)) {
      return NextResponse.json(
        { error: "Unsupported audio format. Record audio as WebM, Ogg, MP4, WAV, or AAC." },
        { status: 415 }
      );
    }

    if (audioFile.size === 0 || audioFile.size > MAX_AUDIO_SIZE) {
      return NextResponse.json(
        { error: "Audio must be non-empty and no larger than 15 MB." },
        { status: 413 }
      );
    }

    const arrayBuffer = await audioFile.arrayBuffer();
    const base64Audio = Buffer.from(arrayBuffer).toString("base64");

    const transcription = await generateGeminiText([
      {
        role: "user",
        parts: [
          {
            text: "Transcribe this audio accurately. Return only the spoken words. Do not explain anything or add commentary.",
          },
          {
            inlineData: {
              mimeType,
              data: base64Audio,
            },
          },
        ],
      },
    ]);

    return NextResponse.json({
      transcription,
    });
  } catch (error) {
    console.error("[POST /api/transcribe]", error);

    if (error instanceof GeminiConfigurationError) {
      return NextResponse.json(
        { error: "Transcription is temporarily unavailable." },
        { status: 503 }
      );
    }
    if (error instanceof GeminiResponseError) {
      return NextResponse.json(
        { error: "No speech could be transcribed from this audio." },
        { status: 422 }
      );
    }

    return NextResponse.json(
      {
        error: "Transcription failed. Please try again.",
      },
      { status: 502 }
    );
  }
}