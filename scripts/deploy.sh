#!/usr/bin/env bash
# Build the static site and push it to the portfolio bucket behind CloudFront.
#
#   BUCKET_NAME=<bucket> DISTRIBUTION_ID=<id> bash scripts/deploy.sh
#
# Both values are outputs of the job/cheap-infra branch
# (AWS_Services/s3: bucket_name, AWS_Services/cloudfront: cloudfront_distribution_id).
#
# Photos and the walkthrough video live under src/ in the same bucket and are
# NOT part of the build, so src/ is excluded from the sync (and from --delete).
set -euo pipefail

: "${BUCKET_NAME:?set BUCKET_NAME}"
: "${DISTRIBUTION_ID:?set DISTRIBUTION_ID}"

ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
cd "$ROOT"

npm ci
npm run build

# Hashed build assets: cache for a year.
aws s3 sync out/_next/static "s3://$BUCKET_NAME/_next/static" \
  --delete --cache-control "public,max-age=31536000,immutable"

# Everything else (HTML, RSC payloads): always revalidate.
aws s3 sync out/ "s3://$BUCKET_NAME/" \
  --delete --exclude "src/*" --exclude "_next/static/*" \
  --cache-control "public,max-age=0,must-revalidate"

aws cloudfront create-invalidation --distribution-id "$DISTRIBUTION_ID" --paths "/*" \
  --query 'Invalidation.Id' --output text

echo "Portfolio deployed to s3://$BUCKET_NAME"
