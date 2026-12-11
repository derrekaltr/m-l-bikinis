/**
 * The Melly Girls palette. Every colorway maps to a swatch hex and a warm,
 * sun-drenched CSS gradient used for placeholder imagery — no external
 * photography is hotlinked anywhere in the storefront.
 */

export const COLORWAY_HEX: Record<string, string> = {
  Honey: "#C98A3B",
  Cacao: "#5A3A22",
  Shell: "#EEDFC9",
  Terracotta: "#B45A30",
  Sand: "#D9C6A3",
  Olive: "#7C7249",
  Espresso: "#3B2A1B",
};

export const COLORWAY_GRADIENTS: Record<string, string> = {
  Honey:
    "linear-gradient(155deg, #F2D5A2 0%, #DFAC63 38%, #C98A3B 68%, #9C6424 100%)",
  Cacao:
    "linear-gradient(155deg, #B98A5E 0%, #8A5C34 40%, #5A3A22 75%, #3E2715 100%)",
  Shell:
    "linear-gradient(155deg, #FBF4E7 0%, #F2E5CF 45%, #E4CFAE 78%, #D2B88E 100%)",
  Terracotta:
    "linear-gradient(155deg, #E9A378 0%, #CF7A48 42%, #B45A30 72%, #8A4122 100%)",
  Sand: "linear-gradient(155deg, #F0E4CC 0%, #E2D0AD 45%, #D9C6A3 70%, #BFA67B 100%)",
  Olive:
    "linear-gradient(155deg, #B4AA7D 0%, #948A5D 42%, #7C7249 72%, #5C5435 100%)",
  Espresso:
    "linear-gradient(155deg, #8A6A4A 0%, #5F432A 45%, #3B2A1B 78%, #291C11 100%)",
};

const FALLBACK_GRADIENT =
  "linear-gradient(155deg, #F2D5A2 0%, #C98A3B 60%, #8F5B1E 100%)";

export function gradientFor(colorway: string): string {
  return COLORWAY_GRADIENTS[colorway] ?? FALLBACK_GRADIENT;
}

export function swatchHexFor(colorway: string): string {
  return COLORWAY_HEX[colorway] ?? "#C98A3B";
}
