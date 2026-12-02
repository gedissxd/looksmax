import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Footer } from "@/components/Footer";
import { Header } from "@/components/Header";
import { getSections } from "@/components/nav";
import { formatDate, getAllPosts, getPost } from "@/lib/posts";

type Props = { params: Promise<{ slug: string }> };

// Only the posts that exist at build time; anything else is a 404.
export const dynamicParams = false;

export function generateStaticParams() {
  return getAllPosts().map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const post = getPost((await params).slug);
  if (!post) return {};
  return {
    title: post.title,
    description: post.summary,
    alternates: { canonical: `/blog/${post.slug}` },
    openGraph: { type: "article", title: post.title, description: post.summary, publishedTime: post.date },
  };
}

export default async function PostPage({ params }: Props) {
  const post = getPost((await params).slug);
  if (!post) notFound();
  const { nav } = getSections();

  return (
    <>
      <Header items={nav} />
      <main id="main" className="mx-auto max-w-2xl px-5 py-20 sm:px-8 sm:py-24">
        <Link href="/blog" className="text-sm text-muted hover:text-fg">
          ← All posts
        </Link>
        <article className="mt-8">
          <header className="mb-10 border-b border-line pb-8">
            <h1 className="font-display text-4xl leading-tight tracking-tight sm:text-5xl">{post.title}</h1>
            <p className="mt-4 font-mono text-xs uppercase tracking-[0.14em] text-muted">
              <time dateTime={post.date}>{formatDate(post.date)}</time> · {post.readingMinutes} min read
            </p>
          </header>
          <div className="prose" dangerouslySetInnerHTML={{ __html: post.html }} />
        </article>
      </main>
      <Footer />
    </>
  );
}
