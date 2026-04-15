import { z } from "zod";

// Document result for each of the 19 requirements
export const DocumentResultSchema = z.object({
  sn: z.number().min(1).max(19),
  requirement_name: z.string(),
  document_found: z.boolean(),
  status: z.enum(["PASS", "FAIL", "REVIEW"]),
  extracted_value: z.string(),
  expected_value: z.string(),
  ai_remark: z.string(),
  supporting_documents: z.array(z.string()).optional(),
});

export type DocumentResult = z.infer<typeof DocumentResultSchema>;

// Full validation report
export const ValidationReportSchema = z.object({
  bidder_id: z.string(),
  bidder_name: z.string(),
  validated_at: z.string(),
  overall_status: z.enum(["ELIGIBLE", "REJECTED", "REQUIRES_REVIEW"]),
  results: z.array(DocumentResultSchema),
});

export type ValidationReport = z.infer<typeof ValidationReportSchema>;

// API request types
export interface ValidateRequest {
  documentUrls: string[];
  apiKey?: string;
}

export interface UploadedFile {
  name: string;
  type: string;
  size: number;
  data: string; // base64
}

// The 19 document requirements
export const REQUIREMENTS = [
  { sn: 1, name: "Legal Entity Proof", description: "Certificate of Incorporation / Partnership Deed / Shop & Establishment Registration (must be >= 3 years old)" },
  { sn: 2, name: "PAN Card", description: "PAN number and name must match bidder name" },
  { sn: 3, name: "MSME / Udyam / StartUp India Certificate", description: "Valid Udyam registration (UDYAM-XX-00-0000000 format)" },
  { sn: 4, name: "Aadhaar Card", description: "Name must match bidder, key fields not masked" },
  { sn: 5, name: "GST Registration Certificate", description: "Status must be ACTIVE, name must match bidder" },
  { sn: 6, name: "EMD (Earnest Money Deposit)", description: "Amount must match required EMD, from scheduled bank" },
  { sn: 7, name: "Turnover Proof / CA Certificate", description: "With UDIN, average turnover >= threshold" },
  { sn: 8, name: "Government Supply Experience", description: "Work orders >= 3L from Govt/PSU in FY 22-25" },
  { sn: 9, name: "Bidder Escalation Matrix", description: "Min 2 contacts with name, designation, phone, email" },
  { sn: 10, name: "Warranty Certificate", description: ">= 12 months warranty with service centre" },
  { sn: 11, name: "OEM Authorization Certificate", description: "Valid authorization from manufacturer" },
  { sn: 12, name: "Lab Test Report (NABL/ILAC)", description: "IS 1786 standard, within 1 year" },
  { sn: 13, name: "ISI / BIS Certificate", description: "IS 1786 for TMT Bars, valid license" },
  { sn: 14, name: "Annexure 1 - Covering Letter", description: "Signed, sealed, dated with tender reference" },
  { sn: 15, name: "Annexure 2 - Document Checklist", description: "All fields filled, page numbers, signed" },
  { sn: 16, name: "Annexure 3 - Technical Spec Compliance", description: "Compliance for each parameter, signed" },
  { sn: 17, name: "Annexure 5 - Power of Attorney", description: "Notarized with witnesses" },
  { sn: 18, name: "Annexure 8 - Pre-Contract Integrity Pact", description: "Signed on prescribed format" },
  { sn: 19, name: "APS - Additional Performance Security", description: "Bank Guarantee, 10% of APS differential" },
] as const;

export type Requirement = typeof REQUIREMENTS[number];
