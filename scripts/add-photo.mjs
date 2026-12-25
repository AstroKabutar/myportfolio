#!/usr/bin/env node
// Add a photo to the My Clicks gallery: upload it to the media bucket and add
// its entry to content/photos.json. Then commit and push; Amplify/Vercel
// redeploys and the photo shows up.
//
//   BUCKET_NAME=<bucket> node scripts/add-photo.mjs \
//     --category lightpainting --file ./DSC01234.jpg \
//     --title "Halo light painting" --caption "Halo" --text "How I shot it..."
//
//   --caption  defaults to --title
//   --text     defaults to empty
//   --name     object name in S3 (defaults to the file's name)
//   --no-upload  only edit photos.json (file already in S3)
//
// Categories (key, title, S3 folder) live in content/photos.json; add one
// there to get a new chip. To remove a photo, delete its entry there.
import { spawnSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const dataFile = path.join(root, "content", "photos.json");
const types = { ".jpg": "image/jpeg", ".jpeg": "image/jpeg", ".png": "image/png", ".webp": "image/webp", ".gif": "image/gif", ".avif": "image/avif" };

function fail(msg) {
  console.error(`error: ${msg}`);
  process.exit(1);
}

const args = { upload: true };
const argv = process.argv.slice(2);
for (let i = 0; i < argv.length; i++) {
  const a = argv[i];
  if (a === "--no-upload") args.upload = false;
  else if (a.startsWith("--")) {
    const v = argv[++i];
    if (v === undefined) fail(`${a} needs a value`);
    args[a.slice(2)] = v;
  } else fail(`unexpected argument ${a}`);
}

const data = JSON.parse(fs.readFileSync(dataFile, "utf8"));
const keys = data.categories.map((c) => c.key);
if (!args.category || !args.title || (!args.file && !args.name)) {
  fail(`usage: --category <${keys.join("|")}> --file <path> --title <text> [--caption <text>] [--text <text>] [--name <s3 name>] [--no-upload]`);
}
const cat = data.categories.find((c) => c.key === args.category);
if (!cat) fail(`unknown category "${args.category}", pick one of: ${keys.join(", ")}`);

const name = (args.name || path.basename(args.file)).replace(/\s+/g, "_");
if (!/^[\w.-]+$/.test(name)) fail(`object name "${name}" may only use letters, digits, _ . -`);
const ext = path.extname(name).toLowerCase();
if (!types[ext]) fail(`unsupported image type "${ext}" (use ${Object.keys(types).join(", ")})`);
if (cat.photos.some((p) => p.file === name)) fail(`${cat.key} already has ${name}`);

if (args.upload) {
  if (!args.file || !fs.existsSync(args.file)) fail(`file not found: ${args.file}`);
  const bucket = process.env.BUCKET_NAME;
  if (!bucket) fail("set BUCKET_NAME (or pass --no-upload)");
  const dest = `s3://${bucket}/${cat.folder}/${name}`;
  console.log(`uploading ${args.file} -> ${dest}`);
  const r = spawnSync(
    "aws",
    ["s3", "cp", args.file, dest, "--content-type", types[ext], "--cache-control", "public,max-age=31536000,immutable"],
    { stdio: "inherit" },
  );
  if (r.error) fail(`could not run aws CLI: ${r.error.message}`);
  if (r.status !== 0) fail("upload failed, photos.json not changed");
}

cat.photos.push({ file: name, title: args.title, caption: args.caption || args.title, text: args.text || "" });
fs.writeFileSync(dataFile, JSON.stringify(data, null, 2) + "\n");
console.log(`added ${cat.title} / ${name} to content/photos.json (${cat.photos.length} in ${cat.key}). Commit and push to publish.`);
