"use client";

import { useState, useCallback } from "react";
import { Upload, File, X, Link as LinkIcon, Plus, FileText, Image } from "lucide-react";
import { formatFileSize, isValidDocumentType, getMimeType } from "@/lib/utils";
import { fileToBase64 } from "@/lib/gemini";

export interface DocumentItem {
  id: string;
  type: "file" | "url";
  name: string;
  mimeType: string;
  size?: number;
  data?: string; // base64 for files
  url?: string; // for URLs
}

interface FileUploaderProps {
  documents: DocumentItem[];
  onChange: (documents: DocumentItem[]) => void;
  maxFiles?: number;
  maxSizeMB?: number;
}

export function FileUploader({
  documents,
  onChange,
  maxFiles = 20,
  maxSizeMB = 10,
}: FileUploaderProps) {
  const [dragActive, setDragActive] = useState(false);
  const [urlInput, setUrlInput] = useState("");
  const [showUrlInput, setShowUrlInput] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleDrag = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === "dragenter" || e.type === "dragover") {
      setDragActive(true);
    } else if (e.type === "dragleave") {
      setDragActive(false);
    }
  }, []);

  const processFiles = useCallback(
    async (files: FileList | File[]) => {
      setError(null);
      const fileArray = Array.from(files);

      if (documents.length + fileArray.length > maxFiles) {
        setError(`Maximum ${maxFiles} documents allowed`);
        return;
      }

      const validFiles: DocumentItem[] = [];

      for (const file of fileArray) {
        if (!isValidDocumentType(file.name)) {
          setError(`Invalid file type: ${file.name}. Allowed: PDF, PNG, JPG, WebP`);
          continue;
        }

        if (file.size > maxSizeMB * 1024 * 1024) {
          setError(`File too large: ${file.name}. Maximum ${maxSizeMB}MB`);
          continue;
        }

        try {
          const base64 = await fileToBase64(file);
          validFiles.push({
            id: `file-${Date.now()}-${Math.random().toString(36).slice(2)}`,
            type: "file",
            name: file.name,
            mimeType: getMimeType(file.name),
            size: file.size,
            data: base64,
          });
        } catch {
          setError(`Failed to read file: ${file.name}`);
        }
      }

      if (validFiles.length > 0) {
        onChange([...documents, ...validFiles]);
      }
    },
    [documents, maxFiles, maxSizeMB, onChange]
  );

  const handleDrop = useCallback(
    (e: React.DragEvent) => {
      e.preventDefault();
      e.stopPropagation();
      setDragActive(false);

      if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
        processFiles(e.dataTransfer.files);
      }
    },
    [processFiles]
  );

  const handleFileInput = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      if (e.target.files && e.target.files.length > 0) {
        processFiles(e.target.files);
      }
      e.target.value = "";
    },
    [processFiles]
  );

  const handleAddUrl = () => {
    setError(null);
    const trimmedUrl = urlInput.trim();

    if (!trimmedUrl) {
      setError("Please enter a URL");
      return;
    }

    try {
      new URL(trimmedUrl);
    } catch {
      setError("Please enter a valid URL");
      return;
    }

    if (documents.length >= maxFiles) {
      setError(`Maximum ${maxFiles} documents allowed`);
      return;
    }

    // Extract filename from URL
    const urlParts = trimmedUrl.split("/");
    const filename = urlParts[urlParts.length - 1].split("?")[0] || "document";

    const newDoc: DocumentItem = {
      id: `url-${Date.now()}-${Math.random().toString(36).slice(2)}`,
      type: "url",
      name: filename,
      mimeType: getMimeType(filename),
      url: trimmedUrl,
    };

    onChange([...documents, newDoc]);
    setUrlInput("");
    setShowUrlInput(false);
  };

  const handleRemove = (id: string) => {
    onChange(documents.filter((d) => d.id !== id));
  };

  const getFileIcon = (mimeType: string) => {
    if (mimeType.startsWith("image/")) {
      return <Image className="h-5 w-5 text-blue-500" />;
    }
    return <FileText className="h-5 w-5 text-red-500" />;
  };

  return (
    <div className="space-y-4">
      {/* Drop Zone */}
      <div
        onDragEnter={handleDrag}
        onDragLeave={handleDrag}
        onDragOver={handleDrag}
        onDrop={handleDrop}
        className={`relative border-2 border-dashed rounded-xl p-8 text-center transition-colors ${
          dragActive
            ? "border-green-500 bg-green-50"
            : "border-gray-300 hover:border-green-400 hover:bg-gray-50"
        }`}
      >
        <input
          type="file"
          multiple
          accept=".pdf,.png,.jpg,.jpeg,.webp"
          onChange={handleFileInput}
          className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
        />
        <Upload
          className={`h-12 w-12 mx-auto mb-4 ${
            dragActive ? "text-green-500" : "text-gray-400"
          }`}
        />
        <p className="text-lg font-medium text-gray-700">
          {dragActive ? "Drop files here" : "Drag & drop documents here"}
        </p>
        <p className="text-sm text-gray-500 mt-1">
          or click to browse (PDF, PNG, JPG, WebP • Max {maxSizeMB}MB each)
        </p>
      </div>

      {/* URL Input */}
      {showUrlInput ? (
        <div className="flex gap-2">
          <input
            type="url"
            value={urlInput}
            onChange={(e) => setUrlInput(e.target.value)}
            placeholder="https://example.com/document.pdf"
            className="flex-1 px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500"
            onKeyDown={(e) => e.key === "Enter" && handleAddUrl()}
          />
          <button
            onClick={handleAddUrl}
            className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors"
          >
            Add
          </button>
          <button
            onClick={() => {
              setShowUrlInput(false);
              setUrlInput("");
            }}
            className="px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors"
          >
            Cancel
          </button>
        </div>
      ) : (
        <button
          onClick={() => setShowUrlInput(true)}
          className="flex items-center gap-2 text-sm text-green-600 hover:text-green-700"
        >
          <LinkIcon className="h-4 w-4" />
          Add document URL
        </button>
      )}

      {/* Error Message */}
      {error && (
        <div className="p-3 bg-red-50 border border-red-200 rounded-lg text-red-600 text-sm">
          {error}
        </div>
      )}

      {/* Document List */}
      {documents.length > 0 && (
        <div className="space-y-2">
          <p className="text-sm font-medium text-gray-700">
            {documents.length} document{documents.length !== 1 ? "s" : ""} added
          </p>
          <div className="space-y-2 max-h-64 overflow-y-auto">
            {documents.map((doc) => (
              <div
                key={doc.id}
                className="flex items-center gap-3 p-3 bg-gray-50 rounded-lg group"
              >
                {doc.type === "url" ? (
                  <LinkIcon className="h-5 w-5 text-gray-400 flex-shrink-0" />
                ) : (
                  getFileIcon(doc.mimeType)
                )}
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-gray-700 truncate">
                    {doc.name}
                  </p>
                  <p className="text-xs text-gray-500">
                    {doc.type === "url" ? (
                      <span className="truncate block">{doc.url}</span>
                    ) : (
                      formatFileSize(doc.size || 0)
                    )}
                  </p>
                </div>
                <button
                  onClick={() => handleRemove(doc.id)}
                  className="p-1 text-gray-400 hover:text-red-500 opacity-0 group-hover:opacity-100 transition-all"
                  title="Remove"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Add More Button */}
      {documents.length > 0 && documents.length < maxFiles && (
        <button
          onClick={() => document.querySelector<HTMLInputElement>('input[type="file"]')?.click()}
          className="flex items-center gap-2 text-sm text-gray-600 hover:text-green-600"
        >
          <Plus className="h-4 w-4" />
          Add more documents
        </button>
      )}
    </div>
  );
}
