"use client";

import Image from "next/image";
import { useEffect, useState } from "react";
import type { SpotifyTrack } from "@/app/api/spotify/route";

const POLL_MS = 60_000;

function ago(iso: string) {
  const mins = Math.max(0, Math.round((Date.now() - Date.parse(iso)) / 60_000));
  if (mins < 1) return "just now";
  if (mins < 60) return `${mins}m ago`;
  const hours = Math.round(mins / 60);
  if (hours < 24) return `${hours}h ago`;
  return `${Math.round(hours / 24)}d ago`;
}

/* Renders nothing until Spotify answers, and nothing at all if the API
   route is unconfigured or failing, so the intro never shows a broken box. */
export function LastPlayed() {
  const [track, setTrack] = useState<SpotifyTrack | null>(null);

  useEffect(() => {
    let cancelled = false;

    const load = async () => {
      if (document.visibilityState !== "visible") return;
      try {
        const res = await fetch("/api/spotify");
        if (!res.ok) return;
        const data = await res.json();
        if (!cancelled && data?.title) setTrack(data);
      } catch {
        /* keep whatever is already shown */
      }
    };

    load();
    const timer = setInterval(load, POLL_MS);
    document.addEventListener("visibilitychange", load);
    return () => {
      cancelled = true;
      clearInterval(timer);
      document.removeEventListener("visibilitychange", load);
    };
  }, []);

  if (!track) return null;

  return (
    <a
      href={track.songUrl}
      target="_blank"
      rel="noopener noreferrer"
      aria-label={`${track.isPlaying ? "Now playing" : "Last played"} on Spotify: ${track.title} by ${track.artist}`}
      className="group mt-4 flex w-full items-center gap-3 motion-safe:animate-[fadeIn_400ms_ease-out]"
    >
      {/* Sleeve with a record peeking out; it spins while a track is
          playing, and on hover otherwise. */}
      <span aria-hidden className="relative h-10 w-[58px] shrink-0">
        <span
          className={`vinyl absolute left-[18px] top-0 h-10 w-10 rounded-full ${
            track.isPlaying
              ? "motion-safe:animate-[spin_3s_linear_infinite]"
              : "motion-safe:group-hover:animate-[spin_3s_linear_infinite]"
          }`}
        />
        {track.albumImageUrl ? (
          <Image
            src={track.albumImageUrl}
            alt=""
            width={40}
            height={40}
            className="relative h-10 w-10 rounded-sm object-cover shadow-[2px_0_6px_rgb(0_0_0/0.35)] saturate-[0.9] transition-[filter] duration-300 group-hover:saturate-100"
          />
        ) : (
          <span className="relative block h-10 w-10 rounded-sm bg-surface" />
        )}
      </span>
      <span className="min-w-0">
        <span className="flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-[0.14em] text-faint">
          {track.isPlaying && (
            <span
              aria-hidden
              className="h-1.5 w-1.5 rounded-full bg-accent motion-safe:animate-pulse"
            />
          )}
          {track.isPlaying
            ? "Now playing"
            : `Last played${track.playedAt ? ` · ${ago(track.playedAt)}` : ""}`}
        </span>
        <span className="mt-0.5 block truncate text-[13.5px] leading-snug text-ink underline decoration-transparent underline-offset-4 transition-colors group-hover:decoration-accent">
          {track.title}
        </span>
        <span className="block truncate text-[12.5px] leading-snug text-muted">
          {track.artist}
        </span>
      </span>
    </a>
  );
}
