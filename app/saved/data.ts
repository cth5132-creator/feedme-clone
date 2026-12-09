import type { ExtractedArticle } from "@/lib/extract-article";
import { createClient } from "@/lib/supabase/server";

export type SavedArticleSummary = {
  id: string;
  title: string;
  site: string;
  favicon: string;
  savedAt: string;
};

export type SavedArticle = { id: string; savedAt: string; article: ExtractedArticle };

// RLS limits every query here to the signed-in user's own rows.

export async function listSavedArticles(): Promise<SavedArticleSummary[] | null> {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("saved_articles")
    .select("id, title, site, favicon, saved_at")
    .order("saved_at", { ascending: false });
  if (error) return null;
  return data.map((row) => ({
    id: row.id,
    title: row.title,
    site: row.site,
    favicon: row.favicon,
    savedAt: row.saved_at,
  }));
}

/** Missing and someone else's article both come back as null (spec 19). */
export async function getSavedArticle(id: string): Promise<SavedArticle | null> {
  const supabase = await createClient();
  const { data } = await supabase
    .from("saved_articles")
    .select("id, url, title, author, site, domain, favicon, content, word_count, saved_at")
    .eq("id", id)
    .maybeSingle();
  if (!data) return null;
  return {
    id: data.id,
    savedAt: data.saved_at,
    article: {
      url: data.url,
      title: data.title,
      author: data.author,
      site: data.site,
      domain: data.domain,
      favicon: data.favicon,
      content: data.content,
      wordCount: data.word_count,
    },
  };
}
