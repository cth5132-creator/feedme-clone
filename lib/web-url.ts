/** True for an absolute http(s) address with a host (spec 4). */
export function isWebUrl(value: string): boolean {
  const trimmed = value.trim();
  if (!/^https?:\/\//i.test(trimmed)) return false;
  try {
    return new URL(trimmed).hostname.includes(".");
  } catch {
    return false;
  }
}
