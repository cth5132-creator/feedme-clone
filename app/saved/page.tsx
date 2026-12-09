import Link from "next/link";
import { redirect } from "next/navigation";
import { BookmarkIcon, CircleAlertIcon } from "lucide-react";

import { SiteIcon } from "@/app/_components/site-icon";
import { listSavedArticles } from "@/app/saved/data";
import { formatSavedDate } from "@/app/saved/format-saved-date";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { buttonVariants } from "@/components/ui/button";
import {
  Empty,
  EmptyContent,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from "@/components/ui/empty";
import {
  Item,
  ItemContent,
  ItemDescription,
  ItemGroup,
  ItemTitle,
} from "@/components/ui/item";
import { createClient } from "@/lib/supabase/server";

export default async function SavedArticlesPage() {
  const supabase = await createClient();
  const { data } = await supabase.auth.getClaims();
  if (!data?.claims) {
    redirect("/auth/login?next=/saved");
  }

  const articles = await listSavedArticles();

  return (
    <main className="mx-auto flex w-full max-w-3xl flex-1 flex-col gap-6 px-4 py-4 sm:px-6 sm:py-6">
      <h1 className="font-heading text-[22px] font-semibold tracking-tight">저장한 글</h1>

      {articles === null ? (
        <Alert variant="destructive">
          <CircleAlertIcon />
          <AlertTitle>저장한 글을 불러오지 못했어요</AlertTitle>
          <AlertDescription>잠시 후 새로고침해 주세요.</AlertDescription>
        </Alert>
      ) : articles.length === 0 ? (
        <Empty className="flex-none border px-5 py-10">
          <EmptyHeader className="max-w-md">
            <EmptyMedia variant="icon">
              <BookmarkIcon />
            </EmptyMedia>
            <EmptyTitle className="text-[15px]">아직 저장한 글이 없어요</EmptyTitle>
            <EmptyDescription>
              홈에서 웹 페이지를 변환한 뒤 결과 카드의 저장 버튼을 누르면 여기에 모입니다.
            </EmptyDescription>
          </EmptyHeader>
          <EmptyContent>
            <Link href="/" className={buttonVariants({ variant: "outline", size: "sm" })}>
              홈에서 변환해 보기
            </Link>
          </EmptyContent>
        </Empty>
      ) : (
        <ItemGroup className="gap-2">
          {articles.map((article) => (
            <Item
              key={article.id}
              variant="outline"
              render={<Link href={`/saved/${article.id}`} />}
            >
              <ItemContent className="min-w-0">
                <ItemTitle className="line-clamp-2 block w-auto text-[15px] [overflow-wrap:anywhere]">
                  {article.title}
                </ItemTitle>
                <ItemDescription className="flex items-center gap-1.5 text-[13px]">
                  <SiteIcon favicon={article.favicon} site={article.site} />
                  <span className="truncate">{article.site}</span>
                  <span aria-hidden>·</span>
                  <span className="shrink-0">{formatSavedDate(article.savedAt)} 저장</span>
                </ItemDescription>
              </ItemContent>
            </Item>
          ))}
        </ItemGroup>
      )}
    </main>
  );
}
