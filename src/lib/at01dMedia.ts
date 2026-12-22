function bodyScene(name: string) {
  const path = `/images/trucks/at01d-${name}`;
  return { src: `${path}.webp`, preview: `${path}-800.webp` };
}

export const AT01D_MEDIA = {
  hero: "/images/trucks/at01d-front-cutout.png",
  chassis: "/images/trucks/at01d-chassis-cutout.png",
  menu: "/images/trucks/at01d-menu.png",
  heroScene: "/images/trucks/at01d-fleet.webp",
  heroMobile: "/images/trucks/at01d-fleet-mobile.webp",
  mixerScene: bodyScene("agitator-plant"),
  hookliftScene: bodyScene("hooklift-depot"),
  waterCartScene: bodyScene("water-cart-site"),
  tipperScene: bodyScene("tipper-quarry"),
};
