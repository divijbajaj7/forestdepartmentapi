"use client";

import { useState } from "react";
import { Header } from "@/components/Header";
import { ApiKeyInput } from "@/components/ApiKeyInput";
import { FileUploader, type DocumentItem } from "@/components/FileUploader";
import { ValidationResults } from "@/components/ValidationResults";
import { type ValidationReport } from "@/types";
import { Loader2, AlertCircle, ArrowRight, ArrowLeft, CheckCircle } from "lucide-react";

type Step = "api-key" | "upload" | "validating" | "results";

export default function ValidatePage() {
  const [step, setStep] = useState<Step>("api-key");
  const [openaiKey, setOpenaiKey] = useState("");
  const [geminiKey, setGeminiKey] = useState("");
  const [documents, setDocuments] = useState<DocumentItem[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [report, setReport] = useState<ValidationReport | null>(null);

  const hasAnyKey = openaiKey || geminiKey;
  const hasPdfDocuments = documents.some((doc) => doc.mimeType === "application/pdf");

  const handleStartValidation = async () => {
    if (documents.length === 0) {
      setError("Please add at least one document");
      return;
    }

    if (hasPdfDocuments && !geminiKey) {
      setError("PDF documents require a Gemini API key. Please add a Gemini key or use image files only.");
      return;
    }

    if (!hasAnyKey) {
      setError("Please provide at least one API key");
      return;
    }

    setError(null);
    setStep("validating");

    try {
      const response = await fetch("/api/validate", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          documents: documents.map((doc) => ({
            type: doc.type,
            name: doc.name,
            mimeType: doc.mimeType,
            ...(doc.type === "url" ? { url: doc.url } : { data: doc.data }),
          })),
          openaiKey: openaiKey || undefined,
          geminiKey: geminiKey || undefined,
        }),
      });

      const result = await response.json();

      if (!result.success) {
        throw new Error(result.error || "Validation failed");
      }

      setReport(result.data);
      setStep("results");
    } catch (err) {
      setError(err instanceof Error ? err.message : "An unexpected error occurred");
      setStep("upload");
    }
  };

  const handleNewValidation = () => {
    setDocuments([]);
    setReport(null);
    setError(null);
    setStep("upload");
  };

  const handleReset = () => {
    setDocuments([]);
    setReport(null);
    setError(null);
    setStep("api-key");
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <Header />

      <main className="container mx-auto px-4 py-8 max-w-4xl">
        {/* Progress Steps */}
        {step !== "results" && (
          <div className="mb-8">
            <div className="flex items-center justify-center gap-4">
              <StepIndicator
                number={1}
                label="API Keys"
                active={step === "api-key"}
                completed={step === "upload" || step === "validating"}
              />
              <div className="w-12 h-0.5 bg-gray-200" />
              <StepIndicator
                number={2}
                label="Documents"
                active={step === "upload"}
                completed={step === "validating"}
              />
              <div className="w-12 h-0.5 bg-gray-200" />
              <StepIndicator
                number={3}
                label="Validate"
                active={step === "validating"}
                completed={false}
              />
            </div>
          </div>
        )}

        {/* Step 1: API Keys */}
        {step === "api-key" && (
          <div className="bg-white rounded-xl shadow-sm border p-6 md:p-8">
            <h2 className="text-2xl font-bold text-gray-800 mb-2">
              Step 1: Enter Your API Keys
            </h2>
            <p className="text-gray-600 mb-6">
              Provide at least one API key. Use Gemini for PDFs, or OpenAI/Gemini for images.
            </p>

            <ApiKeyInput
              openaiKey={openaiKey}
              geminiKey={geminiKey}
              onOpenAIChange={setOpenaiKey}
              onGeminiChange={setGeminiKey}
            />

            <div className="mt-8 flex justify-end">
              <button
                onClick={() => setStep("upload")}
                disabled={!hasAnyKey}
                className="flex items-center gap-2 bg-green-600 text-white px-6 py-3 rounded-lg font-medium hover:bg-green-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
              >
                Continue
                <ArrowRight className="h-4 w-4" />
              </button>
            </div>
          </div>
        )}

        {/* Step 2: Upload Documents */}
        {step === "upload" && (
          <div className="bg-white rounded-xl shadow-sm border p-6 md:p-8">
            <h2 className="text-2xl font-bold text-gray-800 mb-2">
              Step 2: Add Documents
            </h2>
            <p className="text-gray-600 mb-6">
              Upload your tender documents or add URLs to documents stored online.
              {geminiKey ? " PDF, PNG, JPG, WebP supported." : " PNG, JPG, WebP supported (add Gemini key for PDFs)."}
            </p>

            <FileUploader documents={documents} onChange={setDocuments} />

            {/* Warning if PDF without Gemini key */}
            {hasPdfDocuments && !geminiKey && (
              <div className="mt-4 p-4 bg-yellow-50 border border-yellow-200 rounded-lg flex items-start gap-3">
                <AlertCircle className="h-5 w-5 text-yellow-500 flex-shrink-0 mt-0.5" />
                <div>
                  <p className="font-medium text-yellow-800">PDF Requires Gemini API Key</p>
                  <p className="text-sm text-yellow-600">
                    You have PDF files but no Gemini API key. Please go back and add a Gemini key, or remove the PDFs.
                  </p>
                </div>
              </div>
            )}

            {error && (
              <div className="mt-4 p-4 bg-red-50 border border-red-200 rounded-lg flex items-start gap-3">
                <AlertCircle className="h-5 w-5 text-red-500 flex-shrink-0 mt-0.5" />
                <div>
                  <p className="font-medium text-red-800">Validation Error</p>
                  <p className="text-sm text-red-600">{error}</p>
                </div>
              </div>
            )}

            <div className="mt-8 flex justify-between">
              <button
                onClick={() => setStep("api-key")}
                className="flex items-center gap-2 text-gray-600 hover:text-gray-800 transition-colors"
              >
                <ArrowLeft className="h-4 w-4" />
                Back
              </button>
              <button
                onClick={handleStartValidation}
                disabled={documents.length === 0 || (hasPdfDocuments && !geminiKey)}
                className="flex items-center gap-2 bg-green-600 text-white px-6 py-3 rounded-lg font-medium hover:bg-green-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
              >
                Start Validation
                <ArrowRight className="h-4 w-4" />
              </button>
            </div>

            {/* Sample URLs */}
            <div className="mt-8 p-4 bg-gray-50 border border-gray-200 rounded-lg">
              <p className="text-sm font-medium text-gray-700 mb-2">Sample Document URLs (for testing with Gemini):</p>
              <div className="text-xs text-gray-500 space-y-1 font-mono overflow-x-auto">
                <p>https://uqqyaymisipxlpmsspjm.supabase.co/storage/v1/object/public/forest_validation_docs/17658908548022.pdf</p>
                <p>https://uqqyaymisipxlpmsspjm.supabase.co/storage/v1/object/public/forest_validation_docs/17658908643428.pdf</p>
              </div>
              <p className="text-xs text-gray-400 mt-2">
                These are PDF documents - requires Gemini API key.
              </p>
            </div>
          </div>
        )}

        {/* Step 3: Validating */}
        {step === "validating" && (
          <div className="bg-white rounded-xl shadow-sm border p-8 md:p-12 text-center">
            <Loader2 className="h-16 w-16 text-green-600 animate-spin mx-auto mb-6" />
            <h2 className="text-2xl font-bold text-gray-800 mb-2">
              Validating Documents
            </h2>
            <p className="text-gray-600 mb-4">
              AI is analyzing your {documents.length} document{documents.length !== 1 ? "s" : ""}...
            </p>
            <p className="text-sm text-gray-400">
              This may take 30-60 seconds depending on the number of documents.
            </p>

            <div className="mt-8 max-w-md mx-auto">
              <div className="h-2 bg-gray-200 rounded-full overflow-hidden">
                <div className="h-full bg-green-600 rounded-full animate-pulse" style={{ width: "60%" }} />
              </div>
            </div>
          </div>
        )}

        {/* Step 4: Results */}
        {step === "results" && report && (
          <div>
            <div className="mb-6 flex items-center justify-between">
              <h2 className="text-2xl font-bold text-gray-800">Validation Results</h2>
              <button
                onClick={handleReset}
                className="text-sm text-gray-500 hover:text-gray-700"
              >
                Start Over
              </button>
            </div>
            <ValidationResults report={report} onNewValidation={handleNewValidation} />
          </div>
        )}
      </main>
    </div>
  );
}

function StepIndicator({
  number,
  label,
  active,
  completed,
}: {
  number: number;
  label: string;
  active: boolean;
  completed: boolean;
}) {
  return (
    <div className="flex flex-col items-center gap-2">
      <div
        className={`w-10 h-10 rounded-full flex items-center justify-center font-semibold transition-colors ${
          active
            ? "bg-green-600 text-white"
            : completed
            ? "bg-green-100 text-green-700"
            : "bg-gray-200 text-gray-500"
        }`}
      >
        {completed && !active ? <CheckCircle className="h-5 w-5" /> : number}
      </div>
      <span
        className={`text-sm font-medium ${
          active ? "text-green-600" : completed ? "text-green-700" : "text-gray-500"
        }`}
      >
        {label}
      </span>
    </div>
  );
}
