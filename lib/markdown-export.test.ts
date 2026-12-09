import { describe, expect, test } from "vitest";

import {
  MAX_ENCODED_QUERY_LENGTH,
  buildMarkdownDocument,
  buildSendText,
  planLlmOpen,
  readingMinutes,
  toMarkdownFileName,
} from "@/lib/markdown-export";

const article = {
  title: "Use the saw, fear the saw",
  author: "Steph Ango",
  url: "https://stephango.com/saw",
  content: "본문 첫 문단",
};

describe("buildMarkdownDocument", () => {
  test("머리말(제목, 저자, 원문) 다음에 본문을 잇는다", () => {
    expect(buildMarkdownDocument(article)).toBe(
      "# Use the saw, fear the saw\n\n저자: Steph Ango\n원문: https://stephango.com/saw\n\n본문 첫 문단",
    );
  });

  test("저자가 없으면 저자 줄을 뺀다", () => {
    expect(buildMarkdownDocument({ ...article, author: "" })).toBe(
      "# Use the saw, fear the saw\n\n원문: https://stephango.com/saw\n\n본문 첫 문단",
    );
  });
});

describe("readingMinutes", () => {
  test("분당 250단어, 최소 1분", () => {
    expect(readingMinutes(0)).toBe(1);
    expect(readingMinutes(143)).toBe(1);
    expect(readingMinutes(5433)).toBe(22);
  });
});

describe("toMarkdownFileName", () => {
  test("파일 이름에 쓸 수 없는 문자를 빼고 공백을 -로 바꾼다", () => {
    expect(toMarkdownFileName("Use the saw, fear the saw", article.url)).toBe(
      "Use-the-saw,-fear-the-saw.md",
    );
    expect(toMarkdownFileName('a/b:c*d?"e<f>g|h', article.url)).toBe(
      "abcdefgh.md",
    );
  });

  test("한글 제목을 유지한다", () => {
    expect(
      toMarkdownFileName("마크다운 - 위키백과", "https://ko.wikipedia.org/x"),
    ).toBe("마크다운---위키백과.md");
  });

  test("제목이 없으면 도메인을 쓴다", () => {
    expect(toMarkdownFileName("  ", "https://ko.wikipedia.org/wiki/x")).toBe(
      "ko.wikipedia.org.md",
    );
  });
});

describe("buildSendText", () => {
  test("프롬프트, 빈 줄, 문서 순서", () => {
    expect(buildSendText("다음 글을 요약해줘.", "# 문서")).toBe(
      "다음 글을 요약해줘.\n\n# 문서",
    );
  });

  test("프롬프트가 없으면 문서만", () => {
    expect(buildSendText("", "# 문서")).toBe("# 문서");
  });
});

describe("planLlmOpen", () => {
  test("한도 이하이면 프롬프트와 본문을 함께 싣는다", () => {
    const plan = planLlmOpen("chatgpt", "요약해줘", "# 문서");
    expect(plan.fallback).toBe(false);
    expect(plan.url).toBe(
      `https://chatgpt.com/?q=${encodeURIComponent("요약해줘\n\n# 문서")}`,
    );
  });

  test("Claude는 claude.ai/new?q=를 쓴다", () => {
    expect(planLlmOpen("claude", "", "# 문서").url).toBe(
      `https://claude.ai/new?q=${encodeURIComponent("# 문서")}`,
    );
  });

  test("한도를 넘으면 프롬프트만 싣고 폴백으로 표시한다", () => {
    const long = "가".repeat(MAX_ENCODED_QUERY_LENGTH);
    const plan = planLlmOpen("claude", "요약해줘", long);
    expect(plan.fallback).toBe(true);
    expect(plan.url).toBe(
      `https://claude.ai/new?q=${encodeURIComponent("요약해줘")}`,
    );
  });

  test("한도를 넘고 프롬프트가 없으면 빈 새 대화", () => {
    const long = "a".repeat(MAX_ENCODED_QUERY_LENGTH + 1);
    expect(planLlmOpen("chatgpt", "", long)).toEqual({
      url: "https://chatgpt.com/",
      fallback: true,
    });
  });

  test("인코딩 길이가 정확히 한도이면 함께 싣는다", () => {
    const exact = "a".repeat(MAX_ENCODED_QUERY_LENGTH);
    expect(planLlmOpen("chatgpt", "", exact).fallback).toBe(false);
  });
});
