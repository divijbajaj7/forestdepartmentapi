import { NextRequest, NextResponse } from "next/server";
import { runValidation } from "@/lib/gemini";
import { getMimeType } from "@/lib/utils";

export const maxDuration = 120; // 2 minutes for Vercel

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { documents, openaiKey, geminiKey } = body;

    // Get API keys from body or environment
    const apiKeys = {
      openai: openaiKey || process.env.OPENAI_API_KEY || undefined,
      gemini: geminiKey || process.env.GEMINI_API_KEY || undefined,
    };

    if (!apiKeys.openai && !apiKeys.gemini) {
      return NextResponse.json(
        {
          success: false,
          error: "At least one API key (OpenAI or Gemini) is required.",
        },
        { status: 400 }
      );
    }

    if (!documents || !Array.isArray(documents) || documents.length === 0) {
      return NextResponse.json(
        {
          success: false,
          error: "At least one document is required for validation.",
        },
        { status: 400 }
      );
    }

    // Transform documents
    const transformedDocs = documents.map((doc: {
      type: "url" | "file";
      url?: string;
      data?: string;
      name: string;
      mimeType?: string;
    }) => {
      if (doc.type === "url") {
        return {
          type: "url" as const,
          content: doc.url!,
          mimeType: doc.mimeType || getMimeType(doc.url!),
          name: doc.name,
        };
      } else {
        return {
          type: "base64" as const,
          content: doc.data!,
          mimeType: doc.mimeType || "image/png",
          name: doc.name,
        };
      }
    });

    // Check if any PDFs without Gemini key
    const hasPdf = transformedDocs.some(doc => doc.mimeType === "application/pdf");
    if (hasPdf && !apiKeys.gemini) {
      return NextResponse.json(
        {
          success: false,
          error: "PDF documents require a Gemini API key. Please provide a Gemini API key or convert PDFs to images.",
        },
        { status: 400 }
      );
    }

    const result = await runValidation(apiKeys, transformedDocs);

    return NextResponse.json({
      success: true,
      data: result,
    });
  } catch (error) {
    console.error("[POST /api/validate] Error:", error);

    const message = error instanceof Error ? error.message : "Unknown error occurred";

    // Handle specific OpenAI API errors
    if (message.includes("Incorrect API key") || message.includes("invalid_api_key")) {
      return NextResponse.json(
        {
          success: false,
          error: "Invalid OpenAI API key. Please check your API key and try again.",
        },
        { status: 401 }
      );
    }

    // Handle specific Gemini API errors
    if (message.includes("API_KEY_INVALID") || message.includes("API key not valid")) {
      return NextResponse.json(
        {
          success: false,
          error: "Invalid Gemini API key. Please check your API key and try again.",
        },
        { status: 401 }
      );
    }

    if (message.includes("Rate limit") || message.includes("rate_limit_exceeded") || message.includes("RESOURCE_EXHAUSTED")) {
      return NextResponse.json(
        {
          success: false,
          error: "API rate limit exceeded. Please try again later.",
        },
        { status: 429 }
      );
    }

    if (message.includes("insufficient_quota") || message.includes("billing") || message.includes("quota")) {
      return NextResponse.json(
        {
          success: false,
          error: "API quota exceeded. Please check your billing or use a different API key.",
        },
        { status: 402 }
      );
    }

    return NextResponse.json(
      {
        success: false,
        error: message,
      },
      { status: 500 }
    );
  }
}
