const formatter = new Intl.DateTimeFormat("ko-KR", {
  dateStyle: "long",
  timeZone: "Asia/Seoul",
});

export function formatSavedDate(iso: string): string {
  return formatter.format(new Date(iso));
}
