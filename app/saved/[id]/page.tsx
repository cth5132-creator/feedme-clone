import Link from "next/link";
import { redirect } from "next/navigation";
import { ArrowLeftIcon, FileQuestionIcon } from "lucide-react";

import { ResultCard } from "@/app/_components/result-card";
import { DeleteSavedArticleButton } from "@/app/saved/_components/delete-saved-article-button";
import { getSavedArticle } from "@/app/saved/data";
import { formatSavedDate } from "@/app/saved/format-saved-date";
import { buttonVariants } from "@/components/ui/button";
import {
  Empty,
  EmptyContent,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from "@/components/ui/empty";
import { createClient } from "@/lib/supabase/server";

export default async function SavedArticlePage({ params }: PageProps<"/saved/[id]">) {
  const { id } = await params;
  const supabase = await createClient();
  const { data } = await supabase.auth.getClaims();
  if (!data?.claims) {
    redirect(`/auth/login?next=/saved/${encodeURIComponent(id)}`);
  }

  // Rendered from the stored snapshot only; the source page is never fetched again (spec 17).
  const saved = await getSavedArticle(id);

  return (
    <main className="mx-auto flex w-full max-w-3xl flex-1 flex-col gap-4 px-4 py-4 sm:px-6 sm:py-6">
      <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
        <Link
          href="/saved"
          className={buttonVariants({ variant: "ghost", size: "sm", className: "-ml-2.5" })}
        >
          <ArrowLeftIcon data-icon="inline-start" />
          저장한 글 목록
        </Link>
        {saved && (
          <>
            <span className="flex-1 text-[13px] text-muted-foreground">
              {formatSavedDate(saved.savedAt)} 저장
            </span>
            <DeleteSavedArticleButton id={saved.id} />
          </>
        )}
      </div>

      {saved ? (
        <ResultCard article={saved.article} />
      ) : (
        <Empty className="flex-none border px-5 py-10">
          <EmptyHeader className="max-w-md">
            <EmptyMedia variant="icon">
              <FileQuestionIcon />
            </EmptyMedia>
            <EmptyTitle className="text-[15px]">저장한 글을 찾을 수 없어요</EmptyTitle>
            <EmptyDescription>삭제되었거나 주소가 잘못되었을 수 있어요.</EmptyDescription>
          </EmptyHeader>
          <EmptyContent>
            <Link href="/saved" className={buttonVariants({ variant: "outline", size: "sm" })}>
              저장한 글 목록으로
            </Link>
          </EmptyContent>
        </Empty>
      )}
    </main>
  );
}
