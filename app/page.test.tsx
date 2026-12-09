import { render, screen } from "@testing-library/react";
import { expect, test } from "vitest";

import Home from "@/app/page";

test("첫 화면은 URL 입력칸, 변환 버튼, 예시 URL 두 개를 보여준다", () => {
  render(<Home />);

  expect(screen.getByRole("textbox", { name: "웹 페이지 URL" })).toBeInTheDocument();
  expect(screen.getByRole("button", { name: "변환" })).toBeInTheDocument();
  expect(screen.getByRole("button", { name: "예시: 블로그 글" })).toBeInTheDocument();
  expect(screen.getByRole("button", { name: "예시: 긴 위키 문서" })).toBeInTheDocument();
  expect(screen.queryByRole("button", { name: "지우기" })).not.toBeInTheDocument();
});
