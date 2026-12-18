import { AT01D_MEDIA } from "./at01dMedia";
import { AT01E_MEDIA } from "./at01eMedia";

export const truckModels = [
  {
    name: "AT01D",
    shortName: {
      en: "Diesel Mixer",
      zh: "柴油搅拌车",
      es: "Hormigonera Diésel",
      ar: "خلاطة ديزل",
      fr: "Malaxeur Diesel",
      pt: "Betoneira a Diesel",
      vi: "Xe trộn diesel",
    },
    image: AT01D_MEDIA.menu,
    learnLink: "/products/diesel-truck",
    buyLink: "/store",
    imageScale: 0.95,
  },
  {
    name: "DPM1",
    shortName: {
      en: "Diesel Prime Mover",
      zh: "柴油牵引车",
      es: "Tractocamión Diésel",
      ar: "جرار ديزل",
      fr: "Tracteur Routier Diesel",
      pt: "Cavalo Mecânico a Diesel",
      vi: "Đầu kéo diesel",
    },
    image: "/diesel2.png",
    learnLink: "/products/diesel-truck-2",
    buyLink: "/store",
    imageScale: 0.95,
  },
  {
    name: "EPM1",
    shortName: {
      en: "Electric Prime Mover",
      zh: "电动牵引车",
      es: "Tractocamión Eléctrico",
      ar: "جرار كهربائي",
      fr: "Tracteur Routier Électrique",
      pt: "Cavalo Mecânico Elétrico",
      vi: "Đầu kéo điện",
    },
    image: "/electric1.png",
    learnLink: "/products/electric-truck",
    buyLink: "/store",
    imageScale: 0.95,
  },
  {
    name: "AT01E",
    shortName: {
      en: "Electric Light Truck",
      zh: "电动轻卡",
      es: "Camión Ligero Eléctrico",
      ar: "شاحنة خفيفة كهربائية",
      fr: "Camion Léger Électrique",
      pt: "Caminhão Leve Elétrico",
      vi: "Xe tải nhẹ điện",
    },
    image: AT01E_MEDIA.studio,
    learnLink: "/products/electric-truck-2",
    buyLink: "/store",
    imageScale: 1,
  },
];
