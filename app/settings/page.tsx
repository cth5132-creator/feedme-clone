import { redirect } from "next/navigation";

import { ProfileForm } from "@/app/settings/_components/profile-form";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { createClient } from "@/lib/supabase/server";

export default async function SettingsPage() {
  const supabase = await createClient();

  const { data: claimsData } = await supabase.auth.getClaims();
  const userId = claimsData?.claims?.sub;
  if (!userId) {
    redirect("/auth/login?next=/settings");
  }

  const { data: profile, error } = await supabase
    .from("profiles")
    .select("email, display_name, created_at, updated_at")
    .eq("id", userId)
    .single();

  return (
    <main className="mx-auto flex w-full max-w-3xl flex-1 flex-col gap-6 px-4 py-4 sm:px-6 sm:py-6">
      <h1 className="font-heading text-[22px] font-semibold tracking-tight">설정</h1>
      <Card>
        <CardHeader>
          <CardTitle>프로필</CardTitle>
          <CardDescription>표시 이름만 바꿀 수 있습니다.</CardDescription>
        </CardHeader>
        <CardContent>
          {profile ? (
            <ProfileForm
              email={profile.email ?? ""}
              displayName={profile.display_name ?? ""}
              updatedAt={profile.updated_at}
            />
          ) : (
            <p className="text-sm text-destructive">
              프로필을 불러오지 못했습니다{error ? `: ${error.message}` : ""}
            </p>
          )}
        </CardContent>
      </Card>
    </main>
  );
}
