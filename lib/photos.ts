/**
 * Real architecture photos used on the landing page, the studio dashboard and
 * as demo-mode samples. Every photo is free for commercial use under the
 * Unsplash License (https://unsplash.com/license). Sources and photographers
 * are listed in CREDITS.md.
 *
 * By default the images load from Unsplash's image CDN (which the licence
 * allows). Run `npm run photos` to download them into public/photos and set
 * NEXT_PUBLIC_LOCAL_PHOTOS=1 to serve them from your own domain instead.
 */

export interface Photo {
  /** Our short name, also the file name under public/photos. */
  slug: string;
  /** Unsplash photo file id (the path after images.unsplash.com/). */
  file: string;
  /** Unsplash photo page. */
  page: string;
  photographer: string;
  profile: string;
  alt: string;
}

export const PHOTOS = {
  villaPool: {
    slug: "villa-pool",
    file: "photo-1613977257363-707ba9348227",
    page: "https://unsplash.com/photos/modern-white-villa-with-swimming-pool-Id7u0EkTjBE",
    photographer: "John Fornander",
    profile: "https://unsplash.com/@johnfo",
    alt: "White modern villa with a swimming pool",
  },
  duskHouse: {
    slug: "dusk-house",
    file: "photo-1757524492552-d47a66a2b63e",
    page: "https://unsplash.com/photos/modern-house-with-large-windows-at-dusk-cUoXTLVFQ9M",
    photographer: "Michael Brown",
    profile: "https://unsplash.com/@vettexan",
    alt: "Modern house with large lit windows at dusk",
  },
  glowHouse: {
    slug: "glow-house",
    file: "photo-1748063578185-3d68121b11ff",
    page: "https://unsplash.com/photos/modern-house-exterior-glows-with-lights-4vioYQ9Nn9Y",
    photographer: "Arthur Baudry",
    profile: "https://unsplash.com/@bipow",
    alt: "Modern house exterior glowing with warm lights",
  },
  concrete: {
    slug: "concrete-building",
    file: "photo-1628744448840-55bdb2497bd4",
    page: "https://unsplash.com/photos/white-and-brown-concrete-building-under-blue-sky-during-daytime-5QLCohwVndQ",
    photographer: "Zac Gudakov",
    profile: "https://unsplash.com/@zacgudakov",
    alt: "White and timber concrete building under a blue sky",
  },
  twoStorey: {
    slug: "two-storey-house",
    file: "photo-1721815693498-cc28507c0ba2",
    page: "https://unsplash.com/photos/a-two-story-house-with-a-lot-of-windows-and-balconies-3ddHcjHmiGw",
    photographer: "Naksha Banwao",
    profile: "https://unsplash.com/@nakshabanwao",
    alt: "Two-storey house with large windows and balconies",
  },
  lawnHouse: {
    slug: "lawn-house",
    file: "photo-1783125127199-860da9744dcc",
    page: "https://unsplash.com/photos/a-modern-house-with-a-swimming-pool-and-green-lawn-ylzGfY-xzBY",
    photographer: "Salvo Media LLC",
    profile: "https://unsplash.com/@salvomedia",
    alt: "Modern house with a swimming pool and a green lawn",
  },
  livingMinimal: {
    slug: "living-minimal",
    file: "photo-1771888703723-01d85da1dae1",
    page: "https://unsplash.com/photos/modern-living-room-with-minimalist-furniture-and-decor-e0oJLc5FYsg",
    photographer: "GoodLifeConstruction",
    profile: "https://unsplash.com/@goodlifeconstruction",
    alt: "Modern living room with minimalist furniture",
  },
  livingNeutral: {
    slug: "living-neutral",
    file: "photo-1761330439714-3f33c66e10a9",
    page: "https://unsplash.com/photos/modern-living-room-with-minimalist-decor-and-neutral-tones-xVZYJePklnk",
    photographer: "Caroline Badran",
    profile: "https://unsplash.com/@___atmos",
    alt: "Living room in neutral tones",
  },
  patio: {
    slug: "patio",
    file: "photo-1776186243408-3c0489503faa",
    page: "https://unsplash.com/photos/modern-patio-with-outdoor-seating-and-lush-greenery-frjvtsVykcU",
    photographer: "Caroline Badran",
    profile: "https://unsplash.com/@___atmos",
    alt: "Patio with outdoor seating and planting",
  },
  kitchen: {
    slug: "kitchen",
    file: "photo-1764526624453-db32c24eca55",
    page: "https://unsplash.com/photos/modern-kitchen-with-wooden-cabinets-and-island-XU_ODlSO9ac",
    photographer: "Clay Banks",
    profile: "https://unsplash.com/@claybanks",
    alt: "Kitchen with timber cabinets and an island",
  },
  emptyRoom: {
    slug: "empty-room",
    file: "photo-1679834838160-7f3c1420d29c",
    page: "https://unsplash.com/photos/an-empty-room-with-a-wooden-floor-and-white-walls-AjON8YUkUqU",
    photographer: "Pascal Meier",
    profile: "https://unsplash.com/@zhpix",
    alt: "Empty room with a timber floor and white walls",
  },
  emptyRoom2: {
    slug: "empty-room-2",
    file: "photo-1721901950690-90d2df5385bd",
    page: "https://unsplash.com/photos/an-empty-room-with-white-walls-and-wooden-floors-WrqAto1j19Y",
    photographer: "Alex Tyson",
    profile: "https://unsplash.com/@alextyson195",
    alt: "Empty room with white walls and timber floors",
  },
  drawing: {
    slug: "drawing",
    file: "photo-1542621334-a254cf47733d",
    page: "https://unsplash.com/photos/brown-pencil-on-white-printing-paper-fteR0e2BzKo",
    photographer: "Sven Mieke",
    profile: "https://unsplash.com/@sxoxm",
    alt: "Pencil resting on an architectural drawing",
  },
} satisfies Record<string, Photo>;

export type PhotoKey = keyof typeof PHOTOS;

const LOCAL = process.env.NEXT_PUBLIC_LOCAL_PHOTOS === "1";

/** Image URL at a given width. Unsplash resizes on the fly; local copies are 2400 px wide. */
export function photoSrc(p: Photo, width = 1600): string {
  if (LOCAL) return `/photos/${p.slug}.jpg`;
  return `https://images.unsplash.com/${p.file}?auto=format&fit=crop&w=${width}&q=80`;
}

/** Download URL used by scripts/fetch-photos.mjs. */
export function photoDownloadUrl(p: Photo): string {
  return `https://images.unsplash.com/${p.file}?fm=jpg&fit=crop&w=2400&q=82`;
}

/** Cover photo for each tool, used on tool cards and as a sample to try. */
export const TOOL_PHOTO: Record<string, PhotoKey> = {
  "exterior-render": "villaPool",
  "interior-render": "livingNeutral",
  "floor-plan-render": "drawing",
  "sketch-to-render": "twoStorey",
  "model-to-render": "concrete",
  renovate: "kitchen",
  "virtual-staging": "livingMinimal",
  declutter: "emptyRoom",
  "day-to-dusk": "duskHouse",
  "image-edit": "patio",
  upscale: "glowHouse",
  "image-to-video": "lawnHouse",
  "text-to-image": "concrete",
};

/**
 * Sample photos returned in demo mode, so the studio shows a realistic result.
 * Tools whose output should look like the input (upscale, floor plan, edit)
 * have none and show a tinted copy of your own image instead.
 */
export const DEMO_SAMPLES: Record<string, PhotoKey[]> = {
  "exterior-render": ["villaPool", "lawnHouse", "concrete", "twoStorey"],
  "interior-render": ["livingNeutral", "livingMinimal", "kitchen", "patio"],
  "sketch-to-render": ["twoStorey", "concrete", "villaPool", "lawnHouse"],
  "model-to-render": ["concrete", "villaPool", "twoStorey", "glowHouse"],
  renovate: ["kitchen", "livingNeutral", "livingMinimal", "patio"],
  "virtual-staging": ["livingMinimal", "livingNeutral", "kitchen", "patio"],
  declutter: ["emptyRoom", "emptyRoom2", "emptyRoom", "emptyRoom2"],
  "day-to-dusk": ["duskHouse", "glowHouse", "duskHouse", "glowHouse"],
  "image-to-video": ["lawnHouse"],
  "text-to-image": ["concrete", "villaPool", "glowHouse", "lawnHouse"],
};

/** Starter images a user can load into a tool to try it without uploading. */
export const TRY_SAMPLE: Record<string, PhotoKey> = {
  "exterior-render": "concrete",
  "interior-render": "emptyRoom2",
  "sketch-to-render": "drawing",
  "model-to-render": "concrete",
  renovate: "kitchen",
  "virtual-staging": "emptyRoom",
  declutter: "livingNeutral",
  "day-to-dusk": "villaPool",
  "image-edit": "patio",
  upscale: "glowHouse",
  "image-to-video": "duskHouse",
  "floor-plan-render": "drawing",
};
