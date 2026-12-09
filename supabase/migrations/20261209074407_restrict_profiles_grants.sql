-- Default privileges on public grant every table to anon/authenticated, which made the
-- column-level grant in create_profiles a no-op. Reset to exactly what the app needs.
revoke all on public.profiles from anon, authenticated;

grant select on public.profiles to authenticated;
grant update (display_name) on public.profiles to authenticated;
