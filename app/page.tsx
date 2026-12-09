import { Converter } from "@/app/_components/converter";
import { ThemeToggle } from "@/components/theme-toggle";

export default function Home() {
  return (
    <main className="mx-auto flex w-full max-w-3xl flex-1 flex-col gap-6 px-4 py-4 sm:px-6 sm:py-6">
      <header className="flex items-center justify-between py-1">
        <div className="flex items-center gap-2 text-[15px] font-semibold">
          <span className="grid size-6.5 place-items-center rounded-md bg-primary font-mono text-[13px] text-primary-foreground">
            M↓
          </span>
          URL to Markdown
        </div>
        <ThemeToggle />
      </header>

      <div>
        <h1 className="font-heading text-[22px] font-semibold leading-snug tracking-tight text-balance break-keep sm:text-[26px]">
          웹 페이지를 Markdown으로 바꿔 LLM에 넘기세요
        </h1>
        <p className="mt-1.5 text-[15px] text-muted-foreground">
          URL을 붙여넣으면 광고와 메뉴를 걷어낸 본문만 Markdown으로 추출합니다.
        </p>
      </div>

      <Converter />
    </main>
  );
}
