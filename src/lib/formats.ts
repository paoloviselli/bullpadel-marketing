import type { OutputFormat } from "@/types/formats";

export const OUTPUT_FORMATS: OutputFormat[] = [
  {
    id: "instagram-post",
    name: "Instagram Post",
    label: "1:1",
    aspectRatio: "1:1",
    width: 1080,
    height: 1080,
    description: "Square format for Instagram feed",
    apiAspectRatio: "1:1",
  },
  {
    id: "instagram-story",
    name: "Instagram Story",
    label: "9:16",
    aspectRatio: "9:16",
    width: 1080,
    height: 1920,
    description: "Vertical format for Stories and Reels",
    apiAspectRatio: "9:16",
  },
  {
    id: "twitter-linkedin",
    name: "Twitter / LinkedIn",
    label: "16:9",
    aspectRatio: "16:9",
    width: 1920,
    height: 1080,
    description: "Landscape format for Twitter/LinkedIn banner",
    apiAspectRatio: "16:9",
  },
];
