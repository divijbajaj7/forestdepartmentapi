"use server";

import { runValidation } from "@/lib/gemini";
import { getMimeType } from "@/lib/utils";
import { type ValidationReport } from "@/types";

interface DocumentInput {
  type: "url" | "file";
  url?: string;
  data?: string;
  name: string;
  mimeType?: string;
}

interface ValidateResult {
  success: boolean;
  data?: ValidationReport;
  error?: string;
}

export async function validateDocuments(
  documents: DocumentInput[],
  openaiKey?: string,
  geminiKey?: string
): Promise<ValidateResult> {
  try {
    const apiKeys = {
      openai: openaiKey || process.env.OPENAI_API_KEY || undefined,
      gemini: geminiKey || process.env.GEMINI_API_KEY || undefined,
    };

    if (!apiKeys.openai && !apiKeys.gemini) {
      return {
        success: false,
        error: "At least one API key (OpenAI or Gemini) is required.",
      };
    }

    if (!documents || documents.length === 0) {
      return {
        success: false,
        error: "At least one document is required for validation.",
      };
    }

    const transformedDocs = documents.map((doc) => {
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

    const result = await runValidation(apiKeys, transformedDocs);

    return {
      success: true,
      data: result,
    };
  } catch (error) {
    console.error("[validateDocuments] Error:", error);

    const message = error instanceof Error ? error.message : "Unknown error occurred";

    if (message.includes("Incorrect API key") || message.includes("invalid_api_key")) {
      return { success: false, error: "Invalid OpenAI API key. Please check your API key and try again." };
    }

    if (message.includes("API_KEY_INVALID") || message.includes("API key not valid")) {
      return { success: false, error: "Invalid Gemini API key. Please check your API key and try again." };
    }

    if (message.includes("Rate limit") || message.includes("rate_limit_exceeded") || message.includes("RESOURCE_EXHAUSTED")) {
      return { success: false, error: "API rate limit exceeded. Please try again later." };
    }

    if (message.includes("insufficient_quota") || message.includes("billing") || message.includes("quota")) {
      return { success: false, error: "API quota exceeded. Please check your billing or use a different API key." };
    }

    return { success: false, error: message };
  }
}
