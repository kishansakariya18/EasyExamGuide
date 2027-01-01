import { PostList } from "@/components/post-list";
import { getLatestPosts } from "@/lib/content";
import { pageMetadata } from "@/lib/seo";

const description = "Study plans, exam patterns and preparation advice for competitive exams.";
export const metadata = pageMetadata({ title: "Blog", description, path: "/blog" });

export default async function BlogPage() {
  const posts = await getLatestPosts(200);
  return (
    <div className="wrap py-10">
      <h1 className="text-4xl font-extrabold">Blog</h1>
      <p className="mt-3 mb-8 max-w-2xl text-lg text-muted">{description}</p>
      {posts.length ? <PostList posts={posts} /> : <p>No articles yet. New ones are on the way.</p>}
    </div>
  );
}
