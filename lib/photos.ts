export type Photo = {
  file: string;
  title: string;
  caption: string;
  text: string;
};

export type Category = {
  key: string;
  title: string;
  // S3 prefix. "astrophotgraphy" is spelled as the bucket has it.
  folder: string;
  // Placeholder tint behind a photo while it loads.
  tint: string;
  photos: Photo[];
};

export const categories: Category[] = [
  {
    key: "astrophotography",
    title: "Astrophotography",
    folder: "src/clicks/astrophotgraphy",
    tint: "#1b2136",
    photos: [
      { file: "Moon2.jpg", caption: "Moon", title: "Moon", text: "Took this with my 250mm lens with an even lower exposure." },
      { file: "Moon.jpg", caption: "Moon, brighter", title: "Moon, brighter", text: "The same moon with a bit more exposure for brightness, to play around with the lens." },
      { file: "Orion.jpg", caption: "Orion", title: "Orion", text: "If I remember well, a stack of 10 images. It was a long time ago." },
      { file: "Polaris.jpg", caption: "Polaris", title: "Polaris", text: "About 1.5 hours with a 16mm lens, 30 seconds per image. I messed up the shooting, causing these wavy lines." },
      { file: "Star_Trails.jpg", caption: "Star Trails", title: "Star Trails", text: "My very first long exposure: stacked 16mm images, 30 seconds each." },
    ],
  },
  {
    key: "lightpainting",
    title: "Light Painting",
    folder: "src/clicks/lightpainting",
    tint: "#271c38",
    photos: [
      { file: "DSC00766.jpg", caption: "Torch light 1", title: "Playing with torch light 1", text: "I turned the torch on by mistake during a sky shot, saw it got printed, and started playing with it." },
      { file: "DSC00767.jpg", caption: "Torch light 2", title: "Playing with torch light 2", text: "Testing how far I can take this XD." },
      { file: "DSC00768.jpg", caption: "Wavy floor light", title: "Wavy floor painting with light", text: "I call it wavy light on the floor." },
      { file: "DSC00772.jpg", caption: "Ghost steps", title: "Ghost steps", text: "Woooo, am I the only one seeing ghost steps?" },
      { file: "DSC00806.jpg", caption: "Halo, sitting", title: "Halo light painting, sitting", text: "The god has descended upon earth." },
      { file: "DSC01074.jpg", caption: "Halo, standing", title: "Halo light painting, standing", text: "Person standing with a halo of light behind." },
      { file: "DSC01099.jpg", caption: "Halo, another person", title: "Halo light painting, another person", text: "Person standing with a halo of light behind." },
    ],
  },
  { key: "landscape", title: "Landscape", folder: "src/clicks/landscape", tint: "#1b2136", photos: [] },
  { key: "miscellaneous", title: "Miscellaneous", folder: "src/clicks/miscellaneous", tint: "#1b2136", photos: [] },
];
