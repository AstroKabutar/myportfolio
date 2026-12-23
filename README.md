# My Portfolio Website

Next.js remake of my portfolio, exported as a static site and served from S3
through CloudFront. Photos and the walkthrough video are not in this repo:
they stay in the same S3 bucket under `src/` and load through CloudFront.

The Terraform for the bucket and distribution is on the `job/cheap-infra` branch.

Older write-up on how the first version was hosted:
https://medium.com/@shahin.sheikh1337/how-i-hosted-my-portfolio-website-2b1b6c09ba3f

## Pages

- `/` hero with pointer light painting, "How this page reaches you" hops
- `/projects/` project cards (Videoconduit walkthrough video from S3)
- `/clicks/` photo categories, grid and details dialog

Content lives in `lib/projects.ts` and `lib/photos.ts`.

## Local

```sh
npm ci
cp .env.example .env.local      # set NEXT_PUBLIC_CDN_URL to the CloudFront URL to see real photos
npm run dev                     # http://localhost:3000
npm run lint && npm run typecheck && npm run build   # static output in out/
```

## Media layout in S3 (unchanged from the old site)

```
src/images/me.jpg
src/clicks/astrophotgraphy/{Moon2,Moon,Orion,Polaris,Star_Trails}.jpg
src/clicks/lightpainting/DSC0*.jpg
src/walkthrough/Videoconduit.mp4
```

If the new bucket is a different one from the old site's, copy the media once:

```sh
aws s3 sync s3://<old-bucket>/src/ s3://<new-bucket>/src/
```

## Deploy

```sh
BUCKET_NAME=<bucket> DISTRIBUTION_ID=<id> npm run deploy
```

Builds, syncs `out/` to the bucket (leaving `src/` alone) and invalidates
CloudFront. Folder URLs like `/projects` resolve to `projects/index.html`
through the CloudFront Function defined on `job/cheap-infra`.

`scripts/thumbnail_generator.py` is the old helper for making photo thumbnails.
