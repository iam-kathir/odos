import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { SmoothScrollProvider } from "@/motion/SmoothScrollProvider";
import { ScrollProgressBar } from "@/motion/ScrollProgressBar";
import { ScrollChoreography } from "@/motion/ScrollChoreography";
import { ScrollAtmosphere } from "@/motion/ScrollAtmosphere";
import { MagneticButton } from "@/motion/MagneticButton";
import { AccordionItem } from "@/motion/AccordionItem";
import { CopyShareButton } from "@/motion/CopyShareButton";
import { Hero3DWrapper } from "@/scenes/Hero3DWrapper";
import { Navbar } from "@/components/Navbar";
import { DiscussionRail } from "@/components/DiscussionRail";
import { EpisodeRail } from "@/components/EpisodeRail";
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

  return (
    <SmoothScrollProvider>
      <div className="odos-grain relative min-h-screen text-[#F5F0E8]">
        <ScrollAtmosphere />
        <Navbar />
        <ScrollProgressBar />

        <ScrollChoreography>
          <main>
            {/* Beat 1: Cinematic Hero */}
            <section
              data-beat="01"
              className="hero-section relative min-h-[94vh] pt-28 pb-16 px-5 sm:px-8 flex items-center overflow-hidden border-b border-[#F5F0E8]/10"
            >
              <div className="max-w-7xl mx-auto w-full grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
                <div className="lg:col-span-7 space-y-7 z-10">
                  <div className="hero-reveal inline-flex items-center gap-3 px-3.5 py-1.5 rounded-full border border-[#F47735]/35 bg-[#F47735]/10">
                    <span className="w-1.5 h-1.5 rounded-full bg-[#F47735] animate-pulse" />
                    <span className="font-mono-tech text-[11px] uppercase tracking-[0.22em] text-[#FF9B62]">
                      {ODOS_SITE.organisation} · CIT
                    </span>
                  </div>

                  <h1 className="hero-reveal font-display text-5xl sm:text-7xl lg:text-[5.25rem] font-bold tracking-[-0.03em] leading-[1.03]">
                    One Day,{" "}
                    <span className="block sm:inline font-serif-accent italic font-normal text-[#F47735] tracking-[-0.01em] text-[1.08em]">
                      One Startup.
                    </span>
                  </h1>

                  <p className="hero-reveal text-base sm:text-xl text-[#A5A19A] max-w-xl leading-relaxed">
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
                      className="inline-flex items-center gap-2 px-6 py-3.5 rounded-full border border-[#F5F0E8]/20 hover:border-[#F47735] text-sm text-[#F5F0E8] transition-colors min-h-[48px]"
                    >
                      See How It Works
                    </Link>
                  </div>
                </div>

                <div className="hero-parallax-stage lg:col-span-5 h-[360px] sm:h-[430px] lg:h-[500px]">
                  <Hero3DWrapper />
                </div>
              </div>
            </section>

            {/* Beat 2: About ODOS */}
            <section
              id="about"
              data-beat="02"
              className="beat-section relative overflow-hidden py-24 sm:py-32 px-5 sm:px-8 border-b border-[#F5F0E8]/10"
            >
              <span
                aria-hidden="true"
                className="beat-watermark pointer-events-none select-none absolute -top-6 right-6 font-display text-[8rem] sm:text-[13rem] font-bold leading-none text-[#F5F0E8]"
              >
                02
              </span>
              <div className="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-10 relative z-10">
                <div className="beat-stagger lg:col-span-5 space-y-3">
                  <p className="font-mono-tech text-xs uppercase tracking-[0.22em] text-[#F47735]">
                    02 // About the Show
                  </p>
                  <h2 className="font-display text-3xl sm:text-5xl font-bold tracking-[-0.02em] leading-[1.08]">
                    Clarity{" "}
                    <span className="font-serif-accent italic font-normal text-[#FF9B62]">
                      over hype.
                    </span>
                  </h2>
                </div>
                <div className="beat-stagger lg:col-span-7 space-y-6 text-[#A5A19A] text-base sm:text-lg leading-relaxed">
                  <p className="text-[#F5F0E8]">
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
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-4">
                    {WHAT_WE_LOOK_FOR.map((item) => (
                      <div
                        key={item}
                        className="beat-stagger rounded-xl bg-[#181818]/90 border border-[#F5F0E8]/10 hover:border-[#F47735]/40 transition-colors p-5 text-sm text-[#F5F0E8]"
                      >
                        {item}
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </section>

            {/* Beat 3: Current Ongoing Series */}
            <section
              data-beat="03"
              className="beat-section relative overflow-hidden py-24 sm:py-28 px-5 sm:px-8 border-b border-[#F5F0E8]/10 bg-[#161514]/85"
            >
              <span
                aria-hidden="true"
                className="beat-watermark pointer-events-none select-none absolute -bottom-10 left-4 font-display text-[8rem] sm:text-[13rem] font-bold leading-none text-[#F47735]"
              >
                S01
              </span>
              <div className="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-8 items-start relative z-10">
                <div className="beat-stagger lg:col-span-5 space-y-4">
                  <span className="inline-flex items-center gap-2 font-mono-tech text-xs uppercase tracking-[0.22em] text-[#F47735]">
                    <span className="w-2 h-2 rounded-full bg-[#F47735] animate-pulse" />
                    03 // Ongoing Series
                  </span>
                  <h2 className="font-display text-3xl sm:text-4xl font-bold leading-[1.12]">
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
                <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {WHAT_YOU_GAIN.map((gain, i) => (
                    <div
                      key={gain}
                      className="beat-stagger rounded-xl bg-[#101010]/90 border border-[#F5F0E8]/10 hover:border-[#F47735]/40 transition-colors p-5 space-y-2"
                    >
                      <span className="font-mono-tech text-xs text-[#F47735]">
                        0{i + 1}
                      </span>
                      <p className="text-sm text-[#F5F0E8]/90 leading-relaxed">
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
              className="beat-section relative overflow-hidden py-24 sm:py-32 px-5 sm:px-8 border-b border-[#F5F0E8]/10"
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

            {/* Beat 5: How Participation Works */}
            <section
              id="how"
              data-beat="05"
              className="beat-section relative overflow-hidden py-24 sm:py-32 px-5 sm:px-8 border-b border-[#F5F0E8]/10 bg-[#161514]/85"
            >
              <div className="max-w-7xl mx-auto space-y-12 relative z-10">
                <div className="beat-stagger space-y-4">
                  <p className="font-mono-tech text-xs uppercase tracking-[0.22em] text-[#F47735]">
                    05 // How It Works
                  </p>
                  <h2 className="font-display text-3xl sm:text-5xl font-bold tracking-[-0.02em] leading-[1.08]">
                    From idea to{" "}
                    <span className="font-serif-accent italic font-normal text-[#FF9B62]">
                      published story.
                    </span>
                  </h2>
                  {/* Scroll-scrubbed orange hairline track */}
                  <div className="h-[2px] w-full bg-[#F5F0E8]/10 overflow-hidden rounded-full">
                    <div className="steps-progress-line h-full w-full bg-[#F47735] origin-left" />
                  </div>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
                  {PARTICIPATION_STEPS.map((item) => (
                    <div
                      key={item.step}
                      className="beat-stagger rounded-2xl bg-[#101010]/90 border border-[#F5F0E8]/10 hover:border-[#F47735]/45 transition-colors p-6 space-y-4"
                    >
                      <span className="font-mono-tech text-xs text-[#F47735]">
                        STEP // {item.step}
                      </span>
                      <h3 className="font-display text-2xl font-bold">
                        {item.title}
                      </h3>
                      <p className="text-sm text-[#A5A19A] leading-relaxed">
                        {item.description}
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            </section>

            {/* Beat 6: Become a Guest */}
            <section
              data-beat="06"
              className="beat-section py-24 sm:py-28 px-5 sm:px-8 border-b border-[#F5F0E8]/10"
            >
              <div className="beat-stagger max-w-7xl mx-auto rounded-3xl bg-[#252525]/90 border border-[#F47735]/35 p-8 sm:p-12 flex flex-col lg:flex-row lg:items-center justify-between gap-8">
                <div className="space-y-4 max-w-2xl">
                  <p className="font-mono-tech text-xs uppercase tracking-[0.22em] text-[#F47735]">
                    06 // Become a Guest
                  </p>
                  <h2 className="font-display text-3xl sm:text-4xl font-bold">
                    Who can apply?
                  </h2>
                  <p className="text-base sm:text-lg text-[#F5F0E8]">
                    {ODOS_SITE.eligibility}
                  </p>
                  <p className="text-xs sm:text-sm text-[#A5A19A]">
                    {ODOS_SITE.recordingNotice}
                  </p>
                </div>
                <div className="flex flex-wrap items-center gap-3">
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
              className="beat-section py-24 sm:py-28 px-5 sm:px-8 border-b border-[#F5F0E8]/10"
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

            {/* Beat 8: Released Episodes */}
            <section
              data-beat="08"
              className="beat-section py-24 sm:py-28 px-5 sm:px-8 border-b border-[#F5F0E8]/10 bg-[#161514]/85"
            >
              <div className="max-w-7xl mx-auto space-y-8">
                <div className="beat-stagger flex flex-col sm:flex-row sm:items-end justify-between gap-6">
                  <div className="space-y-3">
                    <p className="font-mono-tech text-xs uppercase tracking-[0.22em] text-[#F47735]">
                      08 // Released Episodes
                    </p>
                    <h2 className="font-display text-3xl sm:text-4xl font-bold">
                      {episodes.length > 0
                        ? "Latest conversations."
                        : "First interviews are in production."}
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

            {/* Beat 9: Blogs & Startup Stories */}
            <section
              data-beat="09"
              className="beat-section py-24 sm:py-28 px-5 sm:px-8 border-b border-[#F5F0E8]/10"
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
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
                    {stories.map((story) => (
                      <Link
                        key={story.id}
                        href={`/stories/${story.slug}`}
                        className="beat-stagger group rounded-2xl bg-[#181818]/90 border border-[#F5F0E8]/10 hover:border-[#F47735]/60 p-6 space-y-3 transition-colors"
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
              className="beat-section py-16 px-5 sm:px-8 border-b border-[#F5F0E8]/10 bg-[#161514]/85"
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

        {/* Beat 11: Cinematic Closing & Footer */}
        <footer data-beat="11" className="py-24 px-5 sm:px-8 bg-[#101010]/95">
          <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-start sm:items-end justify-between gap-8">
            <div className="space-y-3">
              <p className="font-display text-3xl sm:text-5xl font-bold tracking-[-0.02em]">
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
              <Link href="/admin" className="hover:text-[#F47735]">
                /ADMIN
              </Link>
            </div>
          </div>
        </footer>
      </div>
    </SmoothScrollProvider>
  );
}
