import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  async redirects() {
    return [
      {
        source: "/:path*",
        has: [{ type: "host", value: "www.nishant.top" }],
        destination: "https://nishant.top/:path*",
        permanent: true,
      },
      // Only the production aliases: preview deployments have other hosts and keep working.
      ...["nishant-portfolio-phi.vercel.app", "nishant-portfolio-sable.vercel.app"].map((value) => ({
        source: "/:path*",
        has: [{ type: "host" as const, value }],
        destination: "https://nishant.top/:path*",
        permanent: true,
      })),
    ];
  },
};

export default nextConfig;
