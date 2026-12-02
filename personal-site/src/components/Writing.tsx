import Link from "next/link";
import { formatDate, type PostMeta } from "@/lib/posts";
import { ArrowRightIcon } from "./Icons";
import { Section } from "./Section";

export function PostList({ posts }: { posts: PostMeta[] }) {
  return (
    <ul className="divide-y divide-line border-y border-line">
      {posts.map((post) => (
        <li key={post.slug} data-reveal>
          <Link
            href={`/blog/${post.slug}`}
            className="group grid gap-1 py-6 sm:grid-cols-[10rem_1fr] sm:gap-8"
          >
            <time dateTime={post.date} className="pt-1 font-mono text-xs uppercase tracking-[0.14em] text-muted">
              {formatDate(post.date)}
            </time>
            <span>
              <span className="text-xl font-semibold tracking-tight transition-colors group-hover:text-accent-text">
                {post.title}
              </span>
              <span className="mt-1.5 block text-muted">{post.summary}</span>
            </span>
          </Link>
        </li>
      ))}
    </ul>
  );
}

export function Writing({ posts, eyebrow }: { posts: PostMeta[]; eyebrow: string }) {
  return (
    <Section id="writing" eyebrow={eyebrow} title="Writing" intro="Notes on things I've built and learned.">
      <PostList posts={posts.slice(0, 3)} />
      {posts.length > 3 ? (
        <Link
          href="/blog"
          className="mt-8 inline-flex items-center gap-2 font-medium text-accent-text hover:underline"
        >
          All posts <ArrowRightIcon />
        </Link>
      ) : null}
    </Section>
  );
}
