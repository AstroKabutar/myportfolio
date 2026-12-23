import type { NextConfig } from "next";

// Static export: `next build` writes plain files to out/, which get synced to
// the S3 bucket behind CloudFront (see scripts/deploy.sh). trailingSlash makes
// every route a folder with its own index.html (projects/index.html), which
// the CloudFront Function on the job/cheap-infra branch resolves.
const nextConfig: NextConfig = {
  output: "export",
  trailingSlash: true,
  images: {
    // No image optimisation server in a static export; photos come straight
    // from S3 through CloudFront.
    unoptimized: true,
  },
};

export default nextConfig;
