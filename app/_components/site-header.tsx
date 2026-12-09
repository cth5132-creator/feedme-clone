import Link from "next/link";

import { LogoutButton } from "@/app/_components/logout-button";
import { ThemeToggle } from "@/components/theme-toggle";
import { buttonVariants } from "@/components/ui/button";
import { createClient } from "@/lib/supabase/server";

export async function SiteHeader() {
  const supabase = await createClient();
  const { data } = await supabase.auth.getClaims();
  const isSignedIn = Boolean(data?.claims);

  return (
    <header className="mx-auto flex w-full max-w-3xl items-center justify-between px-4 pt-4 sm:px-6 sm:pt-6">
      <Link href="/" className="flex items-center gap-2 text-[15px] font-semibold">
        <span className="grid size-6.5 place-items-center rounded-md bg-primary font-mono text-[13px] text-primary-foreground">
          M↓
        </span>
        URL to Markdown
      </Link>
      <nav className="flex items-center gap-1">
        {isSignedIn ? (
          <>
            <Link href="/saved" className={buttonVariants({ variant: "ghost", size: "sm" })}>
              저장한 글
            </Link>
            <Link href="/settings" className={buttonVariants({ variant: "ghost", size: "sm" })}>
              설정
            </Link>
            <LogoutButton />
          </>
        ) : (
          <Link href="/auth/login" className={buttonVariants({ variant: "ghost", size: "sm" })}>
            로그인
          </Link>
        )}
        <ThemeToggle />
      </nav>
    </header>
  );
}
