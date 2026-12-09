import { beforeEach, expect, test } from "vitest";

import { rememberPendingSave, takePendingSave } from "@/app/saved/pending-save";
import type { ExtractedArticle } from "@/lib/extract-article";

const article: ExtractedArticle = {
  url: "https://example.com/post",
  title: "글 제목",
  author: "",
  site: "Example",
  domain: "example.com",
  favicon: "",
  content: "# 본문",
  wordCount: 2,
};

beforeEach(() => sessionStorage.clear());

test("로그인 전에 누른 저장 요청은 한 번만 꺼낼 수 있다 (수용 기준 9)", () => {
  rememberPendingSave(article);

  expect(takePendingSave()).toEqual(article);
  expect(takePendingSave()).toBeNull();
});

test("기억한 저장 요청이 없으면 null을 돌려준다", () => {
  expect(takePendingSave()).toBeNull();
});

test("깨진 값이 남아 있으면 버리고 null을 돌려준다", () => {
  sessionStorage.setItem("pending-save", "{not json");

  expect(takePendingSave()).toBeNull();
  expect(sessionStorage.getItem("pending-save")).toBeNull();
});
