import { Defuddle } from "defuddle/node";
import { parseHTML } from "linkedom";

export type ExtractedArticle = {
  url: string;
  title: string;
  author: string;
  site: string;
  domain: string;
  favicon: string;
  content: string;
  wordCount: number;
};

export type ExtractResult =
  | { kind: "ok"; article: ExtractedArticle }
  | { kind: "fetch-failed"; status?: number }
  | { kind: "no-content" };

const USER_AGENT =
  "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0 Safari/537.36";

export async function extractArticle(url: string): Promise<ExtractResult> {
  let response: Response;
  try {
    response = await fetch(url, {
      headers: { "User-Agent": USER_AGENT, Accept: "text/html,*/*" },
      redirect: "follow",
      cache: "no-store",
    });
  } catch {
    return { kind: "fetch-failed" };
  }
  if (!response.ok) return { kind: "fetch-failed", status: response.status };

  const html = await response.text();
  const finalUrl = response.url || url;
  const { document } = parseHTML(html);
  const result = await Defuddle(document, finalUrl, { markdown: true });

  const content = result.content?.trim() ?? "";
  if (!content) return { kind: "no-content" };

  const domain = result.domain || new URL(finalUrl).hostname;
  return {
    kind: "ok",
    article: {
      url: finalUrl,
      title: result.title?.trim() || domain,
      author: result.author?.trim() ?? "",
      site: result.site?.trim() || domain,
      domain,
      favicon: result.favicon ?? "",
      content,
      wordCount: result.wordCount ?? 0,
    },
  };
}
