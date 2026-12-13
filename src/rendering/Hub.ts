import type Phaser from 'phaser';
import type { LevelData } from '../levels/LevelSchema';

// These are background reservations only. The vault lock has a separate solid body.
export function drawHub(scene: Phaser.Scene, level: LevelData): void {
  const g = scene.add.graphics().setDepth(1);
  const label = (
    x: number,
    y: number,
    message: string,
    color: string,
    size = 16,
  ) => {
    scene.add
      .text(x, y, message, {
        fontFamily: 'ui-monospace, monospace',
        fontSize: size + 'px',
        fontStyle: 'bold',
        color,
        stroke: '#0b1020',
        strokeThickness: 4,
      })
      .setOrigin(0.5)
      .setDepth(2);
  };
  const part = (id: string) =>
    level.staticGeometry.find((piece) => piece.id === id)!;
  const bay = (
    x: number,
    floor: number,
    width: number,
    height: number,
    red = false,
  ) => {
    const color = red ? 0xff848c : 0x65e7a3;
    const y = floor - height - 6;
    g.fillStyle(color, red ? 0.19 : 0.12).fillRect(x, y, width, height);
    g.lineStyle(2, color, 0.72).strokeRect(x, y, width, height);
    for (const side of [x, x + width - 4]) {
      for (const end of [y, y + height - 12])
        g.fillStyle(color).fillRect(side, end, 4, 12);
    }
    if (red) label(x + width / 2, y + height / 2, 'GARDENER', '#ffb5ba', 18);
  };
  bay(68, part('west-shop').y, 576, 78);
  bay(1312, part('east-shop').y, 640, 150);
  bay(782, part('floor').y, 850, 260, true);
  const door = (cx: number, floor: number, name: string, w = 96, h = 90) => {
    const x = cx - w / 2,
      y = floor - h;
    const locked = name === '3-0';
    const color = locked ? 0x69caff : name === 'ARRIVAL' ? 0xb9c9df : 0xffd079;
    g.fillStyle(0x050915).fillRect(x, y, w, h);
    g.lineStyle(3, color).strokeRect(x, y, w, h);
    g.lineStyle(2, color, 0.4).strokeRect(x + 7, y + 7, w - 14, h - 8);
    g.fillStyle(color, 0.35).fillRect(cx - 1, y + 8, 2, h - 8);
    g.fillStyle(color)
      .fillRect(cx - 8, y + h * 0.56, 4, 7)
      .fillRect(cx + 4, y + h * 0.56, 4, 7);
    g.fillRect(x - 4, floor - 4, w + 8, 4);
    label(
      cx,
      y - 14,
      name,
      locked ? '#93d7ff' : name === 'ARRIVAL' ? '#cedbed' : '#ffdb92',
      name === 'ARRIVAL' ? 14 : 20,
    );
  };
  door(192, part('arrival').y, 'ARRIVAL', 190, 126);
  door(1816, part('pilot-ledge').y, '1-0', 138, 144);
  door(1836, part('floor').y, '2-0', 160, 162);
  const vault = level.exit;
  door(
    vault.x + vault.width / 2,
    vault.y + vault.height,
    '3-0',
    vault.width,
    vault.height,
  );
  const lock = part('lock');
  const cx = lock.x + lock.width / 2,
    cy = lock.y + lock.height / 2;
  g.fillStyle(0x1667ab).fillRect(lock.x, lock.y, lock.width, lock.height);
  g.fillStyle(0x78d7ff).fillRect(cx - 2, lock.y, 4, lock.height);
  g.fillStyle(0x0b2440).fillRoundedRect(cx - 17, cy - 18, 34, 36, 6);
  g.lineStyle(2, 0x7ee0ff).strokeRoundedRect(cx - 17, cy - 18, 34, 36, 6);
  g.lineStyle(3, 0x7ee0ff).strokeCircle(cx, cy - 4, 6);
  g.fillStyle(0x7ee0ff).fillRoundedRect(cx - 9, cy - 3, 18, 13, 2);
  g.fillStyle(0x123457).fillCircle(cx, cy + 3, 2);
  // Emphasize walkable tops without extending the ledges beyond their hitboxes.
  for (const piece of level.staticGeometry) {
    if (piece.surface === 'wall') continue;
    g.fillStyle(0x35455f).fillRect(piece.x, piece.y, piece.width, piece.height);
    g.fillStyle(piece.id === 'pilot-ledge' ? 0xd1a3ff : 0xbcd5ee).fillRect(
      piece.x,
      piece.y,
      piece.width,
      4,
    );
  }
  label(640, 84, level.name.toUpperCase(), '#d8e6ff', 22);
  label(640, 116, 'Q / E  ·  LB / RB     SWITCH', '#9aaecb', 14);
}
