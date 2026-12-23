// Every image and video lives in the portfolio's S3 bucket and is served by
// CloudFront. Keys keep the old site's layout (src/images, src/clicks,
// src/walkthrough) so the existing objects can be synced over unchanged.
const base = (process.env.NEXT_PUBLIC_CDN_URL ?? "").replace(/\/+$/, "");

export function cdn(key: string): string {
  const path = key
    .replace(/^\/+/, "")
    .split("/")
    .map((part) => encodeURIComponent(part))
    .join("/");
  return `${base}/${path}`;
}
