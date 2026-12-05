import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { renderPost } from "../../../lib/renderPost";
import PostView from "./PostView";

type Props = { params: Promise<{ slug: string }> };

// The post is rendered on the server and arrives with the HTML: no spinner and
// no client fetch before the first paint. Switching language still goes through
// /api/posts/[slug] inside PostView.
export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const post = await renderPost(slug);
  if (!post) return {};
  return {
    title: post.title,
    description: post.description || undefined,
    openGraph: {
      title: post.title,
      description: post.description || undefined,
      type: "article",
    },
  };
}

export default async function BlogPostPage({ params }: Props) {
  const { slug } = await params;
  const post = await renderPost(slug);
  if (!post) notFound();
  return <PostView initialPost={post} />;
}
