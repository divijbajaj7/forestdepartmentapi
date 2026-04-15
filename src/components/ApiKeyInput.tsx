"use client";

import { useState, useEffect } from "react";
import { Eye, EyeOff, Key, Check, X, Trash2 } from "lucide-react";
import { getStoredApiKey, saveApiKey, clearApiKey, isValidApiKeyFormat } from "@/lib/storage";

interface ApiKeyInputProps {
  value: string;
  onChange: (value: string) => void;
}

export function ApiKeyInput({ value, onChange }: ApiKeyInputProps) {
  const [showKey, setShowKey] = useState(false);
  const [remember, setRemember] = useState(false);
  const [hasStoredKey, setHasStoredKey] = useState(false);

  useEffect(() => {
    const stored = getStoredApiKey();
    if (stored) {
      onChange(stored);
      setHasStoredKey(true);
      setRemember(true);
    }
  }, [onChange]);

  const handleChange = (newValue: string) => {
    onChange(newValue);
    if (remember && newValue) {
      saveApiKey(newValue);
    }
  };

  const handleRememberChange = (checked: boolean) => {
    setRemember(checked);
    if (checked && value) {
      saveApiKey(value);
    } else if (!checked) {
      clearApiKey();
      setHasStoredKey(false);
    }
  };

  const handleClear = () => {
    onChange("");
    clearApiKey();
    setHasStoredKey(false);
    setRemember(false);
  };

  const isValid = value ? isValidApiKeyFormat(value) : null;

  return (
    <div className="space-y-3">
      <div className="flex items-center gap-2">
        <Key className="h-5 w-5 text-green-700" />
        <label className="font-medium text-gray-700">Gemini API Key</label>
        {hasStoredKey && (
          <span className="text-xs bg-green-100 text-green-700 px-2 py-0.5 rounded-full">
            Saved
          </span>
        )}
      </div>

      <div className="relative">
        <input
          type={showKey ? "text" : "password"}
          value={value}
          onChange={(e) => handleChange(e.target.value)}
          placeholder="Enter your Gemini API key..."
          className={`w-full px-4 py-3 pr-24 border rounded-lg focus:outline-none focus:ring-2 transition-colors ${
            isValid === true
              ? "border-green-300 focus:ring-green-500"
              : isValid === false
              ? "border-red-300 focus:ring-red-500"
              : "border-gray-300 focus:ring-green-500"
          }`}
        />
        <div className="absolute right-2 top-1/2 -translate-y-1/2 flex items-center gap-1">
          {isValid !== null && (
            <span className={`p-1 rounded ${isValid ? "text-green-600" : "text-red-500"}`}>
              {isValid ? <Check className="h-4 w-4" /> : <X className="h-4 w-4" />}
            </span>
          )}
          {value && (
            <button
              type="button"
              onClick={handleClear}
              className="p-1 text-gray-400 hover:text-red-500 transition-colors"
              title="Clear API key"
            >
              <Trash2 className="h-4 w-4" />
            </button>
          )}
          <button
            type="button"
            onClick={() => setShowKey(!showKey)}
            className="p-1 text-gray-400 hover:text-gray-600 transition-colors"
          >
            {showKey ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
          </button>
        </div>
      </div>

      <div className="flex items-center justify-between">
        <label className="flex items-center gap-2 cursor-pointer">
          <input
            type="checkbox"
            checked={remember}
            onChange={(e) => handleRememberChange(e.target.checked)}
            className="rounded border-gray-300 text-green-600 focus:ring-green-500"
          />
          <span className="text-sm text-gray-600">Remember in browser</span>
        </label>
        <a
          href="https://aistudio.google.com/apikey"
          target="_blank"
          rel="noopener noreferrer"
          className="text-sm text-green-600 hover:text-green-700 hover:underline"
        >
          Get API key →
        </a>
      </div>

      <p className="text-xs text-gray-500">
        Your API key is stored locally in your browser and is sent directly to Google&apos;s API.
        We do not store or log your API key on our servers.
      </p>
    </div>
  );
}
