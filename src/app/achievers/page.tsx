import type { Metadata } from "next";
import { PageHead } from "@/components/PageHead";
import { PostList } from "@/components/PostList";
import { posts } from "@/lib/content";

export const metadata: Metadata = { title: "Achievers", description: "Recognition lists for every financial year.", alternates: { canonical: "/achievers" } };
export default function Page() {
  return <><PageHead title="Achievers" lead="Recognition lists for every financial year." /><div className="wrap section"><PostList posts={posts.filter((p) => p.category === "achievers")} /></div></>;
}
