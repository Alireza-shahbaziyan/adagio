import type { NextConfig } from "next";

function buildBackendRemotePatterns(): NonNullable<
  NonNullable<NextConfig["images"]>["remotePatterns"]
> {
  const raw = process.env.NEXT_PUBLIC_BACKEND_BASE_URL;
  if (!raw) return [];

  try {
    const url = new URL(raw);
    if (url.protocol !== "http:" && url.protocol !== "https:") return [];

    return [
      {
        protocol: url.protocol === "https:" ? "https" : "http",
        hostname: url.hostname,
        ...(url.port ? { port: url.port } : {}),
        pathname: "/**",
      },
    {
        protocol: "http",
        hostname: "api.moonshiner.ir",
        pathname: "/media/**",
      },
    ];
  } catch {
    return [];
  }
}

const nextConfig: NextConfig = {
  async headers() {
    // Keep non-production environments out of search results without affecting the live site.
    if (process.env.NODE_ENV === "production") return [];

    return [
      {
        source: "/:path*",
        headers: [
          {
            key: "X-Robots-Tag",
            value: "noindex, nofollow",
          },
        ],
      },
    ];
  },
  output: "standalone",
  images: {
    remotePatterns: buildBackendRemotePatterns(),
  },
};

export default nextConfig;
