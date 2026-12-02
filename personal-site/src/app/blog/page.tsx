import type { Metadata } from "next";
import { Footer } from "@/components/Footer";
import { Header } from "@/components/Header";
import { getSections } from "@/components/nav";
import { PostList } from "@/components/Writing";
import { getAllPosts } from "@/lib/posts";

export const metadata: Metadata = {
  title: "Writing",
  description: "Notes on things I've built and learned.",
  alternates: { canonical: "/blog" },
};

export default function BlogIndex() {
  const { nav } = getSections();
  const posts = getAllPosts();
  return (
    <>
      <Header items={nav} />
      <main id="main" className="mx-auto max-w-3xl px-5 py-20 sm:px-8 sm:py-28">
        <p className="mb-3 font-mono text-xs uppercase tracking-[0.2em] text-accent-text">Blog</p>
        <h1 className="mb-12 font-display text-5xl tracking-tight sm:text-6xl">Writing</h1>
        {posts.length ? <PostList posts={posts} /> : <p className="text-muted">No posts yet.</p>}
      </main>
      <Footer />
    </>
  );
}
