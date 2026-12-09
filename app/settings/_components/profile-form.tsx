"use client";

import { useActionState } from "react";

import { updateDisplayName } from "@/app/settings/actions";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

type ProfileFormProps = {
  email: string;
  displayName: string;
  updatedAt: string;
};

export function ProfileForm({ email, displayName, updatedAt }: ProfileFormProps) {
  const [state, formAction, isPending] = useActionState(updateDisplayName, null);

  return (
    <form action={formAction} className="flex flex-col gap-6">
      <div className="grid gap-2">
        <Label htmlFor="email">이메일</Label>
        <Input id="email" type="email" value={email} readOnly disabled />
      </div>
      <div className="grid gap-2">
        <Label htmlFor="display_name">표시 이름</Label>
        <Input id="display_name" name="display_name" defaultValue={displayName} maxLength={50} />
      </div>
      {state && (
        <p className={state.ok ? "text-sm text-muted-foreground" : "text-sm text-destructive"}>
          {state.message}
        </p>
      )}
      <div className="flex items-center justify-between gap-4">
        <p className="text-xs text-muted-foreground">
          마지막 수정: <time dateTime={updatedAt} suppressHydrationWarning>{new Date(updatedAt).toLocaleString("ko-KR")}</time>
        </p>
        <Button type="submit" disabled={isPending}>
          {isPending ? "저장 중..." : "저장"}
        </Button>
      </div>
    </form>
  );
}
