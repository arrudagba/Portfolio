import { NextResponse } from "next/server";
import { renderPost } from "../../../../lib/renderPost";

// Used by the post page to switch a post's language without a full reload. The
// first render of a post happens on the server (app/blog/[slug]/page.tsx).
export async function GET(
  request: Request,
  { params }: { params: Promise<{ slug: string }> }
) {
  const { slug } = await params;
  const lang = new URL(request.url).searchParams.get("lang") ?? undefined;

  const post = await renderPost(slug, lang);
  if (!post) {
    return NextResponse.json({ error: "Post not found" }, { status: 404 });
  }

  return NextResponse.json(post);
}
