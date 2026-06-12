import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  async redirects() {
    return [
      {
        source: "/:path*",
        has: [
          {
            type: "host",
            value: "polyeats.com.au",
          },
        ],
        destination: "https://www.polyeats.com.au/:path*",
        permanent: true,
      },
    ];
  },
};

export default nextConfig;
