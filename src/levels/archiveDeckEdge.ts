import type { StaticGeometryData } from './LevelSchema';

// Horizontal steel courses share their right edge with the Arcade bodies.
export function archiveDeckBands(deck: StaticGeometryData) {
  const profile = [
    { top: 0, inset: 0 },
    { top: 20, inset: 12 },
    { top: 40, inset: 30 },
    { top: 63, inset: 64 },
  ];
  return profile.map(({ top, inset }, index) => ({
    x: deck.x,
    y: deck.y + top,
    width: deck.width - inset,
    height: (profile[index + 1]?.top ?? deck.height) - top,
  }));
}
