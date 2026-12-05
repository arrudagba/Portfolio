import fs from "fs";
import path from "path";
import matter from "gray-matter";
import { Marked } from "marked";
import { markedHighlight } from "marked-highlight";
import hljs from "highlight.js";
import { resolvePostFile } from "./posts";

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

export interface RenderedPost {
  slug: string;
  title: string;
  date: string;
  time: string;
  tag: string[];
  description: string;
  contentHtml: string;
  language: string;
  languages: string[];
  [key: string]: unknown;
}

/** Reads, parses and renders one post. Returns null for an unknown slug. */
export async function renderPost(slug: string, lang?: string): Promise<RenderedPost | null> {
  // resolvePostFile validates slug and lang and only ever returns paths inside
  // the posts directory, so nothing from the URL reaches the filesystem raw.
  const resolved = resolvePostFile(slug, lang);
  if (!resolved || !fs.existsSync(resolved.filePath)) return null;

  const { data, content } = matter(fs.readFileSync(resolved.filePath, "utf8"));
  const tag = Array.isArray(data.tag) ? data.tag : data.tag ? [data.tag] : [];

  const contentHtml = optimizePostImages(await marked.parse(content));

  return {
    slug,
    ...data,
    title: data.title || "",
    date: data.date || "",
    time: data.time || "",
    tag,
    description: data.description || "",
    contentHtml,
    language: resolved.language,
    languages: resolved.languages,
  };
}

// ---- Images -----------------------------------------------------------------
// Posts embed raw <img> tags pointing at full-size PNGs in /public/blog (up to
// ~1 MB each). They are routed through Next's image optimizer (AVIF/WebP at the
// width the reader actually needs), lazy-loaded below the first one, and given
// both dimensions so nothing shifts while they load. The original file stays in
// data-full for the zoom lightbox in PostBody.

const PUBLIC_DIR = path.join(process.cwd(), "public");
const OPTIMIZABLE = /\.(png|jpe?g|webp)$/i;
// Must be members of Next's default deviceSizes/imageSizes.
const CANDIDATE_WIDTHS = [384, 640, 750, 828, 1080, 1200, 1920];
// The article column is max-w-3xl (768px) minus its padding.
const ARTICLE_WIDTH = 720;

const sizeCache = new Map<string, { width: number; height: number } | null>();

function readImageSize(file: string): { width: number; height: number } | null {
  if (sizeCache.has(file)) return sizeCache.get(file)!;
  let size: { width: number; height: number } | null = null;
  try {
    const buf = fs.readFileSync(file);
    if (buf.length > 24 && buf.readUInt32BE(0) === 0x89504e47) {
      // PNG: IHDR is always the first chunk.
      size = { width: buf.readUInt32BE(16), height: buf.readUInt32BE(20) };
    } else if (buf[0] === 0xff && buf[1] === 0xd8) {
      // JPEG: walk the segments to the first start-of-frame marker.
      let i = 2;
      while (i + 9 < buf.length) {
        if (buf[i] !== 0xff) break;
        const marker = buf[i + 1];
        const length = buf.readUInt16BE(i + 2);
        if (marker >= 0xc0 && marker <= 0xcf && ![0xc4, 0xc8, 0xcc].includes(marker)) {
          size = { width: buf.readUInt16BE(i + 7), height: buf.readUInt16BE(i + 5) };
          break;
        }
        i += 2 + length;
      }
    }
  } catch {
    size = null;
  }
  sizeCache.set(file, size);
  return size;
}

function getAttr(tag: string, name: string): string | undefined {
  const match = tag.match(new RegExp(`\\s${name}\\s*=\\s*(?:"([^"]*)"|'([^']*)'|([^\\s>]+))`, "i"));
  return match ? match[1] ?? match[2] ?? match[3] : undefined;
}

function setAttr(tag: string, name: string, value: string): string {
  const escaped = value.replace(/&/g, "&amp;").replace(/"/g, "&quot;");
  if (getAttr(tag, name) !== undefined) {
    return tag.replace(
      new RegExp(`(\\s${name}\\s*=\\s*)(?:"[^"]*"|'[^']*'|[^\\s>]+)`, "i"),
      `$1"${escaped}"`
    );
  }
  return tag.replace(/^<img/i, `<img ${name}="${escaped}"`);
}

const optimizerUrl = (src: string, width: number) =>
  `/_next/image?url=${encodeURIComponent(src)}&w=${width}&q=75`;

export function optimizePostImages(html: string): string {
  let index = 0;
  return html.replace(/<img\b[^>]*>/gi, (tag) => {
    const isFirst = index++ === 0;
    let out = tag;

    // The first image opens the post (usually the LCP); the rest wait for scroll.
    out = setAttr(out, "decoding", "async");
    if (isFirst) out = setAttr(out, "fetchpriority", "high");
    else if (getAttr(out, "loading") === undefined) out = setAttr(out, "loading", "lazy");

    const src = getAttr(out, "src");
    if (!src || !src.startsWith("/") || src.startsWith("//") || src.includes("..")) return out;

    const file = path.join(PUBLIC_DIR, decodeURIComponent(src.split("?")[0]));
    if (!file.startsWith(PUBLIC_DIR + path.sep)) return out;
    const intrinsic = readImageSize(file);

    // Reserve the box before the image arrives: complete whichever dimension the
    // author left out from the file's own aspect ratio.
    const attrWidth = Number(getAttr(out, "width")) || undefined;
    const attrHeight = Number(getAttr(out, "height")) || undefined;
    if (intrinsic) {
      if (!attrWidth && !attrHeight) {
        out = setAttr(out, "width", String(intrinsic.width));
        out = setAttr(out, "height", String(intrinsic.height));
      } else if (attrWidth && !attrHeight) {
        out = setAttr(out, "height", String(Math.round((attrWidth * intrinsic.height) / intrinsic.width)));
      } else if (!attrWidth && attrHeight) {
        out = setAttr(out, "width", String(Math.round((attrHeight * intrinsic.width) / intrinsic.height)));
      }
    }

    if (!OPTIMIZABLE.test(src) || !intrinsic) return out;

    const displayWidth = Math.min(attrWidth ?? intrinsic.width, ARTICLE_WIDTH);
    const widths = CANDIDATE_WIDTHS.filter((w) => w <= intrinsic.width);
    if (widths.length === 0) widths.push(CANDIDATE_WIDTHS[0]);
    const fallback = widths.find((w) => w >= displayWidth) ?? widths[widths.length - 1];

    out = setAttr(out, "data-full", src);
    out = setAttr(out, "srcset", widths.map((w) => `${optimizerUrl(src, w)} ${w}w`).join(", "));
    out = setAttr(out, "sizes", `(max-width: 768px) calc(100vw - 2rem), ${displayWidth}px`);
    out = setAttr(out, "src", optimizerUrl(src, fallback));
    return out;
  });
}
