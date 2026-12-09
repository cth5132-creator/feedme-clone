import type { ExtractedArticle } from "@/lib/extract-article";

// sessionStorage keeps the request inside this browser tab only (spec assumption).
const KEY = "pending-save";

export function rememberPendingSave(article: ExtractedArticle) {
  sessionStorage.setItem(KEY, JSON.stringify(article));
}

/** Returns the remembered save request once, then forgets it. */
export function takePendingSave(): ExtractedArticle | null {
  const raw = sessionStorage.getItem(KEY);
  if (raw === null) return null;
  sessionStorage.removeItem(KEY);
  try {
    return JSON.parse(raw) as ExtractedArticle;
  } catch {
    return null;
  }
}
