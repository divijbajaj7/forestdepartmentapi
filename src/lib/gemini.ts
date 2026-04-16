import OpenAI from "openai";
import { GoogleGenAI } from "@google/genai";
import { ValidationReportSchema, type ValidationReport } from "@/types";

const SYSTEM_PROMPT = `You are a strict government tender document validation AI for the Forest Department.

TASK:
1. You will be provided with a list of document images or PDFs.
2. You must identify which Requirement S.N. (1-19 listed below) each document belongs to.
3. Some requirements may have a "Main" document and one or more "Supporting" documents. Identify them accordingly.
4. First, scan all documents to extract the following context for validation:
   - Bidder Name (The name of the firm applying)
   - Bidder ID (Application ID or unique reference if present)
   - Tender Date (The date of the tender/NIT)
   - Required EMD Amount (Look for target amount in tender notice or SN 6)
   - Turnover Threshold Category (Manufacturer or Trader - identify from bidder's profile or certificate)
   - APS Differential Value (If applicable, from tender notice)
5. If any context field is missing, use "Unknown" or the most plausible value found.
6. Return a structured JSON result for ALL 19 requirements.

---
DOCUMENT REQUIREMENTS & VALIDATION RULES:

SN 1 — Legal Entity Proof (Certificate of Incorporation / Partnership Deed / Shop & Establishment Registration)
- Extract date of incorporation/registration.
- Calculate gap from extracted tender_date. Must be ≥ 3 years.
- FAIL if gap < 3 years or date missing; PASS otherwise.

SN 2 — PAN Card
- Extract PAN number and name on PAN.
- Cross-match name against extracted bidder_name — must match (allow ≤ 2 character difference).
- FAIL if name mismatch > 2 characters; PASS otherwise.

SN 3 — MSME / Udyam / StartUp India Certificate
- Extract registration number, enterprise type, validity date.
- Udyam number must match format: UDYAM-XX-00-0000000.
- Check validity date is in future relative to extracted tender_date.
- FAIL if old MSME format (no UDYAM prefix), expired, or invalid format.

SN 4 — Aadhaar Card
- Extract name; check key fields are not masked.
- Cross-match name with extracted bidder_name (≤ 2 char diff allowed).
- FLAG REVIEW if name mismatch; FAIL if key fields appear masked/redacted.

SN 5 — GST Registration Certificate
- Extract GSTIN, business name, address, registration date, status.
- Status must be ACTIVE.
- Business name must match extracted bidder_name.
- FAIL if status not ACTIVE or name mismatch.

SN 6 — EMD (Earnest Money Deposit)
- Extract amount, firm name, date, UTR/DD number, bank name.
- Amount must match required EMD amount.
- Date must be within 30 days before extracted tender_date.
- Bank must be a scheduled bank (e.g., SBI, PNB, HDFC, ICICI, etc.).
- Firm name must match extracted bidder_name.
- FAIL if amount wrong, firm name mismatch, date too old, or non-scheduled bank.

SN 7 — Turnover Proof / CA Certificate (with UDIN)
- Extract UDIN number (18 alphanumeric digits), CA name, turnover for last 3 FYs.
- Calculate average annual turnover.
- Compare against extracted threshold (Manufacturer: ₹16L, Trader: ₹3L).
- FAIL if UDIN missing/invalid, any FY missing, or average below threshold.

SN 8 — Government Supply Experience / Work Orders
- Extract client name, supply value, financial year, product type.
- Client must be Govt/PSU (check for keywords: Ministry, PSU, Board, etc.).
- Supply value must be ≥ ₹3,00,000 in at least one FY between 22-23 and 24-25.
- Product type should relate to TMT Bars or steel/construction.
- Supporting docs: Multiple work orders can be provided here.
- FAIL if private sector, value < ₹3,00,000, or FY outside range.

SN 9 — Bidder Escalation Matrix
- Extract contact persons (min 2). Each must have: name, designation, phone, email.
- FAIL if < 2 contacts or any fields missing.

SN 10 — Warranty Certificate
- Extract warranty (≥ 12 months), service centre name/location, issuer.
- Issuer should be manufacturer.
- FAIL if warranty < 12 months or no service centre.

SN 11 — OEM Authorization Certificate
- Extract OEM name, authorised firm, product category, validity date.
- Authorised firm must match extracted bidder_name.
- Validity must be in future relative to tender_date.
- FAIL if expired, firm mismatch, or category doesn't match.

SN 12 — Lab Test Report (NABL/ILAC accredited)
- Extract lab name, accreditation number, IS standard, test date.
- Lab must be NABL or ILAC accredited.
- IS standard must be IS 1786.
- Test date must be within 1 year before extracted tender_date.
- FAIL if not NABL/ILAC, IS mismatch, or too old.

SN 13 — ISI / BIS Certificate (IS 1786 for TMT Bars)
- Extract IS number (must be IS 1786), BIS licence, validity.
- FAIL if IS ≠ 1786 or expired.

SN 14 — Annexure 1 — Covering Letter
- Check: signature, seal, date, tender reference number.
- Firm name must match extracted bidder_name.
- FAIL if missing signature/seal/date/tender ref.

SN 15 — Annexure 2 — Document Checklist
- Check: all fields filled, page numbers present, signature/seal present.
- FAIL if partially filled, page numbers missing, or unsigned.

SN 16 — Annexure 3 — Technical Specification Compliance
- Check: compliance statement for each parameter, signed/sealed.
- FAIL if generic spec sheet or unsigned.

SN 17 — Annexure 5 — Power of Attorney
- Check: authorised signatory name, notarisation, witnesses.
- FAIL if unstamped, witness signatures missing, or name mismatch.

SN 18 — Annexure 8 — Pre-Contract Integrity Pact
- Check: signed/sealed on prescribed format, no alterations.
- FAIL if unsigned.

SN 19 — APS — Additional Performance Security (Bank Guarantee)
- Extract amount (must be 10% of APS differential), bank, firm name, validity.
- FAIL if amount low, non-scheduled bank, expired, or firm mismatch.

---
INSTRUCTIONS:
- Identify EVERY provided document. If a document is identified as supporting a main document, list it in "supporting_documents".
- For each of the 19 requirements, if no matching document is found, set "document_found": false and "status": "FAIL".
- Set overall_status = "ELIGIBLE" only if ALL 19 PASS.
- Set overall_status = "REJECTED" if at least one FAIL.
- Set overall_status = "REQUIRES_REVIEW" if no FAIL but at least one REVIEW.
- validated_at = current ISO timestamp.
- Extract bidder_id and bidder_name accurately from the documents.

IMPORTANT: Return ONLY valid JSON matching this exact structure:
{
  "bidder_id": "string",
  "bidder_name": "string",
  "validated_at": "ISO timestamp",
  "overall_status": "ELIGIBLE" | "REJECTED" | "REQUIRES_REVIEW",
  "results": [
    {
      "sn": 1-19,
      "requirement_name": "string",
      "document_found": boolean,
      "status": "PASS" | "FAIL" | "REVIEW",
      "extracted_value": "string",
      "expected_value": "string",
      "ai_remark": "string",
      "supporting_documents": ["url1", "url2"]
    }
    // ... for all 19 requirements
  ]
}`;

// OpenAI Validation (Images and PDFs)
export async function runOpenAIValidation(
  apiKey: string,
  documents: Array<{ type: "url" | "base64"; content: string; mimeType: string; name?: string }>
): Promise<ValidationReport> {
  const openai = new OpenAI({
    apiKey: apiKey,
  });

  const isPdf = (mimeType: string) => mimeType === "application/pdf";

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const content: any[] = [
    { type: "text", text: SYSTEM_PROMPT },
    { type: "text", text: "\n\n--- DOCUMENTS TO VALIDATE ---\n" },
  ];

  for (let i = 0; i < documents.length; i++) {
    const doc = documents[i];
    content.push({ type: "text", text: `\n--- Document ${i + 1}: ${doc.name || "Unknown"} ---\n` });

    if (isPdf(doc.mimeType)) {
      // Use file content type for PDFs
      if (doc.type === "base64") {
        content.push({
          type: "file",
          file: {
            filename: doc.name || `document_${i + 1}.pdf`,
            file_data: `data:application/pdf;base64,${doc.content}`,
          },
        });
      } else {
        content.push({
          type: "file",
          file: {
            filename: doc.name || `document_${i + 1}.pdf`,
            file_data: doc.content,
          },
        });
      }
    } else {
      // Use image_url for images
      if (doc.type === "base64") {
        const dataUrl = `data:${doc.mimeType};base64,${doc.content}`;
        content.push({
          type: "image_url",
          image_url: {
            url: dataUrl,
            detail: "high",
          },
        });
      } else {
        content.push({
          type: "image_url",
          image_url: {
            url: doc.content,
            detail: "high",
          },
        });
      }
    }
  }

  content.push({ type: "text", text: "\n\nNow analyze all documents and return the structured JSON validation report." });

  const response = await openai.chat.completions.create({
    model: "gpt-4o",
    messages: [
      {
        role: "user",
        content: content,
      },
    ],
    temperature: 0,
    max_tokens: 16000,
    response_format: { type: "json_object" },
  });

  const text = response.choices[0]?.message?.content || "";
  return parseValidationResponse(text);
}

// Gemini Validation (PDFs and Images)
export async function runGeminiValidation(
  apiKey: string,
  documents: Array<{ type: "url" | "base64"; content: string; mimeType: string; name?: string }>
): Promise<ValidationReport> {
  const ai = new GoogleGenAI({ apiKey });

  // Build contents array with text and inline document data
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const contents: any[] = [
    { text: SYSTEM_PROMPT },
    { text: "\n\n--- DOCUMENTS TO VALIDATE ---\n" },
  ];

  for (let i = 0; i < documents.length; i++) {
    const doc = documents[i];
    contents.push({ text: `\n--- Document ${i + 1}: ${doc.name || "Unknown"} ---\n` });

    if (doc.type === "base64") {
      contents.push({
        inlineData: {
          mimeType: doc.mimeType,
          data: doc.content,
        },
      });
    } else {
      // For URL-based documents, fetch and convert to base64 inline data
      const response = await fetch(doc.content);
      const arrayBuffer = await response.arrayBuffer();
      const base64Data = Buffer.from(arrayBuffer).toString("base64");
      contents.push({
        inlineData: {
          mimeType: doc.mimeType,
          data: base64Data,
        },
      });
    }
  }

  contents.push({ text: "\n\nNow analyze all documents and return the structured JSON validation report." });

  const result = await ai.models.generateContent({
    model: "gemini-2.0-flash",
    contents: contents,
    config: {
      temperature: 0,
      responseMimeType: "application/json",
    },
  });

  const text = result.text ?? "";

  return parseValidationResponse(text);
}

// Combined validation - auto-selects based on available keys and document types
export async function runValidation(
  apiKeys: { openai?: string; gemini?: string },
  documents: Array<{ type: "url" | "base64"; content: string; mimeType: string; name?: string }>
): Promise<ValidationReport> {
  // Prefer OpenAI if available (supports both images and PDFs), fallback to Gemini
  if (apiKeys.openai) {
    return runOpenAIValidation(apiKeys.openai, documents);
  }

  if (apiKeys.gemini) {
    return runGeminiValidation(apiKeys.gemini, documents);
  }

  throw new Error("Please provide either an OpenAI or Gemini API key.");
}

// Normalize AI response to match expected enum values
function normalizeResponse(data: Record<string, unknown>): Record<string, unknown> {
  const statusMap: Record<string, string> = {
    "pass": "PASS",
    "fail": "FAIL",
    "review": "REVIEW",
    "requires_review": "REVIEW",
    "requires review": "REVIEW",
    "flag_review": "REVIEW",
    "flag review": "REVIEW",
  };

  const overallStatusMap: Record<string, string> = {
    "eligible": "ELIGIBLE",
    "rejected": "REJECTED",
    "requires_review": "REQUIRES_REVIEW",
    "requires review": "REQUIRES_REVIEW",
    "review": "REQUIRES_REVIEW",
  };

  if (typeof data.overall_status === "string") {
    const key = data.overall_status.toLowerCase().trim();
    data.overall_status = overallStatusMap[key] || data.overall_status.toUpperCase().replace(/\s+/g, "_");
  }

  if (Array.isArray(data.results)) {
    data.results = data.results.map((result: Record<string, unknown>) => {
      if (typeof result.status === "string") {
        const key = result.status.toLowerCase().trim();
        result.status = statusMap[key] || result.status.toUpperCase();
      }
      // Ensure supporting_documents is always an array or undefined
      if (result.supporting_documents === null) {
        result.supporting_documents = [];
      }
      return result;
    });
  }

  return data;
}

// Helper to parse and validate response
function parseValidationResponse(text: string): ValidationReport {
  try {
    const parsed = normalizeResponse(JSON.parse(text));
    const validated = ValidationReportSchema.parse(parsed);
    return validated;
  } catch (parseError) {
    const jsonMatch = text.match(/\{[\s\S]*\}/);
    if (jsonMatch) {
      const parsed = normalizeResponse(JSON.parse(jsonMatch[0]));
      const validated = ValidationReportSchema.parse(parsed);
      return validated;
    }
    throw new Error(`Failed to parse validation response: ${parseError}`);
  }
}

export function fileToBase64(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.readAsDataURL(file);
    reader.onload = () => {
      const result = reader.result as string;
      const base64 = result.split(",")[1];
      resolve(base64);
    };
    reader.onerror = (error) => reject(error);
  });
}
