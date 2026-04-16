"use client";

import { useState, useEffect } from "react";
import { Eye, EyeOff, Key, Check, X, Trash2, FileText, Image } from "lucide-react";
import {
  getStoredOpenAIKey,
  saveOpenAIKey,
  clearOpenAIKey,
  isValidOpenAIKey,
  getStoredGeminiKey,
  saveGeminiKey,
  clearGeminiKey,
  isValidGeminiKey,
} from "@/lib/storage";

interface ApiKeyInputProps {
  openaiKey: string;
  geminiKey: string;
  onOpenAIChange: (value: string) => void;
  onGeminiChange: (value: string) => void;
}

export function ApiKeyInput({
  openaiKey,
  geminiKey,
  onOpenAIChange,
  onGeminiChange,
}: ApiKeyInputProps) {
  const [showOpenAI, setShowOpenAI] = useState(false);
  const [showGemini, setShowGemini] = useState(false);
  const [rememberOpenAI, setRememberOpenAI] = useState(false);
  const [rememberGemini, setRememberGemini] = useState(false);

  useEffect(() => {
    const storedOpenAI = getStoredOpenAIKey();
    const storedGemini = getStoredGeminiKey();
    if (storedOpenAI) {
      onOpenAIChange(storedOpenAI);
      setRememberOpenAI(true);
    }
    if (storedGemini) {
      onGeminiChange(storedGemini);
      setRememberGemini(true);
    }
  }, [onOpenAIChange, onGeminiChange]);

  const handleOpenAIChange = (newValue: string) => {
    onOpenAIChange(newValue);
    if (rememberOpenAI && newValue) {
      saveOpenAIKey(newValue);
    }
  };

  const handleGeminiChange = (newValue: string) => {
    onGeminiChange(newValue);
    if (rememberGemini && newValue) {
      saveGeminiKey(newValue);
    }
  };

  const handleRememberOpenAI = (checked: boolean) => {
    setRememberOpenAI(checked);
    if (checked && openaiKey) {
      saveOpenAIKey(openaiKey);
    } else if (!checked) {
      clearOpenAIKey();
    }
  };

  const handleRememberGemini = (checked: boolean) => {
    setRememberGemini(checked);
    if (checked && geminiKey) {
      saveGeminiKey(geminiKey);
    } else if (!checked) {
      clearGeminiKey();
    }
  };

  const isOpenAIValid = openaiKey ? isValidOpenAIKey(openaiKey) : null;
  const isGeminiValid = geminiKey ? isValidGeminiKey(geminiKey) : null;

  return (
    <div className="space-y-6">
      {/* Info Banner */}
      <div className="p-4 bg-blue-50 border border-blue-200 rounded-lg">
        <p className="text-sm text-blue-800 font-medium mb-2">Supported Formats:</p>
        <div className="flex flex-wrap gap-4 text-sm text-blue-700">
          <div className="flex items-center gap-2">
            <FileText className="h-4 w-4" />
            <span><strong>PDF:</strong> Both APIs</span>
          </div>
          <div className="flex items-center gap-2">
            <Image className="h-4 w-4" />
            <span><strong>Images (PNG, JPG, WebP):</strong> Both APIs</span>
          </div>
        </div>
        <p className="text-xs text-blue-600 mt-2">
          Provide at least one API key. Both OpenAI and Gemini support PDF and image documents.
        </p>
      </div>

      {/* OpenAI Key Input */}
      <div className="space-y-3 p-4 border rounded-lg bg-gray-50">
        <div className="flex items-center gap-2">
          <Key className="h-5 w-5 text-green-700" />
          <label className="font-medium text-gray-700">OpenAI API Key</label>
          <span className="text-xs bg-green-100 text-green-700 px-2 py-0.5 rounded-full">
            PDF + Images
          </span>
        </div>

        <div className="relative">
          <input
            type={showOpenAI ? "text" : "password"}
            value={openaiKey}
            onChange={(e) => handleOpenAIChange(e.target.value)}
            placeholder="sk-..."
            className={`w-full px-4 py-3 pr-24 border rounded-lg focus:outline-none focus:ring-2 transition-colors bg-white ${
              isOpenAIValid === true
                ? "border-green-300 focus:ring-green-500"
                : isOpenAIValid === false
                ? "border-red-300 focus:ring-red-500"
                : "border-gray-300 focus:ring-green-500"
            }`}
          />
          <div className="absolute right-2 top-1/2 -translate-y-1/2 flex items-center gap-1">
            {isOpenAIValid !== null && (
              <span className={`p-1 rounded ${isOpenAIValid ? "text-green-600" : "text-red-500"}`}>
                {isOpenAIValid ? <Check className="h-4 w-4" /> : <X className="h-4 w-4" />}
              </span>
            )}
            {openaiKey && (
              <button
                type="button"
                onClick={() => {
                  onOpenAIChange("");
                  clearOpenAIKey();
                }}
                className="p-1 text-gray-400 hover:text-red-500 transition-colors"
              >
                <Trash2 className="h-4 w-4" />
              </button>
            )}
            <button
              type="button"
              onClick={() => setShowOpenAI(!showOpenAI)}
              className="p-1 text-gray-400 hover:text-gray-600 transition-colors"
            >
              {showOpenAI ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
            </button>
          </div>
        </div>

        <div className="flex items-center justify-between">
          <label className="flex items-center gap-2 cursor-pointer">
            <input
              type="checkbox"
              checked={rememberOpenAI}
              onChange={(e) => handleRememberOpenAI(e.target.checked)}
              className="rounded border-gray-300 text-green-600 focus:ring-green-500"
            />
            <span className="text-sm text-gray-600">Remember</span>
          </label>
          <a
            href="https://platform.openai.com/api-keys"
            target="_blank"
            rel="noopener noreferrer"
            className="text-sm text-green-600 hover:text-green-700 hover:underline"
          >
            Get OpenAI key →
          </a>
        </div>
      </div>

      {/* Gemini Key Input */}
      <div className="space-y-3 p-4 border rounded-lg bg-gray-50">
        <div className="flex items-center gap-2">
          <Key className="h-5 w-5 text-blue-700" />
          <label className="font-medium text-gray-700">Gemini API Key</label>
          <span className="text-xs bg-blue-100 text-blue-700 px-2 py-0.5 rounded-full">
            PDF + Images
          </span>
        </div>

        <div className="relative">
          <input
            type={showGemini ? "text" : "password"}
            value={geminiKey}
            onChange={(e) => handleGeminiChange(e.target.value)}
            placeholder="Enter your Gemini API key..."
            className={`w-full px-4 py-3 pr-24 border rounded-lg focus:outline-none focus:ring-2 transition-colors bg-white ${
              isGeminiValid === true
                ? "border-green-300 focus:ring-green-500"
                : isGeminiValid === false
                ? "border-red-300 focus:ring-red-500"
                : "border-gray-300 focus:ring-green-500"
            }`}
          />
          <div className="absolute right-2 top-1/2 -translate-y-1/2 flex items-center gap-1">
            {isGeminiValid !== null && (
              <span className={`p-1 rounded ${isGeminiValid ? "text-green-600" : "text-red-500"}`}>
                {isGeminiValid ? <Check className="h-4 w-4" /> : <X className="h-4 w-4" />}
              </span>
            )}
            {geminiKey && (
              <button
                type="button"
                onClick={() => {
                  onGeminiChange("");
                  clearGeminiKey();
                }}
                className="p-1 text-gray-400 hover:text-red-500 transition-colors"
              >
                <Trash2 className="h-4 w-4" />
              </button>
            )}
            <button
              type="button"
              onClick={() => setShowGemini(!showGemini)}
              className="p-1 text-gray-400 hover:text-gray-600 transition-colors"
            >
              {showGemini ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
            </button>
          </div>
        </div>

        <div className="flex items-center justify-between">
          <label className="flex items-center gap-2 cursor-pointer">
            <input
              type="checkbox"
              checked={rememberGemini}
              onChange={(e) => handleRememberGemini(e.target.checked)}
              className="rounded border-gray-300 text-green-600 focus:ring-green-500"
            />
            <span className="text-sm text-gray-600">Remember</span>
          </label>
          <a
            href="https://aistudio.google.com/apikey"
            target="_blank"
            rel="noopener noreferrer"
            className="text-sm text-blue-600 hover:text-blue-700 hover:underline"
          >
            Get Gemini key →
          </a>
        </div>
      </div>

      <p className="text-xs text-gray-500">
        Your API keys are stored locally in your browser and sent directly to the respective APIs.
        We do not store or log your API keys on our servers.
      </p>
    </div>
  );
}
