/** @type {import('next').NextConfig} */
const nextConfig = {
  images: {
    // Spotify album covers for the last-played widget.
    remotePatterns: [{ protocol: "https", hostname: "i.scdn.co" }],
  },
};

export default nextConfig;
