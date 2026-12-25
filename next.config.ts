import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  images: {
    remotePatterns: [
      {
        protocol: "https",
        hostname: "avatars.githubusercontent.com",
        pathname: "/**",
      },
    ],
  },
  // The Labs page was removed; send existing links to the public projects instead.
  async redirects() {
    return [{ source: "/labs", destination: "/github", permanent: true }];
  },
};

export default nextConfig;
