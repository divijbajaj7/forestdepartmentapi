const API_KEY_STORAGE_KEY = "gemini_api_key";

export function saveApiKey(apiKey: string): void {
  if (typeof window !== "undefined") {
    localStorage.setItem(API_KEY_STORAGE_KEY, apiKey);
  }
}

export function getStoredApiKey(): string | null {
  if (typeof window !== "undefined") {
    return localStorage.getItem(API_KEY_STORAGE_KEY);
  }
  return null;
}

export function clearApiKey(): void {
  if (typeof window !== "undefined") {
    localStorage.removeItem(API_KEY_STORAGE_KEY);
  }
}

export function isValidApiKeyFormat(apiKey: string): boolean {
  // Gemini API keys typically start with "AI" and are 39 characters
  return apiKey.length >= 30 && /^[A-Za-z0-9_-]+$/.test(apiKey);
}
