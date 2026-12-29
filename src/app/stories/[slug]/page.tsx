import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ArrowUpRight, Clock, Headphones, User } from "lucide-react";
import { getPublishedStoryBySlug } from "@/lib/data/publicQueries";
import { CopyShareButton } from "@/motion/CopyShareButton";
import { ODOS_SITE } from "@/data/odos";

interface PageProps {
  params: Promise<{ slug: string }>;
}

function getSiteBaseUrl(): string {
  return (process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000").replace(
    /\/$/,
    ""
  );
}

function isSafeHttpUrl(url: string | null): url is string {
  if (!url) return false;
  try {
    const parsed = new URL(url);
    return parsed.protocol === "https:" || parsed.protocol === "http:";
  } catch {
    return false;
  }
}

function renderStoryBlocks(markdown: string) {
  const blocks = markdown
    .split(/\n{2,}/)
    .map((b) => b.trim())
    .filter(Boolean);

  return blocks.map((block, idx) => {
    if (block.startsWith("### ")) {
      return (
        <h3
          key={idx}
          className="font-display text-xl sm:text-2xl font-bold text-[#F5F0E8] pt-4"
        >
          {block.slice(4).trim()}
        </h3>
      );
    }

    if (block.startsWith("## ")) {
      return (
        <h2
          key={idx}
          className="font-display text-2xl sm:text-3xl font-bold text-[#F5F0E8] pt-6"
        >
          {block.slice(3).trim()}
        </h2>
      );
    }

    if (block.startsWith("# ")) {
      return (
        <h2
          key={idx}
          className="font-display text-2xl sm:text-3xl font-bold text-[#F5F0E8] pt-6"
        >
          {block.slice(2).trim()}
        </h2>
      );
    }

    if (block.startsWith("> ")) {
      return (
        <blockquote
          key={idx}
          className="border-l-2 border-[#F47735] pl-5 py-1 italic text-[#F5F0E8]/90 text-base sm:text-lg"
        >
          {block.replace(/^>\s?/gm, "")}
        </blockquote>
      );
    }

    const lines = block.split("\n").map((l) => l.trim());
    if (lines.every((l) => l.startsWith("- ") || l.startsWith("* "))) {
      return (
        <ul key={idx} className="space-y-2.5 pl-1">
          {lines.map((line, i) => (
            <li
              key={i}
              className="flex items-start gap-3 text-base sm:text-[17px] text-[#F5F0E8]/85 leading-relaxed"
            >
              <span className="w-1.5 h-1.5 rounded-full bg-[#F47735] mt-2.5 shrink-0" />
              <span>{line.slice(2).trim()}</span>
            </li>
          ))}
        </ul>
      );
    }

    return (
      <p
        key={idx}
        className="text-base sm:text-[17px] text-[#F5F0E8]/85 leading-[1.8] whitespace-pre-line"
      >
        {block}
      </p>
    );
  });
}

export const revalidate = 60;

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug } = await params;
  const story = await getPublishedStoryBySlug(slug);

  if (!story) {
    return {
      title: "Story Not Found",
    };
  }

  const description =
    story.excerpt ||
    `A student startup story featured on One Day One Startup (ODOS), EDC, CIT.`;

  return {
    title: story.title,
    description,
    alternates: {
      canonical: `/stories/${story.slug}`,
    },
    openGraph: {
      title: story.title,
      description,
      type: "article",
      publishedTime: story.published_at ?? undefined,
    },
    twitter: {
      card: "summary_large_image",
      title: story.title,
      description,
    },
  };
}

export default async function StoryDetailPage({ params }: PageProps) {
  const { slug } = await params;
  const story = await getPublishedStoryBySlug(slug);

  if (!story) {
    notFound();
  }

  const baseUrl = getSiteBaseUrl();
  const shareUrl = `${baseUrl}/stories/${story.slug}`;
  const readingMinutes = story.reading_minutes ?? 4;

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Article",
    headline: story.title,
    description: story.excerpt ?? undefined,
    datePublished: story.published_at ?? undefined,
    url: shareUrl,
    author: story.guest
      ? {
          "@type": "Person",
          name: story.guest.full_name,
        }
      : {
          "@type": "Organization",
          name: `${ODOS_SITE.organisation}, ${ODOS_SITE.institution}`,
        },
    publisher: {
      "@type": "Organization",
      name: `${ODOS_SITE.fullTitle} (${ODOS_SITE.brand})`,
    },
  };

  return (
    <main className="min-h-screen bg-[#101010] text-[#F5F0E8] px-5 sm:px-8 py-16">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c"),
        }}
      />

      <article className="max-w-3xl mx-auto space-y-10">
        <div className="flex items-center justify-between gap-4">
          <Link
            href="/"
            className="inline-flex items-center gap-2 text-xs font-mono-tech uppercase tracking-widest text-[#A5A19A] hover:text-[#F47735] transition-colors"
          >
            <ArrowLeft className="w-3.5 h-3.5" /> Back to ODOS
          </Link>
          <CopyShareButton value={shareUrl} label="Share Story" />
        </div>

        <header className="space-y-5 border-b border-[#F5F0E8]/10 pb-8">
          <div className="flex flex-wrap items-center gap-3 font-mono-tech text-xs">
            <span className="px-3 py-1 rounded-full bg-[#F47735] text-[#101010] font-semibold uppercase tracking-wider">
              Startup Story
            </span>
            <span className="inline-flex items-center gap-1.5 text-[#A5A19A]">
              <Clock className="w-3.5 h-3.5 text-[#F47735]" />
              {readingMinutes} min read
            </span>
            {story.published_at && (
              <span className="text-[#A5A19A]">
                {new Date(story.published_at).toLocaleDateString("en-IN", {
                  day: "numeric",
                  month: "short",
                  year: "numeric",
                })}
              </span>
            )}
          </div>

          <h1 className="font-display text-4xl sm:text-5xl font-bold tracking-tight leading-[1.06]">
            {story.title}
          </h1>

          {story.excerpt && (
            <p className="text-lg text-[#A5A19A] leading-relaxed">
              {story.excerpt}
            </p>
          )}
        </header>

        {story.cover_image_url && (
          <div className="aspect-video w-full rounded-2xl overflow-hidden bg-[#181818] border border-[#F5F0E8]/10">
            <img
              src={story.cover_image_url}
              alt={story.title}
              className="w-full h-full object-cover"
            />
          </div>
        )}

        {/* Guest & Linked Episode */}
        {(story.guest || story.episode) && (
          <section className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {story.guest && (
              <div className="rounded-2xl bg-[#181818] border border-[#F5F0E8]/10 p-5 flex items-start gap-4">
                {story.guest.photo_url ? (
                  <img
                    src={story.guest.photo_url}
                    alt={story.guest.full_name}
                    className="w-12 h-12 rounded-xl object-cover border border-[#F5F0E8]/15 shrink-0"
                  />
                ) : (
                  <div className="w-12 h-12 rounded-xl bg-[#252525] flex items-center justify-center shrink-0">
                    <User className="w-5 h-5 text-[#F47735]" />
                  </div>
                )}
                <div className="min-w-0 space-y-1">
                  <p className="font-mono-tech text-[10px] uppercase tracking-widest text-[#F47735]">
                    Founder
                  </p>
                  <p className="font-display text-lg font-bold truncate">
                    {story.guest.full_name}
                  </p>
                  {story.guest.startup_name && (
                    <p className="text-xs text-[#A5A19A] truncate">
                      {story.guest.startup_name}
                      {story.guest.startup_stage
                        ? ` · ${story.guest.startup_stage}`
                        : ""}
                    </p>
                  )}
                  {isSafeHttpUrl(story.guest.linkedin_url) && (
                    <a
                      href={story.guest.linkedin_url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 font-mono-tech text-[11px] text-[#F47735] hover:text-[#FF9B62] pt-0.5"
                    >
                      LinkedIn <ArrowUpRight className="w-3 h-3" />
                    </a>
                  )}
                </div>
              </div>
            )}

            {story.episode && (
              <Link
                href={`/episodes/${story.episode.slug}`}
                className="group rounded-2xl bg-[#252525] border border-[#F47735]/35 hover:border-[#F47735] p-5 flex items-center justify-between gap-4 transition-colors"
              >
                <div className="min-w-0 space-y-1">
                  <p className="inline-flex items-center gap-1.5 font-mono-tech text-[10px] uppercase tracking-widest text-[#F47735]">
                    <Headphones className="w-3.5 h-3.5" />
                    EP. {String(story.episode.episode_number).padStart(3, "0")}
                  </p>
                  <p className="font-display text-lg font-bold line-clamp-2 group-hover:text-[#FF9B62] transition-colors">
                    {story.episode.title}
                  </p>
                  <p className="font-mono-tech text-[11px] text-[#A5A19A]">
                    Listen to Episode →
                  </p>
                </div>
                <ArrowUpRight className="w-5 h-5 text-[#F47735] shrink-0" />
              </Link>
            )}
          </section>
        )}

        {/* Story Body */}
        <div className="space-y-5 pt-2">
          {renderStoryBlocks(story.body_markdown)}
        </div>
      </article>
    </main>
  );
}
