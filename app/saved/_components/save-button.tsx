"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { BookmarkCheckIcon, BookmarkIcon, LoaderCircleIcon } from "lucide-react";
import { toast } from "sonner";

import { type SaveStatus, saveArticle } from "@/app/saved/actions";
import { rememberPendingSave } from "@/app/saved/pending-save";
import { Button } from "@/components/ui/button";
import type { ExtractedArticle } from "@/lib/extract-article";

export function SaveButton({
  article,
  initialStatus,
}: {
  article: ExtractedArticle;
  initialStatus: SaveStatus;
}) {
  const [status, setStatus] = useState(initialStatus);
  const [saving, setSaving] = useState(false);
  const router = useRouter();

  function continueAfterLogin() {
    // The result lives only in this tab, so carry it across sign-in (spec 8, 9).
    rememberPendingSave(article);
    router.push("/auth/login");
  }

  async function save() {
    if (status === "anonymous") {
      continueAfterLogin();
      return;
    }
    setSaving(true);
    const result = await saveArticle(article).catch(() => ({ ok: false, reason: "failed" }) as const);
    setSaving(false);
    if (result.ok) {
      setStatus("saved");
      toast.success("저장한 글에 저장했어요");
    } else if (result.reason === "anonymous") {
      continueAfterLogin();
    } else {
      // The button keeps its previous state (spec 6).
      toast.error("저장하지 못했어요", { description: "잠시 후 다시 시도해 주세요." });
    }
  }

  const saved = status === "saved";
  const Icon = saving ? LoaderCircleIcon : saved ? BookmarkCheckIcon : BookmarkIcon;

  return (
    <Button
      variant={saved ? "secondary" : "outline"}
      className="flex-1 sm:flex-none"
      disabled={saving}
      aria-pressed={saved}
      title={saved ? "다시 누르면 이번 변환 결과로 바꿔 저장합니다" : undefined}
      onClick={() => void save()}
    >
      <Icon data-icon="inline-start" className={saving ? "animate-spin" : undefined} />
      {saving ? "저장 중…" : saved ? "저장됨" : "저장"}
    </Button>
  );
}
