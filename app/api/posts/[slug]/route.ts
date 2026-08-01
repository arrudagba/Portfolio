import { NextResponse } from "next/server";
import fs from "fs";
import matter from "gray-matter";
import { Marked } from "marked";
import { markedHighlight } from "marked-highlight";
import hljs from "highlight.js";
import { resolvePostFile } from "../../../../lib/posts";

// Fenced code blocks (```rust ... ```) come out of markdown already
// syntax-highlighted, so posts never need hand-written span styling again.
const marked = new Marked(
  markedHighlight({
    langPrefix: "hljs language-",
    highlight(code, lang) {
      if (lang && hljs.getLanguage(lang)) {
        return hljs.highlight(code, { language: lang }).value;
      }
      return hljs.highlightAuto(code).value;
    },
  })
);

export async function GET(
  request: Request,
  { params }: { params: Promise<{ slug: string }> }
) {
  const { slug } = await params;
  const lang = new URL(request.url).searchParams.get("lang") ?? undefined;

  // resolvePostFile validates slug and lang and only ever returns paths inside
  // the posts directory, so nothing from the URL reaches the filesystem raw.
  const resolved = resolvePostFile(slug, lang);

  if (!resolved || !fs.existsSync(resolved.filePath)) {
    return NextResponse.json(
      { error: "Post not found" },
      { status: 404 }
    );
  }

  const fileContents = fs.readFileSync(resolved.filePath, "utf8");
  const { data, content } = matter(fileContents);

  if (!Array.isArray(data.tag)) {
    data.tag = data.tag ? [data.tag] : [];
  }

  const contentHtml = await marked.parse(content);

  return NextResponse.json({
    slug,
    ...data,
    contentHtml,
    language: resolved.language,
    languages: resolved.languages,
  });
}
