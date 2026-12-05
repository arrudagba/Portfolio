import { getAllPosts } from "../../lib/posts";
import BlogView from "./BlogView";

// The post list is read on the server and sent with the HTML, so the page no
// longer paints empty and then waits on a client-side fetch of /api/posts.
export default function BlogPage() {
  return <BlogView initialPosts={getAllPosts()} />;
}
