const GRID_DIVISION = 1;

export function usePlayerGrid() {
  const gridToVector3 = (g: [number, number]): [number, number, number] => [
    g[0] / GRID_DIVISION, 0, g[1] / GRID_DIVISION
  ];
  const worldToGrid = (x: number, z: number): [number, number] => [
    Math.round(x * GRID_DIVISION), Math.round(z * GRID_DIVISION)
  ];
  return { gridToVector3, worldToGrid };
}
