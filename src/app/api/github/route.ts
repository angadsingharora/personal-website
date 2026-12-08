import { NextResponse } from "next/server";

/* Public GitHub activity for the intro: the most recent push and a
   four-week grid of daily activity. Uses the unauthenticated events API
   (public repos only), cached for 15 minutes so it stays well inside the
   rate limit. Set GITHUB_TOKEN to raise that limit if it ever matters. */

export const revalidate = 900;

const USER = "angadsingharora";
const DAYS = 28;
const COUNTED = new Set([
  "PushEvent",
  "PullRequestEvent",
  "CreateEvent",
  "IssuesEvent",
  "ReleaseEvent",
  "PublicEvent",
]);

export type GitHubActivity = {
  available: true;
  /** Oldest day first, DAYS entries, events per Pacific-time day. */
  days: number[];
  lastPush: { repo: string; url: string; at: string } | null;
};

type Event = { type: string; created_at: string; repo: { name: string } };

const pacificDay = new Intl.DateTimeFormat("en-CA", {
  timeZone: "America/Los_Angeles",
});

async function page(n: number): Promise<Event[]> {
  const res = await fetch(
    `https://api.github.com/users/${USER}/events/public?per_page=100&page=${n}`,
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
  if (!res.ok) throw new Error(`GitHub events failed: ${res.status}`);
  return res.json();
}

export async function GET() {
  try {
    const events = (await Promise.all([page(1), page(2)])).flat();

    const index = new Map<string, number>();
    for (let i = 0; i < DAYS; i++) {
      const day = new Date(Date.now() - (DAYS - 1 - i) * 86_400_000);
      index.set(pacificDay.format(day), i);
    }

    const days = new Array<number>(DAYS).fill(0);
    for (const e of events) {
      if (!COUNTED.has(e.type)) continue;
      const i = index.get(pacificDay.format(new Date(e.created_at)));
      if (i !== undefined) days[i]++;
    }

    const push = events
      .filter((e) => e.type === "PushEvent")
      .sort((a, b) => b.created_at.localeCompare(a.created_at))[0];

    const body: GitHubActivity = {
      available: true,
      days,
      lastPush: push
        ? {
            repo: push.repo.name.split("/")[1] ?? push.repo.name,
            url: `https://github.com/${push.repo.name}`,
            at: push.created_at,
          }
        : null,
    };
    return NextResponse.json(body);
  } catch (err) {
    console.error(err);
    return NextResponse.json({ available: false });
  }
}
