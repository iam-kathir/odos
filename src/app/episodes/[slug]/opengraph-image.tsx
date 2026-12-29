import { ImageResponse } from "next/og";
import { getPublishedEpisodeBySlug } from "@/lib/data/publicQueries";

export const alt = "One Day One Startup — Episode";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default async function EpisodeOpenGraphImage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const episode = await getPublishedEpisodeBySlug(slug);

  const epBadge = episode
    ? `EPISODE ${String(episode.episode_number).padStart(3, "0")}`
    : "ODOS PODCAST";
  const title = episode?.title ?? "One Day, One Startup.";
  const guestLine = episode?.guest
    ? [episode.guest.full_name, episode.guest.startup_name]
        .filter(Boolean)
        .join("  ·  ")
    : "Student Founder Interview";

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
              fontSize: 20,
              fontWeight: 800,
              letterSpacing: "0.14em",
            }}
          >
            {epBadge}
          </div>
          <div
            style={{
              fontSize: 20,
              letterSpacing: "0.2em",
              color: "#A5A19A",
              textTransform: "uppercase",
            }}
          >
            EDC · CIT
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
              fontSize: title.length > 52 ? 52 : 64,
              fontWeight: 800,
              lineHeight: 1.08,
              color: "#F5F0E8",
            }}
          >
            {title}
          </div>
          <div
            style={{
              fontSize: 28,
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
            Every idea has a story.
          </div>
        </div>
      </div>
    ),
    { ...size }
  );
}
