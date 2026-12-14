import Phaser from 'phaser';
import type { CharacterRoster } from '../entities/CharacterRoster';
import type { PlayerCharacter } from '../entities/PlayerCharacter';
import {
  getPlatformCameraLerp,
  getPlatformCameraOffsetY,
  startPlatformCameraFollow,
} from './PlatformCamera';

export class TutorialView {
  private readonly main: Phaser.Cameras.Scene2D.Camera;
  private readonly overlay: Phaser.Cameras.Scene2D.Camera;
  private readonly divider: Phaser.GameObjects.Graphics;
  private readonly maskShape: Phaser.GameObjects.Graphics;
  private readonly edges: Phaser.GameObjects.Graphics;
  private firstOnLeft = true;
  private readonly hints: Phaser.GameObjects.Text[];
  private readonly height: number;
  private first?: PlayerCharacter;
  private second?: PlayerCharacter;
  private split = false;
  private focus?: Phaser.GameObjects.Image;
  private progress = 0;
  private readonly shared = new Phaser.Math.Vector2();
  private readonly firstFocus = new Phaser.Math.Vector2();
  private readonly secondFocus = new Phaser.Math.Vector2();

  public get splitProgress(): number {
    return this.progress;
  }

  public constructor(scene: Phaser.Scene) {
    this.main = scene.cameras.main;
    this.height = this.main.height;
    this.overlay = scene.cameras
      .add(0, 0, this.main.width, this.height)
      .setBackgroundColor(this.main.backgroundColor.color)
      .setVisible(false);
    this.hints = scene.children.list.filter(
      (object): object is Phaser.GameObjects.Text =>
        object instanceof Phaser.GameObjects.Text &&
        object.scrollFactorX === 0 &&
        object.depth === 10,
    );
    this.overlay.ignore(
      scene.children.list.filter(
        (object) => 'scrollFactorX' in object && object.scrollFactorX === 0,
      ),
    );
    this.maskShape = scene.make.graphics({ x: 0, y: 0 }, false);
    this.overlay.setMask(this.maskShape.createGeometryMask());
    scene.events.once(Phaser.Scenes.Events.SHUTDOWN, () =>
      this.maskShape.destroy(),
    );
    this.edges = scene.add.graphics().setDepth(29).setVisible(false);
    this.divider = scene.add
      .graphics()
      .setScrollFactor(0)
      .setDepth(30)
      .setVisible(false);
  }

  public reset(): void {
    this.focus = undefined;
    this.main.useBounds = true;
    this.divider.setVisible(false);
    this.edges.setVisible(false);
    this.overlay.setVisible(false);
    this.hints.forEach((hint) => (hint.cameraFilter &= ~this.main.id));
    this.progress = 0;
    this.split = false;
    this.first = this.second = undefined;
  }

  private easeTo(target: Phaser.GameObjects.Components.Transform): void {
    // Phaser's startFollow centers immediately. Keep the old scroll for the first lerp.
    const { scrollX, scrollY } = this.main;
    startPlatformCameraFollow(this.main, target);
    this.main.setScroll(scrollX, scrollY);
  }

  public update(
    roster: CharacterRoster<PlayerCharacter>,
    partner: PlayerCharacter | undefined,
    delta: number,
    focus?: Phaser.GameObjects.Image,
  ): void {
    const first = roster.getActive();
    // Use the same raw frame time as the physics clock. Phaser smooths scene delta.
    const smooth = getPlatformCameraLerp(this.main.scene.game.loop.rawDelta);
    if (focus) {
      if (this.focus !== focus) {
        this.reset();
        this.focus = focus;
        this.main.ignore(this.hints);
        this.easeTo(focus);
      }
      this.main.setLerp(smooth);
      return;
    }
    if (this.focus) {
      this.reset();
      this.easeTo(first.visualObject);
    }
    if (this.first !== first || this.second !== partner) {
      const leaving = this.second && !partner;
      if (leaving) {
        this.reset();
        startPlatformCameraFollow(this.main, first.visualObject);
      }
      this.first = first;
      this.second = partner;
      for (const member of roster.getMembers()) {
        const player =
          member === first ? 1 : member === partner ? 2 : undefined;
        member.setActive(player !== undefined);
        member.setPlayerMarker(player);
      }
      if (partner) {
        this.main.stopFollow();
        if (!this.overlay.visible)
          this.shared.set(this.main.scrollX, this.main.scrollY);
      }
    }
    if (!partner) {
      this.main.setLerp(smooth);
      return;
    }
    const a = first.visualObject;
    const b = partner.visualObject;
    const dx = Math.abs(a.x - b.x);
    const dy = Math.abs(a.y - b.y);
    if (dy < 26 && dx < 36) {
      const shift = ((36 - dx) / 2) * (a.x <= b.x ? 1 : -1);
      first.offsetMarker(-shift);
      partner.offsetMarker(shift);
    }
    // Separate thresholds prevent rapid toggling at the edge of the shared view.
    this.split = this.split ? dx > 690 || dy > 245 : dx > 850 || dy > 340;
    const dt = Math.min(64, delta);
    this.progress = Phaser.Math.Clamp(
      this.progress + (this.split ? dt : -dt) / 480,
      0,
      1,
    );
    const blend = Phaser.Math.Easing.Sine.InOut(this.progress);
    const half = this.height / 2;
    const bounds = this.main.getBounds();
    const middleX = (a.x + b.x) / 2 - this.main.width / 2;
    const velocityA = first.getDebugState().velocity;
    const velocityB = partner.getDebugState().velocity;
    const offsetA = getPlatformCameraOffsetY(velocityA.y);
    const offsetB = getPlatformCameraOffsetY(velocityB.y);
    const middleY = (a.y + b.y - offsetA - offsetB) / 2 - half;
    this.shared.x = Phaser.Math.Linear(
      this.shared.x,
      Phaser.Math.Clamp(middleX, bounds.left, bounds.right - this.main.width),
      smooth,
    );
    this.shared.y = Phaser.Math.Linear(
      this.shared.y,
      Phaser.Math.Clamp(middleY, bounds.top, bounds.bottom - this.height),
      smooth,
    );
    const divided = this.progress > 0;
    if (divided !== this.overlay.visible) {
      this.overlay.setVisible(divided);
      this.main.useBounds = !divided;
      this.edges.setVisible(divided);
      if (divided) {
        this.firstOnLeft = a.x <= b.x;
        const left = this.firstOnLeft ? a : b;
        const right = this.firstOnLeft ? b : a;
        this.drawSplit(left.y, right.y, bounds);
      }
      this.firstFocus.copy(this.shared);
      this.secondFocus.copy(this.shared);
      for (const hint of this.hints) {
        if (divided) this.main.ignore(hint);
        else hint.cameraFilter &= ~this.main.id;
      }
    }
    // Interpolate between tracked positions so both halves meet exactly at merge.
    const follow = (
      camera: Phaser.Cameras.Scene2D.Camera,
      focus: Phaser.Math.Vector2,
      target: typeof a,
      offset: number,
      speed: number,
      left: boolean,
    ) => {
      const width = camera.width;
      // Lead horizontal motion and leave extra landing space below the feet.
      const lead = Phaser.Math.Clamp(speed * 0.24, -76, 76);
      const anchor = width * (left ? 0.25 : 0.75);
      const x = Phaser.Math.Clamp(
        target.x - anchor + lead,
        bounds.left - (left ? 0 : width * 0.37),
        bounds.right - width + (left ? width * 0.37 : 0),
      );
      const y = Phaser.Math.Clamp(
        target.y - half - offset + 48,
        bounds.top,
        bounds.bottom - this.height,
      );
      focus.x = Phaser.Math.Linear(focus.x, x, smooth);
      focus.y = Phaser.Math.Linear(focus.y, y, smooth);
      camera.setScroll(
        Phaser.Math.Linear(this.shared.x, focus.x, blend),
        Phaser.Math.Linear(this.shared.y, focus.y, blend),
      );
    };
    if (divided) {
      follow(
        this.main,
        this.firstFocus,
        a,
        offsetA,
        velocityA.x,
        this.firstOnLeft,
      );
      follow(
        this.overlay,
        this.secondFocus,
        b,
        offsetB,
        velocityB.x,
        !this.firstOnLeft,
      );
    } else this.main.setScroll(this.shared.x, this.shared.y);
    this.divider.setVisible(divided).setAlpha(blend);
  }

  private drawSplit(
    leftY: number,
    rightY: number,
    bounds: Phaser.Geom.Rectangle,
  ): void {
    // Lock the incline until reunion. Give the lower player the wider base.
    const w = this.main.width;
    const h = this.height;
    const lean = (rightY >= leftY ? 1 : -1) * w * 0.15;
    const start = w / 2 + lean;
    const end = w / 2 - lean;
    const outside = this.firstOnLeft ? w : 0;
    this.maskShape
      .clear()
      .fillStyle(0xffffff)
      .beginPath()
      .moveTo(start, 0)
      .lineTo(outside, 0)
      .lineTo(outside, h)
      .lineTo(end, h)
      .closePath()
      .fillPath();
    this.divider
      .clear()
      .lineStyle(7, 0x131027)
      .lineBetween(start, 0, end, h)
      .lineStyle(3, 0xc99bff)
      .lineBetween(start, 0, end, h);
    // Full-width cameras can scroll past the hidden side of a room. Cover
    // adjacent rooms when both players are against the same outer wall.
    this.edges
      .clear()
      .fillStyle(this.main.backgroundColor.color)
      .fillRect(bounds.left - w, bounds.top, w, bounds.height)
      .fillRect(bounds.right, bounds.top, w, bounds.height);
  }
}
