// Brand values for the canvas and the heatmap legend.
import { scaleLinear } from "d3";
import tokens from "../brand-identity/design-tokens.json";

const heatStops = [0, 1, 2, 3, 4, 5].map((step) => tokens.color.chart[`heatmap-${step}`].$value);
const heatPositions = heatStops.map((_, index) => index / (heatStops.length - 1));

// Departments are drawn at intensity (sales / highest sales) ^ HEAT_EXPONENT.
export const HEAT_EXPONENT = 0.3;

// Takes heat intensity from 0 to 1.
export const heatColor = scaleLinear().domain(heatPositions).range(heatStops).clamp(true);

// The legend is labelled in dollars, so place each colour at the sales share that produces it.
export const legendGradient = `linear-gradient(to right, ${heatStops
  .map((colour, index) => `${colour} ${(heatPositions[index] ** (1 / HEAT_EXPONENT) * 100).toFixed(1)}%`)
  .join(", ")})`;

export const canvasFont = tokens.typography["font-family"].heading.$value;

const { brand, ink, "surface-light": surfaces } = tokens.color;

function hexToRgba(hex, alpha) {
  const value = parseInt(hex.slice(1), 16);
  return `rgba(${(value >> 16) & 255}, ${(value >> 8) & 255}, ${value & 255}, ${alpha})`;
}

export const canvasColors = {
  teal: brand.teal.$value,
  ink: ink.ink.$value,
  surface: surfaces["surface-1"].$value,
  // Translucent ink and white: the kit has no token with alpha.
  boundary: hexToRgba(ink.ink.$value, 0.65),
  halo: "rgba(255, 255, 255, 0.9)",
};
