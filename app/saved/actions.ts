"use server";

import { revalidatePath } from "next/cache";

import type { ExtractedArticle } from "@/lib/extract-article";
import { createClient } from "@/lib/supabase/server";

export type SaveStatus = "anonymous" | "saved" | "unsaved";

export type SaveResult = { ok: true } | { ok: false; reason: "anonymous" | "failed" };

async function signedInUser() {
  const supabase = await createClient();
  const { data } = await supabase.auth.getClaims();
  return { supabase, userId: data?.claims?.sub };
}

/** Whether the result card for this final URL starts as "저장됨" (spec 4, 23). */
export async function getSaveStatus(url: string): Promise<SaveStatus> {
  const { supabase, userId } = await signedInUser();
  if (!userId) return "anonymous";
  const { data } = await supabase
    .from("saved_articles")
    .select("id")
    .eq("url", url)
    .maybeSingle();
  return data ? "saved" : "unsaved";
}

/** Saves the whole snapshot; saving the same final URL again overwrites it (spec 3, 5). */
export async function saveArticle(article: ExtractedArticle): Promise<SaveResult> {
  const { supabase, userId } = await signedInUser();
  if (!userId) return { ok: false, reason: "anonymous" };

  const { error } = await supabase.from("saved_articles").upsert(
    {
      user_id: userId,
      url: article.url,
      title: article.title,
      author: article.author,
      site: article.site,
      domain: article.domain,
      favicon: article.favicon,
      content: article.content,
      word_count: article.wordCount,
      saved_at: new Date().toISOString(),
    },
    { onConflict: "user_id,url" },
  );
  if (error) return { ok: false, reason: "failed" };

  revalidatePath("/saved", "layout");
  return { ok: true };
}

export async function deleteSavedArticle(id: string): Promise<{ ok: boolean }> {
  const { supabase, userId } = await signedInUser();
  if (!userId) return { ok: false };

  const { error } = await supabase.from("saved_articles").delete().eq("id", id);
  if (error) return { ok: false };

  revalidatePath("/saved", "layout");
  return { ok: true };
}
