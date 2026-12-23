import { NextResponse } from "next/server";

/* Public GitHub activity for the intro: the most recently pushed repo and
   a four-week grid of daily contributions. The grid is read from the same
   contribution calendar GitHub draws on the profile page, and the push
   time from the repos API. (The public events feed this used before lags
   by days and drops pushes, so both numbers went stale.) Cached for 15
   minutes. Set GITHUB_TOKEN to raise the REST rate limit if it matters. */

export const revalidate = 900;

const USER = "angadsingharora";
const DAYS = 28;

export type GitHubActivity = {
  available: true;
  /** Oldest day first, DAYS entries, contributions per day. */
  days: number[];
  lastPush: { repo: string; url: string; at: string } | null;
};

type Repo = { name: string; html_url: string; pushed_at: string | null };

const pacificDay = new Intl.DateTimeFormat("en-CA", {
  timeZone: "America/Los_Angeles",
});

/* date (YYYY-MM-DD) -> contribution count, parsed from the calendar markup:
   each day is a <td data-date id>, and its count sits in a <tool-tip for=id>
   reading "3 contributions on …" or "No contributions on …". */
async function calendar(): Promise<Map<string, number>> {
  const res = await fetch(`https://github.com/users/${USER}/contributions`, {
    headers: { "X-Requested-With": "XMLHttpRequest" },
    next: { revalidate },
  });
  if (!res.ok) throw new Error(`GitHub calendar failed: ${res.status}`);
  const html = await res.text();

  const dateById = new Map<string, string>();
  for (const [tag] of Array.from(html.matchAll(/<td\b[^>]*ContributionCalendar-day[^>]*>/g))) {
    const date = tag.match(/data-date="(\d{4}-\d{2}-\d{2})"/)?.[1];
    const id = tag.match(/\bid="([^"]+)"/)?.[1];
    if (date && id) dateById.set(id, date);
  }

  const counts = new Map<string, number>();
  const tips = html.matchAll(
    /<tool-tip\b[^>]*\bfor="([^"]+)"[^>]*>\s*(\d+|No) contributions?\b/g
  );
  for (const [, id, n] of Array.from(tips)) {
    const date = dateById.get(id);
    if (date) counts.set(date, n === "No" ? 0 : Number(n));
  }
  if (counts.size === 0) throw new Error("GitHub calendar: no days parsed");
  return counts;
}

async function lastPushed(): Promise<Repo | undefined> {
  const res = await fetch(
    `https://api.github.com/users/${USER}/repos?sort=pushed&per_page=1`,
    {
      headers: {
        Accept: "application/vnd.github+json",
        ...(process.env.GITHUB_TOKEN
          ? { Authorization: `Bearer ${process.env.GITHUB_TOKEN}` }
          : {}),
      },
      next: { revalidate },
    }
  );
  if (!res.ok) throw new Error(`GitHub repos failed: ${res.status}`);
  return (await res.json())[0];
}

export async function GET() {
  try {
    const [counts, repo] = await Promise.all([calendar(), lastPushed()]);

    const days = Array.from({ length: DAYS }, (_, i) => {
      const day = new Date(Date.now() - (DAYS - 1 - i) * 86_400_000);
      return counts.get(pacificDay.format(day)) ?? 0;
    });

    const body: GitHubActivity = {
      available: true,
      days,
      lastPush: repo?.pushed_at
        ? { repo: repo.name, url: repo.html_url, at: repo.pushed_at }
        : null,
    };
    return NextResponse.json(body);
  } catch (err) {
    console.error(err);
    return NextResponse.json({ available: false });
  }
}
