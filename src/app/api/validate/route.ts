import { NextRequest, NextResponse } from "next/server";
import { runValidation } from "@/lib/gemini";
import { getMimeType } from "@/lib/utils";

export const maxDuration = 120; // 2 minutes for Vercel

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { documents, apiKey: clientApiKey } = body;

    // Get API key from header, body, or environment
    const apiKey =
      request.headers.get("x-gemini-api-key") ||
      clientApiKey ||
      process.env.GEMINI_API_KEY;

    if (!apiKey) {
      return NextResponse.json(
        {
          success: false,
          error: "Gemini API key is required. Please provide your API key.",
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

    // Transform documents for Gemini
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
          mimeType: doc.mimeType || "application/pdf",
          name: doc.name,
        };
      }
    });

    const result = await runValidation(apiKey, transformedDocs);

    return NextResponse.json({
      success: true,
      data: result,
    });
  } catch (error) {
    console.error("[POST /api/validate] Error:", error);

    const message = error instanceof Error ? error.message : "Unknown error occurred";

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

    if (message.includes("RESOURCE_EXHAUSTED") || message.includes("quota")) {
      return NextResponse.json(
        {
          success: false,
          error: "API quota exceeded. Please try again later or use a different API key.",
        },
        { status: 429 }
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
