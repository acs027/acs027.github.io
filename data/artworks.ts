import { Image } from "react-native";

export type Artwork = { uri: string; width: number; height: number };

// Every image in assets/art is shown, newest (highest file name) first.
// To add a painting, drop a web-sized .jpg or .png into that folder.
const context = require.context("../assets/art", false, /\.(jpe?g|png)$/);

export const ARTWORKS: Artwork[] = context
  .keys()
  .sort((a: string, b: string) => b.localeCompare(a, "en", { numeric: true }))
  .map((key: string) => {
    const asset = context(key);
    // Web assets are already { uri, width, height }; native ones are ids.
    return typeof asset === "number" ? Image.resolveAssetSource(asset) : asset;
  });

// Space between paintings and around the grid, in pixels.
export const ART_GAP = 8;

// Columns by minimum window width. The loading skeleton in app/+html.tsx turns
// these into CSS media queries, so keep them in ascending order.
export const ART_COLUMN_BREAKPOINTS = [
  { minWidth: 0, columns: 2 },
  { minWidth: 600, columns: 3 },
  { minWidth: 1000, columns: 4 },
  { minWidth: 1600, columns: 5 },
];

export function artColumnCount(windowWidth: number): number {
  let columns = ART_COLUMN_BREAKPOINTS[0].columns;
  for (const breakpoint of ART_COLUMN_BREAKPOINTS) {
    if (windowWidth >= breakpoint.minWidth) columns = breakpoint.columns;
  }
  return columns;
}

// Puts each painting in the currently shortest column; returns painting indexes.
export function artColumns(count: number): number[][] {
  const columns: number[][] = Array.from({ length: count }, () => []);
  const heights: number[] = new Array(count).fill(0);
  ARTWORKS.forEach((art, index) => {
    const shortest = heights.indexOf(Math.min(...heights));
    columns[shortest].push(index);
    heights[shortest] += art.height / art.width;
  });
  return columns;
}
