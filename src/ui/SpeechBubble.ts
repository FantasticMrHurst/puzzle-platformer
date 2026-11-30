import type Phaser from 'phaser';

import { TimedSpeechCue } from './TimedSpeechCue';

const MAX_TEXT_WIDTH = 216;
const HORIZONTAL_PADDING = 24;
const VERTICAL_PADDING = 16;
const MIN_BUBBLE_WIDTH = 88;
const POINTER_HEIGHT = 12;

export class SpeechBubble {
  private readonly cue = new TimedSpeechCue();
  private readonly container: Phaser.GameObjects.Container;
  private readonly panel: Phaser.GameObjects.Graphics;
  private readonly text: Phaser.GameObjects.Text;
  private speaker?: Phaser.GameObjects.Rectangle;

  public constructor(scene: Phaser.Scene) {
    this.container = scene.add.container(0, 0).setDepth(12).setVisible(false);
    this.panel = scene.add.graphics();
    this.text = scene.add
      .text(0, 0, '', {
        align: 'center',
        color: '#000000',
        fontFamily: 'ui-monospace, monospace',
        fontSize: '14px',
        fontStyle: 'bold',
        lineSpacing: 1,
        padding: { x: 4, y: 3 },
        wordWrap: { width: MAX_TEXT_WIDTH },
      })
      .setOrigin(0.5);
    this.container.add([this.panel, this.text]);
  }

  public show(
    speaker: Phaser.GameObjects.Rectangle,
    message: string,
    durationMilliseconds: number,
  ): void {
    this.cue.show(message, durationMilliseconds);
    this.speaker = speaker;
    this.text.setText(message);
    this.drawPanel();
    this.container.setVisible(true);
    this.updatePosition();
  }

  public update(deltaMilliseconds: number): void {
    const message = this.cue.advance(deltaMilliseconds);
    if (message === null) {
      this.container.setVisible(false);
      this.speaker = undefined;
      return;
    }

    this.updatePosition();
  }

  public clear(): void {
    this.cue.clear();
    this.speaker = undefined;
    this.container.setVisible(false);
  }

  public destroy(): void {
    this.clear();
    this.container.destroy(true);
  }

  private drawPanel(): void {
    const width = Math.max(
      MIN_BUBBLE_WIDTH,
      Math.min(MAX_TEXT_WIDTH, this.text.width) + HORIZONTAL_PADDING,
    );
    const height = this.text.height + VERTICAL_PADDING;
    const top = -height - POINTER_HEIGHT;
    const left = -width / 2;

    this.panel
      .clear()
      .fillStyle(0xffffff, 1)
      .lineStyle(2, 0x000000, 1)
      .fillRoundedRect(left, top, width, height, 7)
      .strokeRoundedRect(left, top, width, height, 7)
      .fillTriangle(-7, -POINTER_HEIGHT, 7, -POINTER_HEIGHT, 0, 0)
      .strokeTriangle(-7, -POINTER_HEIGHT, 7, -POINTER_HEIGHT, 0, 0);
    this.text.setPosition(0, top + height / 2);
  }

  private updatePosition(): void {
    if (this.speaker === undefined) return;
    this.container.setPosition(
      this.speaker.x,
      this.speaker.y - this.speaker.displayHeight / 2 - POINTER_HEIGHT - 4,
    );
  }
}
