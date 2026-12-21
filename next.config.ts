import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  cacheComponents: true,
  partialPrefetching: true,
  async redirects() {
    return [
      {
        source: "/projects",
        destination: "/work",
        permanent: false,
      },
      {
        source: "/projects/:path*",
        destination: "/work",
        permanent: false,
      },
    ];
  },
};

export default nextConfig;
