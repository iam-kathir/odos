import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { SmoothScrollProvider } from "@/motion/SmoothScrollProvider";
import { ScrollProgressBar } from "@/motion/ScrollProgressBar";
import { ScrollChoreography } from "@/motion/ScrollChoreography";
import { ScrollAtmosphere } from "@/motion/ScrollAtmosphere";
import { ScrollVideoBackdrop } from "@/motion/ScrollVideoBackdrop";
import { MagneticButton } from "@/motion/MagneticButton";
import { AccordionItem } from "@/motion/AccordionItem";
import { CopyShareButton } from "@/motion/CopyShareButton";
import { Navbar } from "@/components/Navbar";
import { DiscussionRail } from "@/components/DiscussionRail";
import { EpisodeRail } from "@/components/EpisodeRail";
import { PinnedStoryStage } from "@/components/PinnedStoryStage";
import { StudioPlate } from "@/components/StudioPlate";
import {
  ODOS_SITE,
  WHAT_WE_LOOK_FOR,
  WHAT_YOU_GAIN,
  DISCUSSION_AREAS,
  PARTICIPATION_STEPS,
  ODOS_FAQS,
} from "@/data/odos";
import {
  getCurrentPublicSeason,
  getPublicSettings,
  getPublishedEpisodes,
  getPublishedStories,
} from "@/lib/data/publicQueries";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const [settings, currentSeason, episodes, stories] = await Promise.all([
    getPublicSettings(),
    getCurrentPublicSeason(),
    getPublishedEpisodes(6),
    getPublishedStories(3),
  ]);

  const socialChannels = [
    { label: "YouTube", url: settings.youtube_url },
    { label: "Instagram", url: settings.instagram_url },
    { label: "LinkedIn", url: settings.linkedin_url },
    { label: "Spotify", url: settings.spotify_url },
  ].filter((item): item is { label: string; url: string } => Boolean(item.url));

  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000";
  const orgJsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Organization",
        name: `${ODOS_SITE.organisation}, ${ODOS_SITE.institution}`,
        url: siteUrl,
      },
      {
        "@type": "PodcastSeries",
        name: ODOS_SITE.fullTitle,
        description: ODOS_SITE.heroSubtitle,
        url: siteUrl,
      },
    ],
  };

  return (
    <SmoothScrollProvider>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(orgJsonLd).replace(/</g, "\\u003c"),
        }}
      />
      <div className="odos-grain relative min-h-screen text-[#F5F0E8]">
        <ScrollAtmosphere />
        <ScrollVideoBackdrop />
        <Navbar />
        <ScrollProgressBar />

        <ScrollChoreography>
          <main id="main-content" tabIndex={-1} className="relative z-10 focus:outline-none">
            {/* Beat 1: Full-Bleed Architectural Hero over Scroll-Scrubbed Video */}
            <section
              data-beat="01"
              className="hero-section relative min-h-[94vh] pt-24 pb-0 flex flex-col justify-between overflow-hidden border-b border-[#F5F0E8]/10 bg-transparent"
            >
              <div className="max-w-7xl mx-auto w-full px-5 sm:px-8 pt-10 pb-12 grid grid-cols-1 lg:grid-cols-12 gap-8 items-end flex-1">
                <div className="lg:col-span-8 space-y-7 z-10">
                  <div className="hero-reveal inline-flex items-center gap-3 px-3.5 py-1.5 rounded-full odos-glass border-[#F47735]/40">
                    <span className="w-1.5 h-1.5 rounded-full bg-[#F47735] animate-pulse" />
                    <span className="font-mono-tech text-[11px] uppercase tracking-[0.22em] text-[#FF9B62]">
                      {ODOS_SITE.organisation} · CIT
                    </span>
                  </div>

                  <h1 className="hero-reveal font-display text-5xl sm:text-7xl lg:text-[6rem] font-bold tracking-[-0.03em] leading-[1.02]">
                    One Day,{" "}
                    <span className="block sm:inline font-serif-accent italic font-normal text-[#F47735] tracking-[-0.01em] text-[1.08em]">
                      One Startup.
                    </span>
                  </h1>

                  <p className="hero-reveal text-base sm:text-xl text-[#F5F0E8]/85 max-w-xl leading-relaxed">
                    {ODOS_SITE.heroSubtitle}
                  </p>

                  <div className="hero-reveal pt-2 flex flex-wrap items-center gap-4">
                    <MagneticButton
                      href="/register"
                      className="inline-flex items-center gap-2 px-7 py-3.5 rounded-full bg-[#F47735] hover:bg-[#FF9B62] text-[#101010] font-semibold text-sm tracking-wide transition-colors min-h-[48px]"
                    >
                      Register Now <ArrowUpRight className="w-4 h-4" />
                    </MagneticButton>
                    <Link
                      href="#how"
                      className="inline-flex items-center gap-2 px-6 py-3.5 rounded-full odos-glass hover:border-[#F47735] text-sm text-[#F5F0E8] transition-colors min-h-[48px]"
                    >
                      See How It Works
                    </Link>
                  </div>
                </div>

                <div className="hero-reveal lg:col-span-4 lg:justify-self-end w-full max-w-xs">
                  <div className="rounded-2xl odos-glass odos-glass-specular p-5 space-y-3">
                    <div className="flex items-center justify-between font-mono-tech text-[11px] uppercase tracking-[0.2em] text-[#F47735]">
                      <span>{currentSeason ? `Season ${String(currentSeason.number).padStart(2, "0")}` : "Season 01"}</span>
                      <span className="inline-flex items-end gap-0.5 h-3" aria-hidden="true">
                        <span className="w-0.5 h-1.5 bg-[#F47735] animate-pulse" />
                        <span className="w-0.5 h-3 bg-[#F47735] animate-pulse" />
                        <span className="w-0.5 h-2 bg-[#FF9B62] animate-pulse" />
                        <span className="w-0.5 h-2.5 bg-[#F47735] animate-pulse" />
                      </span>
                    </div>
                    <p className="text-sm font-medium text-[#F5F0E8] leading-snug">
                      {currentSeason?.interview_format || settings.interview_format_label}
                    </p>
                    <div className="flex items-center justify-between pt-1 border-t border-[#F5F0E8]/10">
                      <span className="text-xs text-[#A5A19A]">7 Founder Lenses</span>
                      <Link
                        href="#areas"
                        className="font-mono-tech text-[11px] uppercase tracking-wider text-[#F47735] hover:text-[#FF9B62]"
                      >
                        Explore →
                      </Link>
                    </div>
                  </div>
                </div>
              </div>

              {/* Scroll-Scrubbed Kinetic Editorial Ticker */}
              <div className="odos-marquee-band border-t border-[#F5F0E8]/10 bg-[#141414]/90 py-3.5 overflow-hidden">
                <div className="odos-marquee-track flex items-center gap-10 whitespace-nowrap font-mono-tech text-xs uppercase tracking-[0.26em] text-[#A5A19A]">
                  {[0, 1, 2, 3].map((i) => (
                    <span key={i} className="inline-flex items-center gap-10">
                      <span>ONE DAY ONE STARTUP</span>
                      <span className="text-[#F47735]">●</span>
                      <span>EDC · COIMBATORE INSTITUTE OF TECHNOLOGY</span>
                      <span className="text-[#F47735]">●</span>
                      <span>ONLINE GOOGLE MEET INTERVIEWS</span>
                      <span className="text-[#F47735]">●</span>
                      <span>EVERY IDEA HAS A STORY</span>
                      <span className="text-[#F47735]">●</span>
                    </span>
                  ))}
                </div>
              </div>
            </section>

            {/* Beat 2: Full-Bleed Warm Ivory Contrast Chapter (About ODOS) */}
            <section
              id="about"
              data-beat="02"
              className="beat-section relative overflow-hidden py-24 sm:py-32 px-5 sm:px-8 bg-[#F5F0E8] text-[#101010]"
            >
              <span
                aria-hidden="true"
                className="beat-watermark pointer-events-none select-none absolute -top-6 right-6 font-display text-[8rem] sm:text-[14rem] font-bold leading-none text-[#101010]"
              >
                02
              </span>
              <div className="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-12 relative z-10">
                <div className="beat-stagger lg:col-span-5 space-y-6">
                  <div className="space-y-4">
                    <p className="font-mono-tech text-xs uppercase tracking-[0.22em] text-[#B44510] font-semibold">
                      02 // About the Show
                    </p>
                    <h2 className="font-display text-4xl sm:text-6xl font-bold tracking-[-0.025em] leading-[1.06]">
                      Clarity{" "}
                      <span className="font-serif-accent italic font-normal text-[#B44510]">
                        over hype.
                      </span>
                    </h2>
                  </div>
                  <StudioPlate
                    variant="ivory"
                    eyebrow="DIAGNOSTIC // 7 LENSES"
                    headline="Sharp questions, zero theatre."
                    meta="ONE-ON-ONE · GOOGLE MEET · CIT"
                  />
                </div>
                <div className="beat-stagger lg:col-span-7 space-y-7 text-[#252525]/85 text-base sm:text-lg leading-relaxed">
                  <p className="text-[#101010] text-lg sm:text-xl font-medium">
                    One Day One Startup is a student entrepreneurship interview series
                    organized by the {ODOS_SITE.organisation} of{" "}
                    {ODOS_SITE.institution}.
                  </p>
                  <p>
                    Students who have a startup idea, or want to build one, sit down for
                    an individual interview with the show&apos;s hosts. The aim is not to
                    judge or simply promote your idea—every interview is built so you
                    leave thinking more clearly about what you are building.
                  </p>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 pt-4 border-t border-[#101010]/15">
                    {WHAT_WE_LOOK_FOR.map((item, idx) => (
                      <div key={item} className="beat-stagger space-y-2 pt-2">
                        <span className="font-mono-tech text-xs text-[#B44510] font-semibold">
                          0{idx + 1}
                        </span>
                        <p className="text-sm font-medium text-[#101010] leading-relaxed">
                          {item}
                        </p>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </section>

            {/* Beat 3: Current Ongoing Series (Dark Obsidian Editorial List) */}
            <section
              data-beat="03"
              className="beat-section relative overflow-hidden py-24 sm:py-32 px-5 sm:px-8 border-b border-[#F5F0E8]/10 bg-[#101010]/45"
            >
              <span
                aria-hidden="true"
                className="beat-watermark pointer-events-none select-none absolute -bottom-10 left-4 font-display text-[8rem] sm:text-[14rem] font-bold leading-none text-[#F47735]"
              >
                S01
              </span>
              <div className="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-12 items-start relative z-10">
                <div className="beat-stagger lg:col-span-5 space-y-6">
                  <div className="space-y-4">
                    <span className="inline-flex items-center gap-2 font-mono-tech text-xs uppercase tracking-[0.22em] text-[#F47735]">
                      <span className="w-2 h-2 rounded-full bg-[#F47735] animate-pulse" />
                      03 // Ongoing Series
                    </span>
                    <h2 className="font-display text-3xl sm:text-5xl font-bold leading-[1.08]">
                      {currentSeason
                        ? `Season ${String(currentSeason.number).padStart(2, "0")} — ${currentSeason.title}`
                        : "Season 01 — Open for CIT Founders"}
                    </h2>
                    {currentSeason?.tagline && (
                      <p className="text-sm text-[#F5F0E8]/80 leading-relaxed">
                        {currentSeason.tagline}
                      </p>
                    )}
                    <p className="text-sm font-mono-tech text-[#A5A19A]">
                      Format:{" "}
                      {currentSeason?.interview_format ||
                        settings.interview_format_label}
                    </p>
                  </div>
                  <StudioPlate
                    variant="obsidian"
                    eyebrow="SEASON 01 // FORMAT"
                    headline="Every idea stress-tested."
                    meta="RECORDED · ARTICLE + AUDIO EDITION"
                  />
                </div>
                <div className="lg:col-span-7 divide-y divide-[#F5F0E8]/12 border-y border-[#F5F0E8]/12">
                  {WHAT_YOU_GAIN.map((gain, i) => (
                    <div
                      key={gain}
                      className="beat-stagger py-5 flex items-start gap-5 group"
                    >
                      <span className="font-mono-tech text-xs text-[#F47735] pt-1 shrink-0">
                        0{i + 1}
                      </span>
                      <p className="text-base text-[#F5F0E8]/90 group-hover:text-[#FF9B62] transition-colors leading-relaxed">
                        {gain}
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            </section>

            {/* Beat 4: Podcast Discussion Areas */}
            <section
              id="areas"
              data-beat="04"
              className="beat-section relative overflow-hidden py-24 sm:py-32 px-5 sm:px-8 border-b border-[#F5F0E8]/10 bg-[#101010]/35"
            >
              <div className="max-w-7xl mx-auto space-y-10 relative z-10">
                <div className="beat-stagger flex flex-col sm:flex-row sm:items-end justify-between gap-4">
                  <div className="space-y-3">
                    <p className="font-mono-tech text-xs uppercase tracking-[0.22em] text-[#F47735]">
                      04 // Areas Explored
                    </p>
                    <h2 className="font-display text-3xl sm:text-5xl font-bold tracking-[-0.02em] leading-[1.08]">
                      Seven lenses on{" "}
                      <span className="font-serif-accent italic font-normal text-[#F47735]">
                        early building.
                      </span>
                    </h2>
                  </div>
                  <p className="text-sm text-[#A5A19A] max-w-sm">
                    These are conversation areas, not a rigid script. Swipe or select a
                    tab to inspect each lens.
                  </p>
                </div>
                <div className="beat-stagger">
                  <DiscussionRail areas={DISCUSSION_AREAS} />
                </div>
              </div>
            </section>

            {/* Beat 5: Pinned Signature Orange Storytelling Stage */}
            <PinnedStoryStage steps={PARTICIPATION_STEPS} />

            {/* Beat 6: Become a Guest */}
            <section
              data-beat="06"
              className="beat-section py-24 sm:py-28 px-5 sm:px-8 border-b border-[#F5F0E8]/10 bg-[#101010]/40"
            >
              <div className="beat-stagger max-w-7xl mx-auto rounded-3xl odos-glass p-8 sm:p-12 flex flex-col lg:flex-row lg:items-end justify-between gap-8">
                <div className="space-y-4 max-w-2xl">
                  <p className="font-mono-tech text-xs uppercase tracking-[0.22em] text-[#F47735]">
                    06 // Become a Guest
                  </p>
                  <h2 className="font-display text-4xl sm:text-5xl font-bold tracking-[-0.02em]">
                    Who can apply?
                  </h2>
                  <p className="text-lg sm:text-xl text-[#F5F0E8]">
                    {ODOS_SITE.eligibility}
                  </p>
                  <p className="text-xs sm:text-sm text-[#A5A19A]">
                    {ODOS_SITE.recordingNotice}
                  </p>
                </div>
                <div className="flex flex-wrap items-center gap-3 shrink-0">
                  <MagneticButton
                    href="/register"
                    className="inline-flex items-center justify-center gap-2 px-7 py-4 rounded-full bg-[#F47735] hover:bg-[#FF9B62] text-[#101010] font-semibold text-sm tracking-wide transition-colors min-h-[52px]"
                  >
                    Pitch Your Idea <ArrowUpRight className="w-4 h-4" />
                  </MagneticButton>
                  <CopyShareButton
                    value={settings.registration_form_url}
                    label="Share Form"
                  />
                </div>
              </div>
            </section>

            {/* Beat 7: Rules and Regulations (FAQ Accordion) */}
            <section
              data-beat="07"
              className="beat-section py-24 sm:py-28 px-5 sm:px-8 border-b border-[#F5F0E8]/10 bg-[#101010]/45"
            >
              <div className="beat-stagger max-w-4xl mx-auto space-y-8">
                <div className="space-y-3">
                  <p className="font-mono-tech text-xs uppercase tracking-[0.22em] text-[#F47735]">
                    07 // Rules &amp; Questions
                  </p>
                  <h2 className="font-display text-3xl sm:text-4xl font-bold">
                    Before you register.
                  </h2>
                </div>
                <div>
                  {ODOS_FAQS.map((faq, idx) => (
                    <AccordionItem
                      key={faq.question}
                      question={faq.question}
                      answer={faq.answer}
                      defaultOpen={idx === 0}
                    />
                  ))}
                </div>
              </div>
            </section>

            {/* Beat 8: Released Episodes (shown only when episodes are published) */}
            {episodes.length > 0 && (
              <section
                data-beat="08"
                className="beat-section py-24 sm:py-28 px-5 sm:px-8 border-b border-[#F5F0E8]/10 bg-[#101010]/40"
              >
                <div className="max-w-7xl mx-auto space-y-8">
                  <div className="beat-stagger flex flex-col sm:flex-row sm:items-end justify-between gap-6">
                    <div className="space-y-3">
                      <p className="font-mono-tech text-xs uppercase tracking-[0.22em] text-[#F47735]">
                        08 // Released Episodes
                      </p>
                      <h2 className="font-display text-3xl sm:text-5xl font-bold tracking-[-0.02em]">
                        Latest conversations.
                      </h2>
                    </div>
                    <Link
                      href="/episodes"
                      className="inline-flex items-center gap-2 text-sm font-semibold text-[#F47735] hover:text-[#FF9B62] transition-colors"
                    >
                      Explore Episode Archive <ArrowUpRight className="w-4 h-4" />
                    </Link>
                  </div>

                  <div className="beat-stagger">
                    <EpisodeRail episodes={episodes} />
                  </div>
                </div>
              </section>
            )}

            {/* Beat 9: Blogs & Startup Stories */}
            <section
              data-beat="09"
              className="beat-section py-24 sm:py-28 px-5 sm:px-8 border-b border-[#F5F0E8]/10 bg-[#101010]/45"
            >
              <div className="max-w-7xl mx-auto space-y-8">
                <div className="beat-stagger space-y-3">
                  <p className="font-mono-tech text-xs uppercase tracking-[0.22em] text-[#F47735]">
                    09 // Startup Stories
                  </p>
                  <h2 className="font-display text-3xl sm:text-4xl font-bold">
                    {stories.length > 0
                      ? "Written dispatches from CIT founders."
                      : "Written dispatches coming soon."}
                  </h2>
                </div>

                {stories.length > 0 ? (
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                    {stories.map((story) => (
                      <Link
                        key={story.id}
                        href={`/stories/${story.slug}`}
                        className="beat-stagger group border-t border-[#F5F0E8]/15 hover:border-[#F47735] pt-5 space-y-3 transition-colors"
                      >
                        <div className="flex items-center justify-between font-mono-tech text-xs text-[#F47735]">
                          <span>{story.reading_minutes ?? 4} MIN READ</span>
                          <ArrowUpRight className="w-4 h-4 opacity-70 group-hover:opacity-100" />
                        </div>
                        <h3 className="font-display text-xl font-bold text-[#F5F0E8] group-hover:text-[#FF9B62] transition-colors">
                          {story.title}
                        </h3>
                        {story.excerpt && (
                          <p className="text-sm text-[#A5A19A] line-clamp-3">
                            {story.excerpt}
                          </p>
                        )}
                      </Link>
                    ))}
                  </div>
                ) : (
                  <p className="beat-stagger text-sm text-[#A5A19A] max-w-xl">
                    Every featured interview can be paired with an editorial startup story
                    under{" "}
                    <code className="font-mono-tech text-[#F5F0E8]">
                      /stories/[slug]
                    </code>
                    .
                  </p>
                )}
              </div>
            </section>

            {/* Beat 10: Social Media Presence */}
            <section
              data-beat="10"
              className="beat-section py-16 px-5 sm:px-8 border-b border-[#F5F0E8]/10 bg-[#101010]/45"
            >
              <div className="beat-stagger max-w-7xl mx-auto flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                  <p className="font-mono-tech text-xs uppercase tracking-[0.22em] text-[#F47735]">
                    10 // Channels
                  </p>
                  <p className="text-sm text-[#A5A19A] mt-1">
                    {socialChannels.length > 0
                      ? "Follow ODOS across our official channels."
                      : "Official YouTube, Instagram, and LinkedIn links will appear once configured in Website Settings."}
                  </p>
                </div>

                {socialChannels.length > 0 ? (
                  <div className="flex flex-wrap items-center gap-3">
                    {socialChannels.map((ch) => (
                      <a
                        key={ch.label}
                        href={ch.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full border border-[#F5F0E8]/15 hover:border-[#F47735] text-xs font-mono-tech uppercase text-[#F5F0E8] transition-colors"
                      >
                        {ch.label} <ArrowUpRight className="w-3.5 h-3.5" />
                      </a>
                    ))}
                  </div>
                ) : (
                  <span className="font-mono-tech text-xs text-[#A5A19A]">
                    SOCIAL LINKS // PENDING CONFIG
                  </span>
                )}
              </div>
            </section>
          </main>
        </ScrollChoreography>

        {/* Beat 11: Monumental Closing & Footer */}
        <footer data-beat="11" className="relative z-10 py-24 px-5 sm:px-8 bg-[#101010]">
          <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-start sm:items-end justify-between gap-8">
            <div className="space-y-3">
              <p className="font-display text-4xl sm:text-6xl font-bold tracking-[-0.03em]">
                Every idea has{" "}
                <span className="font-serif-accent italic font-normal text-[#F47735]">
                  a story.
                </span>
              </p>
              <p className="text-sm text-[#A5A19A]">
                {ODOS_SITE.fullTitle} · {ODOS_SITE.organisation},{" "}
                {ODOS_SITE.institution}
              </p>
            </div>
            <div className="flex items-center gap-6 text-xs font-mono-tech text-[#A5A19A]">
              <Link href="/register" className="hover:text-[#F47735]">
                /REGISTER
              </Link>
              <Link href="/episodes" className="hover:text-[#F47735]">
                /EPISODES
              </Link>
              <Link href="/admin" prefetch={false} className="hover:text-[#F47735]">
                /ADMIN
              </Link>
            </div>
          </div>
        </footer>
      </div>
    </SmoothScrollProvider>
  );
}
