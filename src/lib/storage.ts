const OPENAI_KEY_STORAGE = "openai_api_key";
const GEMINI_KEY_STORAGE = "gemini_api_key";

export function saveOpenAIKey(apiKey: string): void {
  if (typeof window !== "undefined") {
    localStorage.setItem(OPENAI_KEY_STORAGE, apiKey);
  }
}

export function getStoredOpenAIKey(): string | null {
  if (typeof window !== "undefined") {
    return localStorage.getItem(OPENAI_KEY_STORAGE);
  }
  return null;
}

export function clearOpenAIKey(): void {
  if (typeof window !== "undefined") {
    localStorage.removeItem(OPENAI_KEY_STORAGE);
  }
}

export function saveGeminiKey(apiKey: string): void {
  if (typeof window !== "undefined") {
    localStorage.setItem(GEMINI_KEY_STORAGE, apiKey);
  }
}

export function getStoredGeminiKey(): string | null {
  if (typeof window !== "undefined") {
    return localStorage.getItem(GEMINI_KEY_STORAGE);
  }
  return null;
}

export function clearGeminiKey(): void {
  if (typeof window !== "undefined") {
    localStorage.removeItem(GEMINI_KEY_STORAGE);
  }
}

export function isValidOpenAIKey(apiKey: string): boolean {
  // OpenAI API keys start with "sk-" and are typically 50+ characters
  return apiKey.startsWith("sk-") && apiKey.length >= 40;
}

export function isValidGeminiKey(apiKey: string): boolean {
  // Gemini API keys are typically 39 characters alphanumeric
  return apiKey.length >= 30 && /^[A-Za-z0-9_-]+$/.test(apiKey);
}
