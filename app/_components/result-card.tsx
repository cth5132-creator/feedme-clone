"use client";

import { useState } from "react";
import { CopyIcon, DownloadIcon } from "lucide-react";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import { toast } from "sonner";

import { SendToLlm } from "@/app/_components/send-to-llm";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import type { ExtractedArticle } from "@/lib/extract-article";
import {
  buildMarkdownDocument,
  readingMinutes,
  toMarkdownFileName,
} from "@/lib/markdown-export";

export function ResultCard({ article }: { article: ExtractedArticle }) {
  const [copied, setCopied] = useState(false);
  const markdown = buildMarkdownDocument(article);
  const displayUrl = readableUrl(article.url);

  async function copy() {
    await navigator.clipboard.writeText(markdown);
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
    toast.success("Markdown을 클립보드에 복사했어요");
  }

  function download() {
    const fileName = toMarkdownFileName(article.title, article.url);
    const href = URL.createObjectURL(
      new Blob([markdown], { type: "text/markdown;charset=utf-8" }),
    );
    const link = document.createElement("a");
    link.href = href;
    link.download = fileName;
    link.click();
    // Give the browser time to start the download before freeing the blob.
    setTimeout(() => URL.revokeObjectURL(href), 1000);
    toast.success(`${fileName} 파일을 내려받았어요`);
  }

  return (
    <Card className="gap-0 py-0">
      <div className="flex flex-col gap-2 border-b px-3.5 pt-5 pb-4 sm:px-5">
        <div className="flex flex-wrap items-center gap-1.5 text-[13px] text-muted-foreground">
          <SiteIcon favicon={article.favicon} site={article.site} />
          <span>{article.site}</span>
          <span aria-hidden>·</span>
          <a
            href={article.url}
            target="_blank"
            rel="noopener noreferrer"
            className="break-all underline underline-offset-2"
          >
            {displayUrl}
          </a>
        </div>
        <h2 className="text-xl leading-snug font-semibold tracking-tight [overflow-wrap:anywhere]">
          {article.title}
        </h2>
        {article.author && (
          <div className="flex gap-1.5 text-[13px] text-muted-foreground">
            <span>저자</span>
            <span className="font-medium text-foreground">{article.author}</span>
          </div>
        )}
      </div>

      <div className="flex flex-wrap items-center gap-2 border-b px-3.5 py-3 sm:px-5">
        <span className="w-full text-[13px] text-muted-foreground sm:w-auto sm:flex-1">
          {article.wordCount.toLocaleString()}단어 · 약 {readingMinutes(article.wordCount)}분
        </span>
        <Button variant="outline" className="flex-1 sm:flex-none" onClick={copy}>
          <CopyIcon data-icon="inline-start" />
          {copied ? "복사됨" : "복사하기"}
        </Button>
        <Button variant="outline" className="flex-1 sm:flex-none" onClick={download}>
          <DownloadIcon data-icon="inline-start" />
          .md 다운로드
        </Button>
      </div>

      <SendToLlm markdown={markdown} />

      <div className="markdown-body px-3.5 pt-4 pb-5.5 sm:px-6 sm:pt-5 sm:pb-7">
        <ReactMarkdown
          remarkPlugins={[remarkGfm]}
          components={{
            a: (props) => <a {...props} target="_blank" rel="noopener noreferrer" />,
          }}
        >
          {article.content}
        </ReactMarkdown>
      </div>
    </Card>
  );
}

function SiteIcon({ favicon, site }: { favicon: string; site: string }) {
  const [broken, setBroken] = useState(false);
  if (favicon && !broken) {
    return (
      // eslint-disable-next-line @next/next/no-img-element -- remote favicon of any host
      <img
        src={favicon}
        alt=""
        className="size-4 rounded-sm"
        onError={() => setBroken(true)}
      />
    );
  }
  return (
    <span className="grid size-4 place-items-center rounded-sm bg-muted text-[10px] font-semibold text-foreground">
      {site.charAt(0).toUpperCase()}
    </span>
  );
}

function readableUrl(url: string): string {
  const bare = url.replace(/^https?:\/\//, "");
  try {
    return decodeURI(bare);
  } catch {
    return bare;
  }
}
