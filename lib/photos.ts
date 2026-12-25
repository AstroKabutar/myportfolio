import data from "@/content/photos.json";

// The My Clicks gallery. Edit content/photos.json, or add a photo with
//   BUCKET_NAME=<bucket> node scripts/add-photo.mjs --category lightpainting \
//     --file ./pic.jpg --title "Ghost steps" --caption "Ghost steps" --text "..."
// which uploads it to S3 and adds the entry here.

export type Photo = {
  file: string; // object name inside the category's S3 folder
  title: string; // dialog heading
  caption: string; // short label under the thumbnail
  text: string; // description in the dialog
};

export type Category = {
  key: string;
  title: string;
  folder: string; // S3 prefix, served through CloudFront
  tint: string; // placeholder colour behind a photo while it loads
  photos: Photo[];
};

export const categories: Category[] = data.categories;
