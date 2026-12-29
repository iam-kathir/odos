import { ImageResponse } from "next/og";
import { getPublishedStoryBySlug } from "@/lib/data/publicQueries";

export const alt = "One Day One Startup — Startup Story";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default async function StoryOpenGraphImage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const story = await getPublishedStoryBySlug(slug);

  const badge = story
    ? `STARTUP STORY  ·  ${story.reading_minutes ?? 4} MIN READ`
    : "STARTUP STORY";
  const title = story?.title ?? "Every Idea Has a Story.";
  const guestLine = story?.guest
    ? [story.guest.full_name, story.guest.startup_name]
        .filter(Boolean)
        .join("  ·  ")
    : story?.episode
      ? `EP. ${String(story.episode.episode_number).padStart(3, "0")} — ${story.episode.title}`
      : "Entrepreneurship Development Cell · CIT";

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          backgroundColor: "#101010",
          color: "#F5F0E8",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          padding: "64px 72px",
          border: "2px solid rgba(244, 119, 53, 0.45)",
        }}
      >
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            width: "100%",
          }}
        >
          <div
            style={{
              display: "flex",
              alignItems: "center",
              padding: "10px 22px",
              borderRadius: "9999px",
              backgroundColor: "#F47735",
              color: "#101010",
              fontSize: 19,
              fontWeight: 800,
              letterSpacing: "0.14em",
            }}
          >
            {badge}
          </div>
          <div
            style={{
              fontSize: 20,
              letterSpacing: "0.2em",
              color: "#A5A19A",
              textTransform: "uppercase",
            }}
          >
            ODOS EDITORIAL
          </div>
        </div>

        <div
          style={{
            display: "flex",
            flexDirection: "column",
            gap: 20,
          }}
        >
          <div
            style={{
              fontSize: title.length > 52 ? 50 : 62,
              fontWeight: 800,
              lineHeight: 1.08,
              color: "#F5F0E8",
            }}
          >
            {title}
          </div>
          <div
            style={{
              fontSize: 26,
              color: "#F47735",
              fontWeight: 600,
            }}
          >
            {guestLine}
          </div>
        </div>

        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            borderTop: "1px solid rgba(245, 240, 232, 0.16)",
            paddingTop: 24,
            width: "100%",
          }}
        >
          <div style={{ fontSize: 20, color: "#F5F0E8", fontWeight: 700 }}>
            One Day One Startup (ODOS)
          </div>
          <div style={{ fontSize: 18, color: "#A5A19A" }}>
            EDC · Coimbatore Institute of Technology
          </div>
        </div>
      </div>
    ),
    { ...size }
  );
}
