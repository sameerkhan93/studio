// Tool catalogue and prompt builders. Shared by the browser and the server.

export type ToolGroup = "Render" | "Real estate" | "Refine" | "Create";
export type ModelKey = "edit" | "editPro" | "textToImage" | "upscale" | "video";
export type Quality = "draft" | "final";
export type Resolution = "1K" | "2K" | "4K";

export interface ToolOption {
  id: string;
  label: string;
  choices: string[];
}

export interface ToolInclude {
  id: string;
  label: string;
  hint: string;
  /** Sentence added to the prompt when ticked. */
  prompt: string;
  default?: boolean;
}

export interface ToolDef {
  id: string;
  /** Short lines shown on the empty canvas: what the tool does. */
  highlights?: string[];
  /** Tick boxes that add details to the result. */
  includes?: ToolInclude[];
  name: string;
  group: ToolGroup;
  blurb: string;
  /** Whether a source image is needed, and how the upload box is labelled. */
  input: { required: boolean; label: string; hint: string } | null;
  /** Lets the user paint the area to change. */
  mask?: "optional" | "required";
  /** Lets the user add a second image whose look should be matched. */
  reference?: boolean;
  styles?: string[];
  options?: ToolOption[];
  /** Whether the user's own text is needed. */
  notesRequired?: boolean;
  notesPlaceholder: string;
  output: "image" | "video";
  /** Which model family runs it. "edit" tools switch to editPro for final quality. */
  model: ModelKey;
}

const EXTERIOR_STYLES = [
  "Modern minimalist",
  "Contemporary",
  "Scandinavian",
  "Mediterranean",
  "Tropical modern",
  "Brutalist concrete",
  "Traditional",
  "Parametric",
];

const INTERIOR_STYLES = [
  "Japandi",
  "Modern luxury",
  "Scandinavian",
  "Industrial loft",
  "Mid-century modern",
  "Warm minimal",
  "Contemporary Arabic",
  "Boho",
];

const TIME_OF_DAY: ToolOption = {
  id: "time",
  label: "Light",
  choices: ["Morning", "Midday", "Golden hour", "Dusk", "Night"],
};

const WEATHER: ToolOption = {
  id: "weather",
  label: "Weather",
  choices: ["Clear sky", "Soft overcast", "After rain", "Snow"],
};

const INTERIOR_LIGHT: ToolOption = {
  id: "light",
  label: "Light",
  choices: ["Natural daylight", "Warm evening", "Bright studio"],
};

export const TOOLS: ToolDef[] = [
  {
    id: "exterior-render",
    name: "Exterior render",
    group: "Render",
    blurb: "Turn a photo, massing model or screenshot into a photoreal exterior.",
    input: { required: true, label: "Building image", hint: "Photo, clay model, massing or elevation" },
    reference: true,
    styles: EXTERIOR_STYLES,
    options: [TIME_OF_DAY, WEATHER],
    notesPlaceholder: "Optional: materials, landscaping, context (e.g. timber cladding, olive trees, city street)",
    output: "image",
    model: "edit",
  },
  {
    id: "interior-render",
    name: "Interior render",
    group: "Render",
    blurb: "Turn a room photo, sketch or model view into a finished interior.",
    input: { required: true, label: "Room image", hint: "Photo, sketch or 3D view of the room" },
    reference: true,
    styles: INTERIOR_STYLES,
    options: [INTERIOR_LIGHT],
    notesPlaceholder: "Optional: palette, furniture, finishes (e.g. travertine floor, walnut joinery)",
    output: "image",
    model: "edit",
  },
  {
    id: "floor-plan-render",
    name: "Floor plan render",
    group: "Render",
    blurb: "Turn a 2D floor plan into a furnished, coloured presentation plan.",
    input: { required: true, label: "Floor plan", hint: "Clean 2D plan, PNG or JPG" },
    styles: INTERIOR_STYLES,
    options: [{ id: "view", label: "View", choices: ["Top-down colour plan", "3D cutaway (isometric)"] }],
    notesPlaceholder: "Optional: room uses or finishes to show",
    output: "image",
    model: "edit",
  },
  {
    id: "sketch-to-render",
    name: "Sketch to render",
    group: "Render",
    blurb: "Turn a hand sketch or line drawing into a photoreal image.",
    input: { required: true, label: "Sketch", hint: "Hand sketch, line drawing or trace" },
    reference: true,
    styles: EXTERIOR_STYLES,
    options: [
      { id: "subject", label: "Subject", choices: ["Exterior", "Interior", "Landscape"] },
      { id: "freedom", label: "Freedom", choices: ["Faithful to lines", "Balanced", "Creative"] },
      TIME_OF_DAY,
    ],
    notesPlaceholder: "Optional: what the sketch shows and the materials you want",
    output: "image",
    model: "edit",
  },
  {
    id: "model-to-render",
    name: "3D model to render",
    group: "Render",
    blurb: "Render a SketchUp, Revit, Rhino or Archicad viewport screenshot.",
    input: { required: true, label: "Viewport screenshot", hint: "Screenshot or export from your 3D software" },
    reference: true,
    styles: EXTERIOR_STYLES,
    options: [{ id: "subject", label: "Subject", choices: ["Exterior", "Interior"] }, TIME_OF_DAY],
    notesPlaceholder: "Optional: materials per surface (e.g. white render walls, bronze window frames)",
    output: "image",
    model: "edit",
  },
  {
    id: "renovate",
    name: "Renovate before/after",
    group: "Real estate",
    blurb: "Restyle a real room or facade while keeping its walls and structure.",
    input: { required: true, label: "Photo of the space", hint: "Room or facade as it is today" },
    mask: "optional",
    reference: true,
    styles: [...INTERIOR_STYLES, "Facade refresh"],
    notesPlaceholder: "Optional: what to change (e.g. new kitchen cabinets, light oak floor)",
    output: "image",
    model: "edit",
  },
  {
    id: "virtual-staging",
    name: "Virtual staging",
    group: "Real estate",
    blurb: "Furnish an empty room for a listing, at realistic scale.",
    input: { required: true, label: "Empty room photo", hint: "Listing photo of an empty room" },
    reference: true,
    styles: INTERIOR_STYLES,
    options: [
      {
        id: "room",
        label: "Room",
        choices: ["Living room", "Bedroom", "Dining room", "Kitchen", "Home office", "Kids room", "Majlis"],
      },
    ],
    notesPlaceholder: "Optional: buyer profile or must-have pieces",
    output: "image",
    model: "edit",
  },
  {
    id: "declutter",
    name: "Remove furniture",
    group: "Real estate",
    blurb: "Empty a furnished or cluttered room before restaging.",
    input: { required: true, label: "Room photo", hint: "Furnished or cluttered room" },
    mask: "optional",
    notesPlaceholder: "Optional: anything to keep (e.g. keep the ceiling lights)",
    output: "image",
    model: "edit",
  },
  {
    id: "day-to-dusk",
    name: "Day to dusk",
    group: "Real estate",
    blurb: "Turn a daytime exterior into a twilight listing shot.",
    input: { required: true, label: "Exterior photo", hint: "Daytime photo of the property" },
    options: [{ id: "mood", label: "Mood", choices: ["Blue hour", "Sunset glow", "Night lights"] }],
    notesPlaceholder: "Optional: e.g. pool lights on, warm windows",
    output: "image",
    model: "edit",
  },
  {
    id: "image-edit",
    name: "Edit part of an image",
    group: "Refine",
    blurb: "Paint over an area and describe the change.",
    input: { required: true, label: "Image to edit", hint: "Any render or photo" },
    mask: "required",
    notesRequired: true,
    notesPlaceholder: "Describe the change (e.g. replace the sofa with a green velvet one)",
    output: "image",
    model: "edit",
  },
  {
    id: "upscale",
    name: "Upscale",
    group: "Refine",
    blurb: "Sharpen and enlarge a render for print.",
    input: { required: true, label: "Image to upscale", hint: "Render or photo" },
    options: [{ id: "factor", label: "Enlarge", choices: ["2x", "4x"] }],
    notesPlaceholder: "Optional: what the image shows, to guide detail",
    output: "image",
    model: "upscale",
  },
  {
    id: "image-to-video",
    name: "Render to video",
    group: "Create",
    blurb: "Turn a still render into a short camera move.",
    input: { required: true, label: "Render", hint: "Finished render or photo" },
    options: [
      { id: "camera", label: "Camera", choices: ["Slow push-in", "Orbit left", "Drone rise", "Pan right"] },
      { id: "duration", label: "Length", choices: ["5 seconds", "10 seconds"] },
    ],
    notesPlaceholder: "Optional: motion details (e.g. curtains moving, people walking past)",
    output: "video",
    model: "video",
  },
  {
    id: "text-to-image",
    name: "Concept from text",
    group: "Create",
    blurb: "Generate concept images and mood boards from a description.",
    input: null,
    styles: [...EXTERIOR_STYLES, ...INTERIOR_STYLES.filter((s) => !EXTERIOR_STYLES.includes(s))],
    options: [{ id: "aspect", label: "Shape", choices: ["16:9", "4:3", "1:1", "3:4", "9:16"] }],
    notesRequired: true,
    notesPlaceholder: "Describe the concept (e.g. a cliffside villa in Bodrum with stone terraces)",
    output: "image",
    model: "textToImage",
  },
];

const EXTERIOR_INCLUDES: ToolInclude[] = [
  { id: "landscaping", label: "Add landscaping", hint: "Lawn, planting and trees around the building", prompt: "Add lawn, planting and trees around the building without covering it.", default: true },
  { id: "people", label: "Add people", hint: "A few people for scale", prompt: "Add a few naturally posed people for scale." },
  { id: "cars", label: "Add cars", hint: "A parked car where a driveway or street allows", prompt: "Add a parked car where a driveway or street allows." },
  { id: "lights", label: "Lights on inside", hint: "Warm light in the windows", prompt: "Turn on warm interior lights visible through the windows." },
  { id: "cinematic", label: "Cinematic look", hint: "Deeper shadows and richer contrast", prompt: "Use a cinematic grade with deeper shadows and richer contrast." },
];

const INTERIOR_INCLUDES: ToolInclude[] = [
  { id: "plants", label: "Add plants", hint: "Indoor plants and greenery", prompt: "Add a few indoor plants.", default: true },
  { id: "art", label: "Add art and decor", hint: "Wall art, books and objects", prompt: "Add tasteful wall art, books and decorative objects." },
  { id: "people", label: "Add people", hint: "A person for scale and life", prompt: "Add one naturally posed person for scale." },
  { id: "cinematic", label: "Editorial look", hint: "Magazine-style light and contrast", prompt: "Light it like an interiors magazine shoot with soft contrast." },
];

const EXTRAS: Record<string, Pick<ToolDef, "highlights" | "includes">> = {
  "exterior-render": {
    highlights: ["Your building stays: massing, roof, openings and camera are kept", "Works from photos, clay models, elevations and screenshots", "Bare models get real materials, ground and sky", "Any light, from morning to night"],
    includes: EXTERIOR_INCLUDES,
  },
  "interior-render": {
    highlights: ["Walls, windows and camera stay where they are", "Works from photos, sketches and model views", "Furniture and finishes at real scale"],
    includes: INTERIOR_INCLUDES,
  },
  "floor-plan-render": {
    highlights: ["Every wall, door and window stays where the plan shows it", "Rooms furnished for their likely use", "Top-down colour plan or 3D cutaway"],
    includes: [{ id: "labels", label: "Keep room labels", hint: "Leave the plan's room names visible", prompt: "Keep the plan's original room name labels legible." }],
  },
  "sketch-to-render": {
    highlights: ["Follows your lines as closely as you choose", "Exterior, interior or landscape", "Add a reference photo to set materials"],
    includes: EXTERIOR_INCLUDES.slice(0, 3),
  },
  "model-to-render": {
    highlights: ["Upload a SketchUp, Revit, Rhino or Archicad screenshot", "Interface, grid and edge lines are removed", "Flat colours become real materials"],
    includes: EXTERIOR_INCLUDES,
  },
  renovate: {
    highlights: ["Keeps walls, windows and camera", "Paint an area to change only that part", "Great for before/after pitches"],
    includes: INTERIOR_INCLUDES.slice(0, 2),
  },
  "virtual-staging": {
    highlights: ["Furniture at realistic scale, with matching shadows", "Walls, floor and view stay untouched", "Pick the room type and style"],
    includes: [
      { id: "rug", label: "Add rugs", hint: "Area rugs under furniture", prompt: "Add area rugs under the main furniture.", default: true },
      { id: "art", label: "Add art", hint: "Framed art on the walls", prompt: "Hang one or two framed artworks." },
      { id: "plants", label: "Add plants", hint: "Indoor plants", prompt: "Add a couple of indoor plants." },
    ],
  },
  declutter: { highlights: ["Removes furniture and clutter", "Rebuilds the floor and walls behind", "Paint an area to remove only that"] },
  "day-to-dusk": {
    highlights: ["Twilight sky and warm lights", "The building and garden stay the same", "The listing shot that gets clicks"],
    includes: [{ id: "pool", label: "Pool lights on", hint: "If there is a pool", prompt: "If there is a pool, turn on its underwater lights." }],
  },
  "image-edit": { highlights: ["Paint over the part to change", "Describe the change in plain words", "Everything else stays as it is"] },
  upscale: { highlights: ["2x or 4x larger", "Sharper edges and textures", "Ready for print boards"] },
  "image-to-video": { highlights: ["Smooth camera moves", "The building stays rigid", "5 or 10 second clips"] },
  "text-to-image": { highlights: ["Describe a concept in plain words", "Up to 4 variations at once", "Pick a shape for boards or social posts"] },
};

for (const t of TOOLS) Object.assign(t, EXTRAS[t.id] ?? {});

export const GROUPS: ToolGroup[] = ["Render", "Real estate", "Refine", "Create"];

/** Whether a tool can return several variations in one run. */
export function supportsVariations(tool: ToolDef): boolean {
  return tool.model === "edit" || tool.model === "textToImage";
}

/** The includes ticked by default. */
export function defaultIncludes(tool: ToolDef): string[] {
  return (tool.includes ?? []).filter((i) => i.default).map((i) => i.id);
}

export function getTool(id: string): ToolDef | undefined {
  return TOOLS.find((t) => t.id === id);
}

export interface PromptInput {
  style?: string;
  options?: Record<string, string>;
  notes?: string;
  /** Ids of ticked includes. */
  includes?: string[];
}

export interface ImageSlots {
  /** 1-based position of the image with the area painted red, if sent. */
  markedIndex?: number;
  /** 1-based position of the style reference image, if sent. */
  referenceIndex?: number;
}

/** Returns the chosen value for an option, falling back to its first choice. */
export function optionValue(tool: ToolDef, input: PromptInput, id: string): string {
  const opt = tool.options?.find((o) => o.id === id);
  if (!opt) return "";
  const v = input.options?.[id];
  return v && opt.choices.includes(v) ? v : opt.choices[0];
}

function clean(text: string | undefined): string {
  return (text ?? "").replace(/\s+/g, " ").trim().slice(0, 1200);
}

const KEEP_GEOMETRY =
  "Keep the exact geometry, proportions, openings, structure and camera angle of the first image. Do not add or remove storeys, windows or walls.";

const PHOTO_QUALITY =
  "Photorealistic architectural photography, accurate scale, realistic materials and soft natural shadows, sharp detail, no text, no watermark.";

/** Builds the model prompt for a tool. Pure function, unit-tested. */
export function buildPrompt(tool: ToolDef, input: PromptInput, slots: ImageSlots = {}): string {
  const style = input.style && tool.styles?.includes(input.style) ? input.style : tool.styles?.[0];
  const notes = clean(input.notes);
  const o = (id: string) => optionValue(tool, input, id);
  const parts: string[] = [];

  switch (tool.id) {
    case "exterior-render":
      parts.push(
        "Turn the first image into a finished photorealistic exterior architectural render.",
        KEEP_GEOMETRY,
        `Architectural style and materials: ${style}.`,
        `Light: ${o("time")}. Weather: ${o("weather")}.`,
        "Add believable landscaping, ground surfaces, sky and surrounding context.",
      );
      break;
    case "interior-render":
      parts.push(
        "Turn the first image into a finished photorealistic interior design render.",
        KEEP_GEOMETRY,
        `Interior style: ${style}. Light: ${o("light")}.`,
        "Furnish and finish the room with coherent, realistic furniture, textiles and decor at correct scale.",
      );
      break;
    case "floor-plan-render":
      parts.push(
        o("view").startsWith("3D")
          ? "Turn this 2D floor plan into a 3D isometric cutaway render of the same layout, walls cut at about 1.2 m."
          : "Turn this 2D floor plan into a top-down coloured presentation plan.",
        "Keep every wall, door, window and room exactly where the plan shows them. Do not change the layout.",
        `Furnish each room for its likely use in a ${style} interior style, with realistic floor finishes and soft shadows.`,
        "Clean, presentation-quality image, no dimension text.",
      );
      break;
    case "sketch-to-render": {
      const freedom = o("freedom");
      const keep =
        freedom === "Creative"
          ? "Use the sketch as a loose guide for composition and massing."
          : freedom === "Balanced"
            ? "Follow the sketch's composition, massing and main lines."
            : "Follow the sketch's lines, proportions and perspective exactly.";
      parts.push(
        `Turn the first image, a hand sketch of a ${o("subject").toLowerCase()} design, into a photorealistic render.`,
        keep,
        `Style and materials: ${style}. Light: ${o("time")}.`,
      );
      break;
    }
    case "model-to-render":
      parts.push(
        `The first image is a 3D modelling viewport screenshot of an ${o("subject").toLowerCase()}. Render it as a finished photorealistic image.`,
        KEEP_GEOMETRY,
        "Replace flat viewport colours with real materials, and remove any interface, axes, grid or edge lines.",
        `Style: ${style}. Light: ${o("time")}.`,
      );
      break;
    case "renovate":
      parts.push(
        "Renovate the space in the first image.",
        "Keep the walls, ceiling height, windows, doors, structure and camera position exactly as they are.",
        style === "Facade refresh"
          ? "Refresh the facade with new cladding, colours, window frames and lighting."
          : `Redesign finishes, furniture and fixtures in a ${style} style.`,
      );
      break;
    case "virtual-staging":
      parts.push(
        `Virtually stage the empty room in the first image as a ${o("room").toLowerCase()} in a ${style} style.`,
        "Add furniture, rugs, lighting and decor at realistic real-world scale, resting correctly on the floor with matching shadows.",
        "Do not change the walls, floor, ceiling, windows, doors, fixtures, view outside or camera position.",
        "Result must look like an unedited real estate listing photo.",
      );
      break;
    case "declutter":
      parts.push(
        "Remove all furniture, decor, personal items and clutter from the room in the first image, leaving it empty and clean.",
        "Rebuild the floor, walls and skirting behind removed items so they look untouched.",
        "Keep the architecture, windows, built-in fixtures, light and camera exactly as they are.",
      );
      break;
    case "day-to-dusk": {
      const mood = o("mood");
      parts.push(
        `Convert the daytime exterior photo in the first image into a ${mood.toLowerCase()} twilight real estate photo.`,
        "Replace the sky with a natural twilight sky, turn on warm interior and exterior lights, and add gentle reflections.",
        "Keep the building, landscaping and camera exactly as they are.",
      );
      break;
    }
    case "image-edit":
      parts.push("Edit the first image as described below. Leave everything else in the image unchanged.");
      break;
    case "upscale":
      parts.push(
        notes ? `${notes}. ` : "",
        "masterpiece, best quality, highres, sharp architectural detail, crisp edges, realistic textures",
      );
      return parts.join("").trim();
    case "image-to-video":
      parts.push(
        `${o("camera")} camera move through this architectural scene, smooth and steady, cinematic.`,
        "Keep the architecture rigid and unchanged; only the camera and natural elements move.",
      );
      break;
    case "text-to-image":
      parts.push(`${notes}.`, `Style: ${style}.`, PHOTO_QUALITY);
      return parts.join(" ");
    default:
      parts.push(notes);
  }

  if (slots.markedIndex) {
    parts.push(
      `Image ${slots.markedIndex} is the same picture with the area to change painted in red. Change only that area and blend it seamlessly; do not paint anything red.`,
    );
  }
  if (slots.referenceIndex) {
    parts.push(
      `Match the materials, colour palette and mood of image ${slots.referenceIndex}, without copying its layout.`,
    );
  }
  for (const inc of tool.includes ?? []) {
    if (input.includes?.includes(inc.id)) parts.push(inc.prompt);
  }
  if (notes && tool.id !== "text-to-image") {
    parts.push(tool.id === "image-edit" ? `Change: ${notes}.` : `Extra direction: ${notes}.`);
  }
  if (tool.output === "image") parts.push(PHOTO_QUALITY);
  return parts.filter(Boolean).join(" ");
}

/** Which model a tool uses at a given quality. */
export function modelFor(tool: ToolDef, quality: Quality): ModelKey {
  if (tool.model === "edit" && quality === "final") return "editPro";
  return tool.model;
}

/** Rough list-price estimate in USD for one run (fal.ai list prices, Dec 2026). */
export function estimateCostUsd(
  tool: ToolDef,
  quality: Quality,
  resolution: Resolution,
  options: Record<string, string> = {},
  count = 1,
): number {
  return unitCost(tool, quality, resolution, options) * (supportsVariations(tool) ? count : 1);
}

function unitCost(tool: ToolDef, quality: Quality, resolution: Resolution, options: Record<string, string>): number {
  const model = modelFor(tool, quality);
  const resMult = resolution === "4K" ? 2 : resolution === "2K" ? 1.5 : 1;
  switch (model) {
    case "edit":
    case "textToImage":
      return 0.08 * resMult;
    case "editPro":
      return resolution === "4K" ? 0.3 : 0.15;
    case "upscale":
      // $0.03 per output megapixel; assume a ~2 MP input.
      return options.factor === "4x" ? 0.96 : 0.24;
    case "video":
      return options.duration === "10 seconds" ? 0.7 : 0.35;
  }
}
