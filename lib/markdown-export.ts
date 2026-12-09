export type ExportableArticle = {
  title: string;
  author: string;
  url: string;
  content: string;
};

export type LlmService = "chatgpt" | "claude";

/** Encoded `?q=` length above which the body moves to the clipboard (spec A1). */
export const MAX_ENCODED_QUERY_LENGTH = 50_000;

const WORDS_PER_MINUTE = 250;

const LLM_BASE_URL: Record<LlmService, string> = {
  chatgpt: "https://chatgpt.com/",
  claude: "https://claude.ai/new",
};

/** The single document shared by copy, download, and LLM open (spec 15, A3). */
export function buildMarkdownDocument({
  title,
  author,
  url,
  content,
}: ExportableArticle): string {
  const meta = [author ? `저자: ${author}` : null, `원문: ${url}`]
    .filter(Boolean)
    .join("\n");
  return `# ${title}\n\n${meta}\n\n${content}`;
}

export function readingMinutes(wordCount: number): number {
  return Math.max(1, Math.round(wordCount / WORDS_PER_MINUTE));
}

export function toMarkdownFileName(title: string, url: string): string {
  const cleaned = title
    .replace(/[\\/:*?"<>|\u0000-\u001f]/g, "")
    .trim()
    .replace(/\s+/g, "-");
  return `${cleaned || new URL(url).hostname}.md`;
}

export function buildSendText(prompt: string, document: string): string {
  return prompt ? `${prompt}\n\n${document}` : document;
}

/**
 * Decide what the new tab receives. When prompt + document is too long for
 * the URL, only the prompt goes in and the caller copies the document.
 */
export function planLlmOpen(
  service: LlmService,
  prompt: string,
  document: string,
): { url: string; fallback: boolean } {
  const base = LLM_BASE_URL[service];
  const query = encodeURIComponent(buildSendText(prompt, document));
  if (query.length <= MAX_ENCODED_QUERY_LENGTH) {
    return { url: `${base}?q=${query}`, fallback: false };
  }
  return {
    url: prompt ? `${base}?q=${encodeURIComponent(prompt)}` : base,
    fallback: true,
  };
}
