import type { PlayerCharacter } from '../entities/PlayerCharacter';
import { addExitLights } from './ExitLights';
import type Phaser from 'phaser';
import type { LevelData } from '../levels/LevelSchema';

// These are background reservations only. The vault lock has a separate solid body.
export function drawHub(
  scene: Phaser.Scene,
  level: LevelData,
): (members: readonly PlayerCharacter[]) => void {
  const indicators: ((members: readonly PlayerCharacter[]) => void)[] = [];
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
  const door = (cx: number, floor: number, name: string, w = 96, h = 90) => {
    const x = cx - w / 2,
      y = floor - h;
    if (name !== 'ARRIVAL') {
      const lights = addExitLights(scene, cx, y + 18, 3, 'none');
      indicators.push((members) => {
        lights(
          members
            .filter(
              ({ physicsObject: actor }) =>
                actor.x >= x &&
                actor.x <= x + w &&
                actor.y >= y &&
                actor.y <= floor,
            )
            .map((actor) => actor.id),
        );
      });
    }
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
      locked ? y + 52 : y - 14,
      name === 'ARRIVAL' ? name : name + ' · LOCKED',
      locked ? '#93d7ff' : name === 'ARRIVAL' ? '#cedbed' : '#ffdb92',
      name === 'ARRIVAL' || locked ? 14 : 17,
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
  return (members) => indicators.forEach((update) => update(members));
}
