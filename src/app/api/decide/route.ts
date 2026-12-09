
import OpenAI from "openai";
import { NextResponse } from "next/server";

const gemini = new OpenAI({
  apiKey: process.env.GEMINI_API_KEY,
  baseURL: "https://generativelanguage.googleapis.com/v1beta/openai/",
  maxRetries: 2,
  timeout: 30000,
});

export async function POST(request: Request) {
  try {
    if (!process.env.GEMINI_API_KEY) {
      return NextResponse.json(
        { error: "GEMINI_API_KEY is missing from .env.local" },
        { status: 500 }
      );
    }

    const { prompt, input } = await request.json();

    if (
      typeof prompt !== "string" ||
      typeof input !== "string" ||
      !prompt.trim() ||
      !input.trim()
    ) {
      return NextResponse.json(
        { error: "Both prompt and input are required." },
        { status: 400 }
      );
    }

    const completion = await gemini.chat.completions.create({
      model: "gemini-3.5-flash-lite",
      messages: [
        {
          role: "system",
          content:
            "You are an AI decision engine. Evaluate the input against the decision prompt. Return exactly one word: YES or NO. Do not explain.",
        },
        {
          role: "user",
          content: `Decision prompt: ${prompt}\n\nInput: ${input}`,
        },
      ],
      max_tokens: 10,
    });

    const answer = completion.choices[0]?.message?.content
      ?.trim()
      .toUpperCase();

    const decision = answer?.match(/\b(YES|NO)\b/)?.[0];

    if (!decision) {
      return NextResponse.json(
        { error: "AI returned an invalid decision." },
        { status: 502 }
      );
    }

    return NextResponse.json({
      decision,
      model: completion.model,
    });
  } catch (error) {
    console.error("Gemini API error:", error);

    const status =
      error instanceof OpenAI.APIError ? error.status : undefined;

    return NextResponse.json(
      {
        error:
          status === 503 || status === 429
            ? "Gemini is temporarily busy. Please try again shortly."
            : "Failed to evaluate the decision.",
      },
      { status: status === 503 || status === 429 ? status : 500 }
    );
  }
}

