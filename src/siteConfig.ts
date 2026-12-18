export const COOKIE_NAME = "app_session_id";
export const ONE_YEAR_MS = 1000 * 60 * 60 * 24 * 365;
export const MELBOURNE_ADDRESS = "SUITE 2, LEVEL 50, 525 COLLINS ST, MELBOURNE VIC 3000";

// Controls AI content and imagery independently of page visibility.
export const SHOW_AI_CONTENT = true;

// Show the humanoid robot page alongside Intelligent Driving in the AI menu.
export const SHOW_AI_PAGES = true;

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
    asset => assetPath === asset || assetPath.startsWith(`${asset}/`)
  );
}

// Retain the source material while hiding the retired product from previews and builds.
const HIDDEN_PRODUCT_ASSETS = [
  "images/massage-robot",
  "robot2.png",
  "specifications/et-m-specification.docx",
  "specifications/et-m-specification.pdf",
];

export function isHiddenPublicAsset(relativePath: string) {
  const assetPath = relativePath.toLowerCase();
  return (
    HIDDEN_PRODUCT_ASSETS.some(
      asset => assetPath === asset || assetPath.startsWith(`${asset}/`)
    ) ||
    (!SHOW_AI_CONTENT && isAiAsset(assetPath))
  );
}
