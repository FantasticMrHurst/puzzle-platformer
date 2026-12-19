import type Phaser from 'phaser';

// Two-pixel tiles keep the pictograms crisp at the tutorial's native zoom.
const icons = {
  down: ['..##..', '..##..', '..##..', '######', '.####.', '..##..'],
  jump: [
    '#...###',
    '#....##',
    '#...#.#',
    '#..#..#',
    '#.#...#',
    '##....#',
    '#.#...#',
  ],
  hammer: [
    '..###..',
    '.#####.',
    '##.####',
    '...###.',
    '..##.#.',
    '.##....',
    '##.....',
  ],
  grip: [
    '..#.#..',
    '#.#.#.#',
    '#.#.#.#',
    '#######',
    '#######',
    '.#####.',
    '..###..',
  ],
  ladder: [
    '#....#',
    '######',
    '#....#',
    '######',
    '#....#',
    '######',
    '#....#',
  ],
  plug: ['.#..#.', '.#..#.', '######', '######', '.####.', '..##..', '..##..'],
  lift: [
    '...#...',
    '..###..',
    '.#####.',
    '.......',
    '.#####.',
    '..###..',
    '...#...',
  ],
};

export class InteractionPrompt {
  private readonly badge: Phaser.GameObjects.Container;
  private readonly plate: Phaser.GameObjects.Graphics;
  private readonly caption: Phaser.GameObjects.Text;
  private readonly key: Phaser.GameObjects.Text;
  private readonly button: Phaser.GameObjects.Text;
  private previous = '';

  constructor(scene: Phaser.Scene) {
    this.badge = scene.add.container().setDepth(12).setVisible(false);
    this.plate = scene.add.graphics();
    const text = (color: string) =>
      scene.add
        .text(0, 0, '', {
          fontFamily: 'monospace',
          fontSize: '14px',
          fontStyle: 'bold',
          color,
        })
        .setOrigin(0.5);
    this.caption = text('#fff4d6');
    this.key = text('#17203b').setText('F');
    this.button = text('#fff').setText('X');
    this.badge.add([this.plate, this.caption, this.key, this.button]);
  }

  public hide(): void {
    this.badge.setVisible(false);
  }

  public show(
    x: number,
    bottom: number,
    icon: keyof typeof icons,
    label: string,
    ability = true,
  ): void {
    this.badge
      .setPosition(Math.round(x), Math.round(bottom) - 21)
      .setVisible(true);
    const id = icon + label + ability;
    if (id === this.previous) return;
    this.previous = id;
    this.caption.setText(label);
    const half = Math.ceil(this.caption.width / 2) + (ability ? 46 : 21);
    const art = this.plate.clear();
    art.fillStyle(0x090c20, 0.96);
    art.fillRoundedRect(-half, -16, half * 2, 32, 7);
    art.lineStyle(2, 0xe8b96a);
    art.strokeRoundedRect(-half + 1, -15, half * 2 - 2, 30, 6);
    art.fillStyle(0xffda83);
    art.fillTriangle(-6, 14, 6, 14, 0, 21);
    icons[icon].forEach((row, j) => {
      for (let i = 0; i < row.length; i++)
        if (row[i] === '#') art.fillRect(-half + 8 + i * 2, -7 + j * 2, 2, 2);
    });
    this.caption.setX(ability ? -18 : 7);
    this.key.setVisible(ability).setX(half - 40);
    this.button.setVisible(ability).setX(half - 16);
    if (ability) {
      art.fillStyle(0xfff4d6).fillRoundedRect(half - 50, -10, 20, 20, 3);
      art.fillStyle(0x276bc8).fillCircle(half - 16, 0, 10);
      art.lineStyle(1, 0xa0dbff).strokeCircle(half - 16, 0, 10);
    }
  }
}
