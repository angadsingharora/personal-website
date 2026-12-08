/* One-time helper: prints a Spotify refresh token for the last-played widget.

   1. Create an app at https://developer.spotify.com/dashboard and add the
      redirect URI http://127.0.0.1:8888/callback
   2. Put SPOTIFY_CLIENT_ID and SPOTIFY_CLIENT_SECRET in .env.local
   3. node --env-file=.env.local scripts/spotify-token.mjs
   4. Open the printed URL, approve, and copy the token into .env.local
      (and Vercel) as SPOTIFY_REFRESH_TOKEN */

import { createServer } from "node:http";
import { randomBytes } from "node:crypto";

const { SPOTIFY_CLIENT_ID: id, SPOTIFY_CLIENT_SECRET: secret } = process.env;
if (!id || !secret) {
  console.error("Set SPOTIFY_CLIENT_ID and SPOTIFY_CLIENT_SECRET first.");
  process.exit(1);
}

const REDIRECT = "http://127.0.0.1:8888/callback";
const state = randomBytes(16).toString("hex");

const authUrl =
  "https://accounts.spotify.com/authorize?" +
  new URLSearchParams({
    response_type: "code",
    client_id: id,
    scope: "user-read-currently-playing user-read-recently-played",
    redirect_uri: REDIRECT,
    state,
  });

const server = createServer(async (req, res) => {
  const url = new URL(req.url, REDIRECT);
  if (url.pathname !== "/callback") return res.writeHead(404).end();

  const code = url.searchParams.get("code");
  if (!code || url.searchParams.get("state") !== state) {
    res.writeHead(400).end("Authorization failed. Check the terminal.");
    console.error("Failed:", url.searchParams.get("error") ?? "state mismatch");
    return server.close();
  }

  const tokenRes = await fetch("https://accounts.spotify.com/api/token", {
    method: "POST",
    headers: {
      Authorization: `Basic ${Buffer.from(`${id}:${secret}`).toString("base64")}`,
      "Content-Type": "application/x-www-form-urlencoded",
    },
    body: new URLSearchParams({
      grant_type: "authorization_code",
      code,
      redirect_uri: REDIRECT,
    }),
  });
  const data = await tokenRes.json();

  if (!data.refresh_token) {
    res.writeHead(500).end("Token exchange failed. Check the terminal.");
    console.error("Token exchange failed:", data);
  } else {
    res.end("Done. You can close this tab and go back to the terminal.");
    console.log(`\nSPOTIFY_REFRESH_TOKEN=${data.refresh_token}\n`);
  }
  server.close();
});

server.listen(8888, "127.0.0.1", () => {
  console.log(`Open this URL and approve access:\n\n${authUrl}\n`);
});
