import { extractArticle } from "@/lib/extract-article";
import { isWebUrl } from "@/lib/web-url";

export async function POST(request: Request) {
  const { url } = (await request.json().catch(() => ({}))) as { url?: unknown };
  if (typeof url !== "string" || !isWebUrl(url)) {
    return Response.json({ kind: "invalid-url" }, { status: 400 });
  }
  return Response.json(await extractArticle(url.trim()));
}
