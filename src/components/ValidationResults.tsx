"use client";

import { useState } from "react";
import {
  CheckCircle,
  XCircle,
  AlertCircle,
  ChevronDown,
  ChevronUp,
  Download,
  RefreshCw,
  Copy,
  Check,
} from "lucide-react";
import { type ValidationReport, type DocumentResult, REQUIREMENTS } from "@/types";
import { cn } from "@/lib/utils";

interface ValidationResultsProps {
  report: ValidationReport;
  onNewValidation: () => void;
}

export function ValidationResults({ report, onNewValidation }: ValidationResultsProps) {
  const [expandedRows, setExpandedRows] = useState<Set<number>>(new Set());
  const [copied, setCopied] = useState(false);

  const toggleRow = (sn: number) => {
    const newExpanded = new Set(expandedRows);
    if (newExpanded.has(sn)) {
      newExpanded.delete(sn);
    } else {
      newExpanded.add(sn);
    }
    setExpandedRows(newExpanded);
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case "PASS":
        return <CheckCircle className="h-5 w-5 text-green-500" />;
      case "FAIL":
        return <XCircle className="h-5 w-5 text-red-500" />;
      case "REVIEW":
        return <AlertCircle className="h-5 w-5 text-yellow-500" />;
      default:
        return null;
    }
  };

  const getOverallStatusColor = (status: string) => {
    switch (status) {
      case "ELIGIBLE":
        return "bg-green-100 text-green-800 border-green-200";
      case "REJECTED":
        return "bg-red-100 text-red-800 border-red-200";
      case "REQUIRES_REVIEW":
        return "bg-yellow-100 text-yellow-800 border-yellow-200";
      default:
        return "bg-gray-100 text-gray-800 border-gray-200";
    }
  };

  const downloadAsJson = () => {
    const blob = new Blob([JSON.stringify(report, null, 2)], {
      type: "application/json",
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `validation-report-${report.bidder_id || "unknown"}-${new Date().toISOString().split("T")[0]}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const copyToClipboard = async () => {
    await navigator.clipboard.writeText(JSON.stringify(report, null, 2));
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const passCount = report.results.filter((r) => r.status === "PASS").length;
  const failCount = report.results.filter((r) => r.status === "FAIL").length;
  const reviewCount = report.results.filter((r) => r.status === "REVIEW").length;

  return (
    <div className="space-y-6">
      {/* Summary Card */}
      <div className="bg-white rounded-xl shadow-sm border p-6">
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          <div>
            <h2 className="text-2xl font-bold text-gray-800">{report.bidder_name || "Unknown Bidder"}</h2>
            <p className="text-gray-500">Bidder ID: {report.bidder_id || "N/A"}</p>
            <p className="text-sm text-gray-400">
              Validated: {new Date(report.validated_at).toLocaleString()}
            </p>
          </div>
          <div
            className={cn(
              "px-6 py-3 rounded-lg border text-center font-semibold text-lg",
              getOverallStatusColor(report.overall_status)
            )}
          >
            {report.overall_status.replace("_", " ")}
          </div>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-3 gap-4 mt-6">
          <div className="bg-green-50 rounded-lg p-4 text-center">
            <p className="text-3xl font-bold text-green-600">{passCount}</p>
            <p className="text-sm text-green-700">Passed</p>
          </div>
          <div className="bg-red-50 rounded-lg p-4 text-center">
            <p className="text-3xl font-bold text-red-600">{failCount}</p>
            <p className="text-sm text-red-700">Failed</p>
          </div>
          <div className="bg-yellow-50 rounded-lg p-4 text-center">
            <p className="text-3xl font-bold text-yellow-600">{reviewCount}</p>
            <p className="text-sm text-yellow-700">Review</p>
          </div>
        </div>

        {/* Actions */}
        <div className="flex flex-wrap gap-3 mt-6">
          <button
            onClick={downloadAsJson}
            className="flex items-center gap-2 px-4 py-2 bg-gray-100 hover:bg-gray-200 rounded-lg transition-colors"
          >
            <Download className="h-4 w-4" />
            Download JSON
          </button>
          <button
            onClick={copyToClipboard}
            className="flex items-center gap-2 px-4 py-2 bg-gray-100 hover:bg-gray-200 rounded-lg transition-colors"
          >
            {copied ? <Check className="h-4 w-4 text-green-500" /> : <Copy className="h-4 w-4" />}
            {copied ? "Copied!" : "Copy JSON"}
          </button>
          <button
            onClick={onNewValidation}
            className="flex items-center gap-2 px-4 py-2 bg-green-600 text-white hover:bg-green-700 rounded-lg transition-colors ml-auto"
          >
            <RefreshCw className="h-4 w-4" />
            New Validation
          </button>
        </div>
      </div>

      {/* Detailed Results */}
      <div className="bg-white rounded-xl shadow-sm border overflow-hidden">
        <div className="p-4 border-b bg-gray-50">
          <h3 className="font-semibold text-gray-800">Detailed Results</h3>
          <p className="text-sm text-gray-500">Click on a row to expand details</p>
        </div>

        <div className="divide-y">
          {REQUIREMENTS.map((req) => {
            const result = report.results.find((r) => r.sn === req.sn);
            const isExpanded = expandedRows.has(req.sn);

            return (
              <div key={req.sn} className="hover:bg-gray-50">
                <button
                  onClick={() => toggleRow(req.sn)}
                  className="w-full p-4 flex items-center gap-4 text-left"
                >
                  <span className="text-sm font-medium text-gray-400 w-8">
                    {String(req.sn).padStart(2, "0")}
                  </span>
                  {result ? (
                    getStatusIcon(result.status)
                  ) : (
                    <XCircle className="h-5 w-5 text-gray-300" />
                  )}
                  <div className="flex-1 min-w-0">
                    <p className="font-medium text-gray-800 truncate">{req.name}</p>
                    {result && (
                      <p className="text-sm text-gray-500 truncate">
                        {result.document_found ? result.ai_remark : "Document not found"}
                      </p>
                    )}
                  </div>
                  <span
                    className={cn(
                      "px-2 py-1 text-xs font-medium rounded",
                      result?.status === "PASS" && "bg-green-100 text-green-700",
                      result?.status === "FAIL" && "bg-red-100 text-red-700",
                      result?.status === "REVIEW" && "bg-yellow-100 text-yellow-700",
                      !result && "bg-gray-100 text-gray-500"
                    )}
                  >
                    {result?.status || "N/A"}
                  </span>
                  {isExpanded ? (
                    <ChevronUp className="h-5 w-5 text-gray-400" />
                  ) : (
                    <ChevronDown className="h-5 w-5 text-gray-400" />
                  )}
                </button>

                {isExpanded && result && (
                  <div className="px-4 pb-4 ml-12 space-y-3">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4 p-4 bg-gray-50 rounded-lg">
                      <div>
                        <p className="text-xs font-medium text-gray-500 uppercase">Extracted Value</p>
                        <p className="text-sm text-gray-800 mt-1 font-mono bg-white p-2 rounded border">
                          {result.extracted_value || "N/A"}
                        </p>
                      </div>
                      <div>
                        <p className="text-xs font-medium text-gray-500 uppercase">Expected Value</p>
                        <p className="text-sm text-gray-800 mt-1 font-mono bg-white p-2 rounded border">
                          {result.expected_value || "N/A"}
                        </p>
                      </div>
                    </div>
                    <div className="p-4 bg-gray-50 rounded-lg">
                      <p className="text-xs font-medium text-gray-500 uppercase">AI Remark</p>
                      <p className="text-sm text-gray-700 mt-1">{result.ai_remark}</p>
                    </div>
                    {result.supporting_documents && result.supporting_documents.length > 0 && (
                      <div className="p-4 bg-gray-50 rounded-lg">
                        <p className="text-xs font-medium text-gray-500 uppercase mb-2">
                          Supporting Documents
                        </p>
                        <ul className="space-y-1">
                          {result.supporting_documents.map((doc, i) => (
                            <li key={i}>
                              <a
                                href={doc}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="text-sm text-green-600 hover:underline truncate block"
                              >
                                {doc}
                              </a>
                            </li>
                          ))}
                        </ul>
                      </div>
                    )}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
