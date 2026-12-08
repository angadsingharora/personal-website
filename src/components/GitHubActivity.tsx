"use client";

import { useEffect, useState } from "react";
import type { GitHubActivity as Activity } from "@/app/api/github/route";
import { ago } from "@/lib/ago";

const LEVELS = [
  "bg-rule",
  "bg-accent/30",
  "bg-accent/55",
  "bg-accent/80",
  "bg-accent",
];

function level(count: number, max: number) {
  if (count === 0) return 0;
  return Math.min(4, Math.max(1, Math.ceil(Math.sqrt(count / max) * 4)));
}

/* Sits under the Spotify widget and mirrors its layout: a 44px slot on the
   left (here a four-week activity grid), caption and title on the right.
   Renders nothing if GitHub is unavailable. */
export function GitHubActivity() {
  const [data, setData] = useState<Activity | null>(null);

  useEffect(() => {
    let cancelled = false;
    fetch("/api/github")
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => {
        if (!cancelled && d?.available) setData(d);
      })
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, []);

  if (!data) return null;

  const max = Math.max(1, ...data.days);
  const total = data.days.reduce((a, b) => a + b, 0);
  const push = data.lastPush;

  return (
    <a
      href={push?.url ?? "https://github.com/angadsingharora"}
      target="_blank"
      rel="noopener noreferrer"
      aria-label={
        push
          ? `Last shipped on GitHub: ${push.repo}, ${ago(push.at)}. ${total} public contributions in the last four weeks.`
          : `GitHub: ${total} public contributions in the last four weeks.`
      }
      className="group mt-4 flex w-full items-center gap-3 motion-safe:animate-[fadeIn_400ms_ease-out]"
    >
      <span
        aria-hidden
        className="grid w-11 shrink-0 grid-cols-7 gap-[1.5px]"
      >
        {data.days.map((count, i) => (
          <span
            key={i}
            className={`aspect-square rounded-[1px] ${LEVELS[level(count, max)]}`}
          />
        ))}
      </span>
      <span className="min-w-0">
        <span className="block font-mono text-[10px] uppercase tracking-[0.14em] text-faint">
          {push ? `Last shipped · ${ago(push.at)}` : "On GitHub"}
        </span>
        <span className="mt-0.5 block truncate text-[13.5px] leading-snug text-ink underline decoration-transparent underline-offset-4 transition-colors group-hover:decoration-accent">
          {push ? push.repo : "angadsingharora"}
        </span>
        <span className="block truncate text-[12.5px] leading-snug text-muted">
          {total} contribution{total === 1 ? "" : "s"} · 4 weeks
        </span>
      </span>
    </a>
  );
}
