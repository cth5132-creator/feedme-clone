"use client";

import { useEffect, useRef, useState } from "react";
import { CircleAlertIcon, FileXIcon, XIcon } from "lucide-react";
import { toast } from "sonner";

import { ResultCard } from "@/app/_components/result-card";
import { SaveButton } from "@/app/saved/_components/save-button";
import { type SaveStatus, getSaveStatus, saveArticle } from "@/app/saved/actions";
import { takePendingSave } from "@/app/saved/pending-save";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import {
  Empty,
  EmptyContent,
  EmptyDescription,
  EmptyHeader,
  EmptyTitle,
} from "@/components/ui/empty";
import { Field, FieldError } from "@/components/ui/field";
import {
  InputGroup,
  InputGroupAddon,
  InputGroupButton,
  InputGroupInput,
} from "@/components/ui/input-group";
import { Skeleton } from "@/components/ui/skeleton";
import type { ExtractedArticle, ExtractResult } from "@/lib/extract-article";
import { isWebUrl } from "@/lib/web-url";

const EXAMPLES = [
  { label: "예시: 블로그 글", url: "https://stephango.com/saw" },
  { label: "예시: 긴 위키 문서", url: "https://ko.wikipedia.org/wiki/마크다운" },
];

type View =
  | { kind: "empty" }
  | { kind: "loading" }
  | { kind: "fetch-failed"; status?: number }
  | { kind: "no-content" }
  | { kind: "result"; article: ExtractedArticle; saveStatus: SaveStatus; id: number };

export function Converter() {
  const [url, setUrl] = useState("");
  const [invalid, setInvalid] = useState(false);
  const [view, setView] = useState<View>({ kind: "empty" });
  const inputRef = useRef<HTMLInputElement>(null);
  const requestId = useRef(0);
  const lastUrl = useRef("");

  async function convert(target: string) {
    if (!isWebUrl(target)) {
      setInvalid(true);
      return;
    }
    const id = ++requestId.current;
    lastUrl.current = target.trim();
    setView({ kind: "loading" });

    let next: View;
    try {
      const res = await fetch("/api/convert", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ url: lastUrl.current }),
      });
      const data = (await res.json()) as ExtractResult;
      if (data.kind === "ok") {
        const saveStatus = await getSaveStatus(data.article.url).catch(() => "unsaved" as const);
        next = { kind: "result", article: data.article, saveStatus, id };
      } else {
        next = data;
      }
    } catch {
      next = { kind: "fetch-failed" };
    }
    // Ignore a response that a clear or a newer conversion has superseded.
    if (id === requestId.current) setView(next);
  }

  // A save pressed while signed out resumes here after sign-in or sign-up (spec 9, 10).
  useEffect(() => {
    const pending = takePendingSave();
    if (!pending) return;
    const id = ++requestId.current;
    lastUrl.current = pending.url;
    void saveArticle(pending)
      .catch(() => ({ ok: false, reason: "failed" }) as const)
      .then((result) => {
        if (id !== requestId.current) return;
        if (!result.ok && result.reason === "anonymous") {
          // Came back without signing in: nothing is saved and the request is dropped.
          setView({ kind: "empty" });
          return;
        }
        setUrl(pending.url);
        setView({
          kind: "result",
          article: pending,
          saveStatus: result.ok ? "saved" : "unsaved",
          id,
        });
        if (result.ok) toast.success("저장한 글에 저장했어요");
        else toast.error("저장하지 못했어요", { description: "잠시 후 다시 시도해 주세요." });
      });
  }, []);

  function clear() {
    requestId.current++;
    setUrl("");
    setInvalid(false);
    setView({ kind: "empty" });
    inputRef.current?.focus();
  }

  const loading = view.kind === "loading";

  return (
    <>
      <form
        noValidate
        className="flex flex-col gap-2 sm:flex-row sm:items-start"
        onSubmit={(e) => {
          e.preventDefault();
          void convert(url);
        }}
      >
        <Field data-invalid={invalid || undefined} className="flex-1 gap-1.5">
          <InputGroup className="h-10">
            <InputGroupInput
              ref={inputRef}
              type="url"
              inputMode="url"
              autoComplete="off"
              placeholder="https://example.com/article"
              aria-label="웹 페이지 URL"
              aria-invalid={invalid || undefined}
              className="text-[15px]"
              value={url}
              onChange={(e) => {
                setUrl(e.target.value);
                setInvalid(false);
              }}
            />
            {url && (
              <InputGroupAddon align="inline-end">
                <InputGroupButton
                  size="icon-sm"
                  aria-label="지우기"
                  title="지우기"
                  onClick={clear}
                >
                  <XIcon />
                </InputGroupButton>
              </InputGroupAddon>
            )}
          </InputGroup>
          {invalid && (
            <FieldError>
              http:// 또는 https://로 시작하는 웹 페이지 주소를 입력해 주세요.
            </FieldError>
          )}
        </Field>
        <Button type="submit" size="lg" className="h-10 px-4.5" disabled={loading}>
          {loading ? "변환 중…" : "변환"}
        </Button>
      </form>

      {view.kind === "empty" && (
        <Empty className="flex-none border px-5 py-10">
          <EmptyHeader className="max-w-md">
            <EmptyTitle className="text-[15px]">아직 변환한 페이지가 없어요</EmptyTitle>
            <EmptyDescription>
              블로그 글, 문서, 뉴스 기사처럼 본문이 있는 페이지에서 잘 동작합니다.
            </EmptyDescription>
          </EmptyHeader>
          <EmptyContent className="flex-row flex-wrap justify-center gap-1.5">
            {EXAMPLES.map((example) => (
              <Button
                key={example.url}
                variant="outline"
                size="sm"
                className="rounded-full"
                onClick={() => {
                  setUrl(example.url);
                  setInvalid(false);
                  void convert(example.url);
                }}
              >
                {example.label}
              </Button>
            ))}
          </EmptyContent>
        </Empty>
      )}

      {loading && (
        <Card aria-busy="true" aria-label="변환 중" className="gap-0 py-0">
          <div className="flex flex-col gap-2 border-b px-5 pt-5 pb-4">
            <Skeleton className="h-3.5 w-36" />
            <Skeleton className="h-6 w-3/4" />
          </div>
          <div className="flex flex-col gap-2.5 px-6 pt-5 pb-7">
            <Skeleton className="h-3.5" />
            <Skeleton className="h-3.5 w-[92%]" />
            <Skeleton className="mb-3.5 h-3.5 w-[84%]" />
            <Skeleton className="h-3.5 w-[96%]" />
            <Skeleton className="h-3.5 w-3/5" />
          </div>
        </Card>
      )}

      {view.kind === "fetch-failed" && (
        <Alert variant="destructive">
          <CircleAlertIcon />
          <AlertTitle>페이지를 가져오지 못했어요</AlertTitle>
          <AlertDescription>
            <p>
              주소가 맞는지, 로그인 없이 열리는 공개 페이지인지 확인해 주세요.
              {view.status ? ` (응답 코드 ${view.status})` : ""}
            </p>
            <Button
              variant="outline"
              className="mt-2.5 text-foreground"
              onClick={() => void convert(lastUrl.current)}
            >
              다시 시도
            </Button>
          </AlertDescription>
        </Alert>
      )}

      {view.kind === "no-content" && (
        <Alert>
          <FileXIcon />
          <AlertTitle>추출할 본문을 찾지 못했어요</AlertTitle>
          <AlertDescription>
            페이지는 열렸지만 글 본문이 없거나, 스크립트로 내용을 그리는 페이지일 수 있어요. 다른 URL로 시도해 주세요.
          </AlertDescription>
        </Alert>
      )}

      {/* key remounts the card per conversion, which resets the prompt choice (spec 11). */}
      {view.kind === "result" && (
        <ResultCard
          key={view.id}
          article={view.article}
          actions={<SaveButton article={view.article} initialStatus={view.saveStatus} />}
        />
      )}
    </>
  );
}
