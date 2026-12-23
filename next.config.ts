import type { NextConfig } from "next";

// Runs on Amplify Hosting or Vercel (the chat needs a server route). Photos
// and video are not part of the build: they load from S3 through CloudFront
// at NEXT_PUBLIC_CDN_URL.
const nextConfig: NextConfig = {
  images: {
    // Serve photos straight from CloudFront instead of through the host's
    // image optimiser (which bills per image on Vercel).
    unoptimized: true,
  },
};

export default nextConfig;
