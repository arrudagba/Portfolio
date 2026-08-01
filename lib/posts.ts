import fs from "fs";
import path from "path";
import matter from "gray-matter";
import { remark } from "remark";
import html from "remark-html";

const postsDirectory = path.join(process.cwd(), "app/blog/posts");

// Slugs and languages come from URLs, so both are validated before touching the
// filesystem. A post is either a flat file (posts/slug.md, treated as English)
// or a folder with one file per language (posts/slug/en.md, posts/slug/pt.md).
const SLUG_RE = /^[A-Za-z0-9][A-Za-z0-9._-]*$/;
const LANG_RE = /^[a-z]{2}(?:-[A-Za-z]{2})?$/;
export const DEFAULT_POST_LANG = "en";

export function isValidSlug(slug: string): boolean {
  return SLUG_RE.test(slug) && !slug.includes("..");
}

export function getPostLanguages(slug: string): string[] {
  const dir = path.join(postsDirectory, slug);
  if (!fs.existsSync(dir) || !fs.statSync(dir).isDirectory()) return [];
  return fs
    .readdirSync(dir)
    .filter((f) => f.endsWith(".md"))
    .map((f) => f.replace(/\.md$/, ""))
    .filter((l) => LANG_RE.test(l))
    .sort();
}

export interface ResolvedPostFile {
  filePath: string;
  language: string;
  languages: string[];
}

// Picks the file that backs a post in the requested language, falling back to
// English and then to whatever language exists. Returns null for unknown posts.
export function resolvePostFile(slug: string, lang?: string): ResolvedPostFile | null {
  if (!isValidSlug(slug)) return null;
  if (lang && !LANG_RE.test(lang)) lang = undefined;

  const languages = getPostLanguages(slug);
  if (languages.length > 0) {
    const language =
      lang && languages.includes(lang)
        ? lang
        : languages.includes(DEFAULT_POST_LANG)
          ? DEFAULT_POST_LANG
          : languages[0];
    return {
      filePath: path.join(postsDirectory, slug, `${language}.md`),
      language,
      languages,
    };
  }

  const flatPath = path.join(postsDirectory, `${slug}.md`);
  if (fs.existsSync(flatPath)) {
    return { filePath: flatPath, language: DEFAULT_POST_LANG, languages: [DEFAULT_POST_LANG] };
  }

  return null;
}

export interface Post {
  slug: string;
  title?: string;
  date?: string;
  tag?: string[];
  content: string;
  [key: string]: any;
}

export interface PostMetadata {
  slug: string;
  title: string;
  date: string;
  time: string;
  tag: string[];
  description: string;
  languages: string[];
}

export interface PostData extends PostMetadata {
  contentHtml: string;
  language: string;
}

export function getPosts(): Post[] {
  if (!fs.existsSync(postsDirectory)) {
    console.error("O diretório de posts não existe.");
    return [];
  }

  const filenames = fs.readdirSync(postsDirectory);

  return filenames
    .filter(filename => filename.endsWith('.md'))
    .map((filename) => {
      const filePath = path.join(postsDirectory, filename);
      const fileContents = fs.readFileSync(filePath, "utf8");
      const { data, content } = matter(fileContents);

      return {
        slug: filename.replace(/\.md$/, ""),
        ...data,
        content,
      };
    });
}

export function getAllPosts(): PostMetadata[] {
  const entries = fs.readdirSync(postsDirectory, { withFileTypes: true });

  // One listing entry per post: flat .md files plus language folders, whose
  // metadata comes from the default-language file.
  const slugs = entries
    .filter((e) => (e.isFile() && e.name.endsWith(".md")) || e.isDirectory())
    .map((e) => (e.isFile() ? e.name.replace(/\.md$/, "") : e.name));

  const allPostsData = slugs.flatMap((slug) => {
    const resolved = resolvePostFile(slug);
    if (!resolved) return [];

    const matterResult = matter(fs.readFileSync(resolved.filePath, "utf8"));
    return [
      {
        slug,
        title: matterResult.data.title || "",
        date: matterResult.data.date || "",
        time: matterResult.data.time || "",
        tag: matterResult.data.tag || [],
        description: matterResult.data.description || "",
        languages: resolved.languages,
      },
    ];
  });

  return allPostsData.sort((a, b) => {
    if (a.date < b.date) {
      return 1;
    } else {
      return -1;
    }
  });
}

export async function getPostBySlug(slug: string, lang?: string): Promise<PostData> {
  const resolved = resolvePostFile(slug, lang);

  if (!resolved || !fs.existsSync(resolved.filePath)) {
    throw new Error(`Post not found: ${slug}`);
  }

  const fileContents = fs.readFileSync(resolved.filePath, "utf8");
  const matterResult = matter(fileContents);

  const processedContent = await remark()
    .use(html)
    .process(matterResult.content);
  const contentHtml = processedContent.toString();

  return {
    slug,
    contentHtml,
    title: matterResult.data.title || "",
    date: matterResult.data.date || "",
    time: matterResult.data.time || "",
    tag: matterResult.data.tag || [],
    description: matterResult.data.description || "",
    language: resolved.language,
    languages: resolved.languages,
  };
}
