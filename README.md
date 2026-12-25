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

## Photos in My Clicks

The gallery is `content/photos.json`: categories (chip title, S3 folder) and
their photos (file, title, caption, text). It ships empty: only the hero
photo (`src/images/me.jpg`) and chat avatar (`src/images/face.jpg`) are used.

### Add a photo

```sh
BUCKET_NAME=<bucket> node scripts/add-photo.mjs \
  --category lightpainting --file ./DSC01234.jpg \
  --title "Halo light painting" --caption "Halo" --text "How I shot it..."
git commit -am "Add photo" && git push        # Amplify/Vercel redeploys
```

It uploads the file to `s3://<bucket>/<category folder>/<file>` with the aws
CLI, then adds the title, caption and text to `content/photos.json`.

| Flag | Required | Notes |
|---|---|---|
| `--category` | yes | `astrophotography`, `lightpainting`, `landscape`, `miscellaneous` |
| `--file` | yes | local image (.jpg .jpeg .png .webp .gif .avif) |
| `--title` | yes | heading in the details dialog |
| `--caption` | no | label under the thumbnail, defaults to the title |
| `--text` | no | description in the dialog, defaults to empty |
| `--name` | no | object name in S3, defaults to the file name (spaces become `_`) |
| `--no-upload` | no | only edit the JSON, the file is already in S3 |

If the upload fails, `content/photos.json` is left unchanged.

### Remove a photo

Delete its entry from `content/photos.json`, then commit and push. The object
stays in S3 until you delete it (`aws s3 rm s3://<bucket>/<folder>/<file>`).

### Add a category

Add an object to `categories` in `content/photos.json` with `key`, `title`,
`folder` (S3 prefix, e.g. `src/clicks/portraits`), `tint` (placeholder colour)
and `"photos": []`. It shows up as a new chip.

### Folder note

Astrophotography now uses `src/clicks/astrophotography`. The old site's
folder was misspelled `src/clicks/astrophotgraphy`; photos there aren't used.

`scripts/thumbnail_generator.py` is the old helper for making photo thumbnails.
