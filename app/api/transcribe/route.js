import { NextResponse } from "next/server";
import { auth } from "@clerk/nextjs/server";
import { GoogleGenAI } from "@google/genai";

export async function POST(request) {
  try {
    const { userId } = await auth();

    if (!userId) {
      return NextResponse.json(
        { error: "Unauthorized" },
        { status: 401 }
      );
    }

    const formData = await request.formData();
    const audioFile = formData.get("audio");

    if (!audioFile) {
      return NextResponse.json(
        { error: "No audio file provided" },
        { status: 400 }
      );
    }

    const arrayBuffer = await audioFile.arrayBuffer();
    const base64Audio = Buffer.from(arrayBuffer).toString("base64");

    const ai = new GoogleGenAI({
      apiKey: process.env.GEMINI_API_KEY,
    });

    const response = await ai.models.generateContent({
      model: "gemini-3.8-flash",

      contents: [
        {
          role: "user",
          parts: [
            {
              text: "Transcribe this audio accurately. Return only the spoken words. Do not explain anything or add commentary.",
            },
            {
              inlineData: {
                mimeType: audioFile.type || "audio/webm",
                data: base64Audio,
              },
            },
          ],
        },
      ],
    });

    const transcription = response.text?.trim() || "";

    console.log("Transcription:", transcription);

    return NextResponse.json({
      transcription,
    });

  } catch (error) {
    console.error("[POST /api/transcribe]", error);

    return NextResponse.json(
      {
        error: error?.message || "Transcription failed.",
      },
      { status: 500 }
    );
  }
}