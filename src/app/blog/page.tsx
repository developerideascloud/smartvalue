import type { Metadata } from "next";
import { PageHead } from "@/components/PageHead";
import { PostList } from "@/components/PostList";
import { posts } from "@/lib/content";

export const metadata: Metadata = { title: "Blog", description: "Articles on wellness, personal care and direct selling.", alternates: { canonical: "/blog" } };
export default function Page() {
  return <><PageHead title="Blog" lead="Articles on wellness, personal care and direct selling." /><div className="wrap section"><PostList posts={posts.filter((p) => p.category === "blog")} /></div></>;
}
