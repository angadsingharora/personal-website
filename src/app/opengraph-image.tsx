import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { ImageResponse } from "next/og";

/* Link preview card (iMessage, LinkedIn, Slack, X). Static: built once. */

export const alt = "Angad Singh Arora — software, experiments, and occasionally overbuilt ideas";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

const NAME = "Angad Singh Arora";

// Satori needs TTF; Google serves it to a bare Mozilla user agent.
async function font(query: string) {
  const css = await fetch(`https://fonts.googleapis.com/css2?family=${query}`, {
    headers: { "User-Agent": "Mozilla/5.0" },
  }).then((r) => r.text());
  const url = css.match(/src: url\((.+?)\)/)![1];
  return fetch(url).then((r) => r.arrayBuffer());
}

export default async function OpengraphImage() {
  const headshot = await readFile(join(process.cwd(), "public/headshot.png"));
  const src = `data:image/png;base64,${headshot.toString("base64")}`;
  const [serif, sans] = await Promise.all([
    font(`Newsreader:wght@400&text=${encodeURIComponent(NAME)}`),
    font("Inter:wght@400"),
  ]);

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          padding: "0 84px",
          fontFamily: "Inter",
          background: "#0f0f0e",
          color: "#ebe8e2",
        }}
      >
        <div style={{ display: "flex", flexDirection: "column", maxWidth: 690 }}>
          <div style={{ fontFamily: "Newsreader", fontSize: 78, lineHeight: 1.05 }}>
            {NAME}
          </div>
          <div style={{ marginTop: 32, fontSize: 29, lineHeight: 1.45, color: "#9a958c" }}>
            A working archive of software, experiments, and occasionally
            overbuilt ideas.
          </div>
          <div
            style={{
              marginTop: 44,
              display: "flex",
              alignItems: "center",
              fontSize: 19,
              letterSpacing: 3,
              color: "#7c776f",
            }}
          >
            <div
              style={{
                width: 12,
                height: 12,
                borderRadius: 12,
                background: "#e2795e",
                marginRight: 16,
              }}
            />
            SEATTLE · UW COMPUTER SCIENCE · ANGAD.LIVE
          </div>
        </div>
        {/* eslint-disable-next-line @next/next/no-img-element, jsx-a11y/alt-text */}
        <img
          src={src}
          width={300}
          height={300}
          style={{ borderRadius: 6, objectFit: "cover" }}
        />
      </div>
    ),
    {
      ...size,
      fonts: [
        { name: "Inter", data: sans, style: "normal", weight: 400 },
        { name: "Newsreader", data: serif, style: "normal", weight: 400 },
      ],
    },
  );
}
