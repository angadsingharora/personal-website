import { NextResponse } from "next/server";

/* Last played / now playing from Spotify. Needs SPOTIFY_CLIENT_ID,
   SPOTIFY_CLIENT_SECRET and SPOTIFY_REFRESH_TOKEN (see
   scripts/spotify-token.mjs); without them it reports configured: false
   and the widget stays hidden. */

export const dynamic = "force-dynamic";

const TOKEN_URL = "https://accounts.spotify.com/api/token";
const NOW_PLAYING_URL =
  "https://api.spotify.com/v1/me/player/currently-playing";
const RECENTLY_PLAYED_URL =
  "https://api.spotify.com/v1/me/player/recently-played?limit=1";

export type SpotifyTrack = {
  configured: true;
  isPlaying: boolean;
  title: string;
  artist: string;
  album: string;
  albumImageUrl: string | null;
  songUrl: string;
  playedAt: string | null;
};

type RawTrack = {
  name: string;
  artists: { name: string }[];
  album: { name: string; images: { url: string; width: number }[] };
  external_urls: { spotify: string };
};

let cachedToken: { value: string; expiresAt: number } | null = null;

async function getAccessToken(): Promise<string> {
  if (cachedToken && Date.now() < cachedToken.expiresAt) {
    return cachedToken.value;
  }
  const basic = Buffer.from(
    `${process.env.SPOTIFY_CLIENT_ID}:${process.env.SPOTIFY_CLIENT_SECRET}`
  ).toString("base64");
  const res = await fetch(TOKEN_URL, {
    method: "POST",
    headers: {
      Authorization: `Basic ${basic}`,
      "Content-Type": "application/x-www-form-urlencoded",
    },
    body: new URLSearchParams({
      grant_type: "refresh_token",
      refresh_token: process.env.SPOTIFY_REFRESH_TOKEN!,
    }),
    cache: "no-store",
  });
  if (!res.ok) throw new Error(`Spotify token request failed: ${res.status}`);
  const data = (await res.json()) as {
    access_token: string;
    expires_in: number;
  };
  cachedToken = {
    value: data.access_token,
    expiresAt: Date.now() + (data.expires_in - 60) * 1000,
  };
  return cachedToken.value;
}

function shape(
  track: RawTrack,
  isPlaying: boolean,
  playedAt: string | null
): SpotifyTrack {
  // Smallest cover that is still sharp at the 40px the widget draws it.
  const images = [...track.album.images].sort((a, b) => a.width - b.width);
  const image = images.find((i) => i.width >= 80) ?? images[images.length - 1];
  return {
    configured: true,
    isPlaying,
    title: track.name,
    artist: track.artists.map((a) => a.name).join(", "),
    album: track.album.name,
    albumImageUrl: image?.url ?? null,
    songUrl: track.external_urls.spotify,
    playedAt,
  };
}

function json(body: unknown, status = 200) {
  return NextResponse.json(body, {
    status,
    headers: {
      "Cache-Control":
        status === 200
          ? "public, s-maxage=30, stale-while-revalidate=60"
          : "no-store",
    },
  });
}

export async function GET() {
  if (
    !process.env.SPOTIFY_CLIENT_ID ||
    !process.env.SPOTIFY_CLIENT_SECRET ||
    !process.env.SPOTIFY_REFRESH_TOKEN
  ) {
    return json({ configured: false });
  }

  try {
    const headers = { Authorization: `Bearer ${await getAccessToken()}` };

    const now = await fetch(NOW_PLAYING_URL, { headers, cache: "no-store" });
    if (now.status === 200) {
      const data = await now.json();
      if (data?.is_playing && data.item?.type === "track") {
        return json(shape(data.item, true, null));
      }
    }

    const recent = await fetch(RECENTLY_PLAYED_URL, {
      headers,
      cache: "no-store",
    });
    if (!recent.ok) {
      throw new Error(`Spotify recently-played failed: ${recent.status}`);
    }
    const last = (await recent.json()).items?.[0];
    if (!last) return json({ configured: true, empty: true });
    return json(shape(last.track, false, last.played_at));
  } catch (err) {
    console.error(err);
    return json({ error: "spotify_unavailable" }, 502);
  }
}
