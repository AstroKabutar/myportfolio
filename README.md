# My Portfolio Website

Next.js remake of my portfolio. The app runs on Amplify Hosting or Vercel;
photos and the walkthrough video stay in S3 and load through CloudFront. The
"Ask me anything" chat pops up on landing and answers through Amazon Bedrock.

Terraform for the bucket, CloudFront and the Bedrock key is on the
`job/cheap-infra` branch. Nothing here depends on Amplify or Vercel: it's all
environment variables.

## Environment variables

| Variable | Example | Notes |
|---|---|---|
| `NEXT_PUBLIC_CDN_URL` | `https://dxxxx.cloudfront.net` | CloudFront URL for the media bucket. Read at build time. |
| `BEDROCK_API_KEY` | | `terraform output -raw bedrock_api_key` in `AWS_Services/bedrock`. Server only, never `NEXT_PUBLIC_`. |
| `BEDROCK_REGION` | `ap-south-1` | Default `ap-south-1`. |
| `BEDROCK_MODEL_ID` | `google.gemma-3-4b-it` | Default. Cheapest text model on Bedrock in Mumbai. |
| `BEDROCK_ENDPOINT` | | Optional override (VPC endpoint, mock). |

- **Vercel:** add them under Project → Settings → Environment Variables. Nothing else.
- **Amplify:** add them under App settings → Environment variables. `amplify.yml`
  copies them into `.env.production` at build, because Amplify doesn't pass
  env vars to the SSR runtime by itself. Don't name anything `AWS_*` there (reserved).

## Local

```sh
npm ci
cp .env.example .env.local
npm run dev                                         # http://localhost:3000
npm run lint && npm run typecheck && npm run build
```

## Chat

- `app/api/chat/route.ts` calls Bedrock Converse with the API key as a bearer
  token. Caps: 500 chars per question, last 10 messages, 300 output tokens,
  ~10 requests/min per IP (per server instance, best effort).
- What the bot knows is in `lib/persona.ts` (plus the project list). Edit it there.
- The chat opens on landing; once a visitor closes it, it stays closed for that tab.
- The face photo is `src/images/face.jpg` in the media bucket.

## Media in S3

```
src/images/me.jpg                     hero photo
src/images/face.jpg                   chat avatar
src/clicks/<category folder>/<file>   My Clicks gallery
src/walkthrough/Videoconduit.mp4
```

## Adding photos to My Clicks

The gallery is `content/photos.json`: categories (chip title, S3 folder) and
their photos (file, title, caption, text). It ships empty.

```sh
BUCKET_NAME=<bucket> node scripts/add-photo.mjs \
  --category lightpainting --file ./DSC01234.jpg \
  --title "Halo light painting" --caption "Halo" --text "How I shot it..."
git commit -am "Add photo" && git push        # Amplify/Vercel redeploys
```

- Uploads to `s3://<bucket>/<category folder>/<file>` with the aws CLI, then adds the entry.
- `--caption` defaults to the title, `--text` to empty, `--name` renames the S3 object.
- `--no-upload` only edits the JSON (file already in S3).
- New category: add it to `content/photos.json`. Remove a photo: delete its entry.

`scripts/thumbnail_generator.py` is the old helper for making photo thumbnails.
