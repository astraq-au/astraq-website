export const COOKIE_NAME = "app_session_id";
export const ONE_YEAR_MS = 1000 * 60 * 60 * 24 * 365;

// Controls the remaining AI content independently of the two product pages.
export const SHOW_AI_CONTENT = true;

// Temporarily hide the two AI product pages and their navigation entries.
// Keep AI imagery, videos and other content controlled separately above.
export const SHOW_AI_PAGES = false;

const AI_ASSETS = [
  "about-bg.png",
  "hero-video.mp4",
  "humanoid-robot.png",
  "humanoid-robot2.png",
  "images/human-robot",
  "images/massage-robot",
  "robot1.png",
  "robot2.png",
  "specifications/et-m-specification.docx",
  "specifications/et-m-specification.pdf",
];

export function isAiAsset(relativePath: string) {
  const assetPath = relativePath.toLowerCase();
  return AI_ASSETS.some(
    (asset) => assetPath === asset || assetPath.startsWith(`${asset}/`)
  );
}
