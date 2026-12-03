import type { NextConfig } from "next";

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
  async redirects() {
    return [
      {
        source: "/store/products/:slug",
        destination: "/products/:slug",
        permanent: true,
      },
      {
        source: "/store/collections/:slug",
        destination: "/collections/:slug",
        permanent: true,
      },
      {
        source: "/store/categories/:slug",
        destination: "/categories/:slug",
        permanent: true,
      },
    ];
  },
  async rewrites() {
    return [
      { source: "/products/:slug", destination: "/store/products/:slug" },
      { source: "/collections/:slug", destination: "/store/collections/:slug" },
      { source: "/categories/:slug", destination: "/store/categories/:slug" },
      { source: "/wishlist", destination: "/store/wishlist" },
      { source: "/cart", destination: "/store/cart" },
      { source: "/categories", destination: "/store/categories" },
      { source: "/orders", destination: "/store/orders" },
      { source: "/orders/result", destination: "/store/orders/result" },
      { source: "/orders/:token", destination: "/store/orders/:token" },
      { source: "/orders/:token/result", destination: "/store/orders/:token/result" },
    ];
  },
  output: "standalone",
  images: {
    remotePatterns: [
      {
        protocol: "https",
        hostname: "trustseal.enamad.ir",
      },
      {
        protocol: "https",
        hostname: "api.adagiostyle.ir",
      },
      {
        protocol: "http",
        hostname: "api.adagiostyle.ir",
      },
      {
        protocol: "http",
        hostname: "localhost",
      },
      {
        protocol: "http",
        hostname: "185.110.191.14",
        port: "8008",
        pathname: "/media/**",
      },
    ],
  },
};

export default nextConfig;
