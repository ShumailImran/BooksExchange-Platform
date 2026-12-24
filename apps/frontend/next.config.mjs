/** @type {import('next').NextConfig} */
const isVercel = process.env.VERCEL === "1";

const nextConfig = {
  // Standalone output is strictly for Docker self-hosting; Vercel natively handles serverless bundling
  ...(isVercel ? {} : { output: "standalone" }),
  reactStrictMode: true,
  transpilePackages: ["@booksexchange/shared"],
  images: {
    dangerouslyAllowSVG: true,
    contentDispositionType: 'attachment',
    contentSecurityPolicy: "default-src 'self'; script-src 'none'; sandbox;",
    remotePatterns: [
      {
        hostname: 'res.cloudinary.com',
      },
      {
        hostname: 'ui-avatars.com',
      },
      {
        hostname: 'images.unsplash.com',
      },
      {
        hostname: 'lh3.googleusercontent.com',
      },
      {
        hostname: 'avatars.githubusercontent.com',
      },
    ],
  },
  // Proxy API requests through Next.js so cookies stay same-origin (SameSite=Lax).
  // BACKEND_URL is a server-only env var (not NEXT_PUBLIC_) — only the Next.js server sees it.
  // In dev this is unused because NEXT_PUBLIC_API_URL points directly at localhost:4000.
  async rewrites() {
    const rawBackendUrl = process.env.BACKEND_URL;
    if (!rawBackendUrl) return [];
    // Normalize: strip trailing slashes and remove accidental /api suffix so rewrites never produce /api/api
    const cleanBackendUrl = rawBackendUrl.replace(/\/+$/, "").replace(/\/api$/, "");
    return [
      {
        source: "/api/:path*",
        destination: `${cleanBackendUrl}/api/:path*`,
      },
    ];
  },
};

export default nextConfig;

