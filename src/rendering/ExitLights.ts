import type Phaser from 'phaser';

const crew = ['pilot', 'brute', 'tinkerer'] as const;

// Fixed slots follow roster order even when the crew arrives in reverse.
export function addExitLights(
  scene: Phaser.Scene,
  x: number,
  y: number,
  required: 1 | 2 | 3,
  direction: 'right' | 'down' | 'none',
): (arrivals: readonly string[]) => void {
  const frame = scene.add.graphics({ x, y }).setDepth(4);
  const width = direction === 'none' ? 80 : 116;
  const left = -width / 2;
  frame
    .fillStyle(0x130f21)
    .fillRect(left, -13, width, 28)
    .fillRect(left + 4, -16, width - 8, 34)
    .fillStyle(0x915137)
    .fillRect(left + 2, -11, width - 4, 23)
    .fillStyle(0xf8c67d)
    .fillRect(left + 4, -14, width - 8, 4)
    .fillStyle(0x30203a)
    .fillRect(left + 4, -10, width - 8, 20)
    .fillStyle(0x693d39)
    .fillRect(left + 4, 12, width - 8, 3);
  if (direction !== 'none') {
    // Paired amber arrowheads are part of the brass fitting.
    for (const cx of [-46, 46]) {
      frame.fillStyle(0xffd58e);
      for (let i = -3; i <= 3; i++) {
        const d = 2 - Math.abs(i) * 2;
        if (direction === 'down') frame.fillRect(cx + i * 2 - 1, d, 2, 4);
        else frame.fillRect(cx + d, i * 2 - 1, 4, 2);
      }
    }
  }
  const lamps = crew.map((id, i) => {
    const cx = (i - 1) * 24;
    frame.fillStyle(0x100f20).fillCircle(cx, 0, 10);
    frame
      .fillStyle(i < required ? 0xd69c62 : 0x565065)
      .fillCircle(cx, 0, 9)
      .fillStyle(0x101629)
      .fillCircle(cx, 0, 7)
      .fillStyle(0x44637a)
      .fillRect(cx - 4, -4, 4, 2);
    if (i >= required) return;
    const lamp = scene.add
      .graphics({ x: x + cx, y })
      .setDepth(4.1)
      .setVisible(false);
    lamp
      .fillStyle(0x32ffd4, 0.16)
      .fillCircle(0, 0, 17)
      .fillStyle(0x27eac2)
      .fillCircle(0, 0, 8)
      .fillStyle(0xd7ffed)
      .fillCircle(0, 0, 5)
      .fillStyle(0xffffff)
      .fillRect(-2, -6, 4, 12)
      .fillRect(-6, -2, 12, 4);
    return { id, lamp };
  });
  const gather =
    direction !== 'none' && required > 1
      ? scene.add
          .text(x, y - 25, 'Gather the crew', {
            fontFamily: 'monospace',
            fontSize: '15px',
            fontStyle: 'bold',
            color: '#ffe9b4',
            stroke: '#100e1c',
            strokeThickness: 5,
          })
          .setOrigin(0.5, 1)
          .setDepth(4)
          .setVisible(false)
      : undefined;
  return (arrivals) => {
    gather?.setVisible(arrivals.length > 0 && arrivals.length < required);
    for (const slot of lamps) {
      if (slot) slot.lamp.setVisible(arrivals.includes(slot.id));
    }
  };
}
