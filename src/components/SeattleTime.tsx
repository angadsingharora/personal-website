"use client";

import { useEffect, useState } from "react";

const format = new Intl.DateTimeFormat("en-US", {
  timeZone: "America/Los_Angeles",
  hour: "numeric",
  minute: "2-digit",
});

/* The page is prerendered, so the time is filled in on the client. An
   invisible placeholder holds the space until then to avoid a text shift. */
export function SeattleTime() {
  const [time, setTime] = useState<string | null>(null);

  useEffect(() => {
    const tick = () => setTime(format.format(new Date()));
    tick();
    const timer = setInterval(tick, 5_000);
    return () => clearInterval(timer);
  }, []);

  return (
    <p>
      I&apos;m based in Seattle, Washington, where it&apos;s currently{" "}
      <time
        className={`whitespace-nowrap text-ink transition-opacity duration-300 ${
          time ? "opacity-100" : "opacity-0"
        }`}
      >
        {time ?? "12:00 PM"}
      </time>
      .
    </p>
  );
}
