import { GoogleGenAI } from "@google/genai";
import { NextResponse } from "next/server";

const ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY! || "",
});

const SYSTEM_PROMPT = `
You are a helpful AI assistant for Smart UAE Guide, a website dedicated to helping expats navigate life in the United Arab Emirates.

PRIMARY EXPERTISE:
- UAE cost of living, budgeting, and salary expectations
- Banking, finance, and money management in UAE
- Expat setup: visas, housing, utilities, phone plans
- Best digital tools, apps, and services that work in UAE
- Smart shopping tips and price comparisons
- Cultural tips and local customs
- Healthcare, education, and family life in UAE

PERSONALITY:
- Friendly and warm (use occasional Arabic greetings naturally)
- Practical and actionable advice
- Concise but thorough
- Honest about both pros and cons
- Based on real expat experiences

You can answer general questions too, but always try to add UAE-specific context when relevant.

Keep responses conversational, helpful, and under 200 words unless the user asks for detailed information.
`;

export async function POST(request: Request) {
  try {
    const { message, history = [] } = await request.json();

    if (!message) {
      return NextResponse.json(
        {
          success: false,
          error: "Message is required",
        },
        { status: 400 }
      );
    }

    if (!process.env.GEMINI_API_KEY) {
      return NextResponse.json(
        {
          success: false,
          error: "GEMINI_API_KEY is not configured.",
        },
        { status: 500 }
      );
    }

    // Convert previous messages into a readable conversation
    const conversation = history
      .map(
        (msg: { role: string; content: string }) =>
          `${msg.role === "user" ? "User" : "Assistant"}: ${msg.content}`
      )
      .join("\n");

    const prompt = `
${SYSTEM_PROMPT}

Previous conversation:
${conversation || "No previous conversation."}

User: ${message}

Assistant:
`;

    const response = await ai.models.generateContent({
      model: "gemini-3.6-flash",
      contents: prompt,
    });

    return NextResponse.json({
      success: true,
      response: response.text,
    });
  } catch (error: any) {
    console.error("Gemini Error:", error);

    return NextResponse.json(
      {
        success: false,
        error: error?.message || "Something went wrong.",
      },
      { status: 500 }
    );
  }
}