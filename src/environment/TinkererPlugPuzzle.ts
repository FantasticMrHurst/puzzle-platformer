import { InteractionPrompt } from '../rendering/InteractionPrompt';
import { addPowerStation, SOCKET_SPACING } from '../rendering/ArchiveStation';
import type Phaser from 'phaser';

import type { PlayerCharacter } from '../entities/PlayerCharacter';
import type { TinkererPlugData } from '../levels/LevelSchema';
import type { Position } from '../rendering/interpolatePosition';
import { drawPowerShape, type PowerShape } from '../rendering/PowerMarkings';

const PLUG_WIDTH = 42;
const PLUG_HEIGHT = 50;
const PLUG_TIP_OFFSET = 21;
const PLUG_COLOR = 0xef4444;
const PLUG_BODY_COLOR = 0xb91c1c;
const NEUTRAL_PLUG_COLOR = 0x9ca3af;
const SOCKET_COLOR = 0x1f2937;
const OUTLET_WHITE = 0xf8fafc;
const HANDLE_OFFSET = 18;
const DROP_GRAVITY = 1400;
const OUTLET_SNAP_RANGE = 14;
const ARCHIVE_PLUG_SCALE = 1.25;
const ARCHIVE_SNAP_RANGE = { x: 24, y: 30 };
const MISMATCH_SECONDS = 0.8;
const WRONG_OUTLET_SHOCK_SECONDS = 5;
const WIRE_POINT_COUNT = 32;
const WIRE_GRAVITY = 760;
const WIRE_DAMPING = 0.975;
const WIRE_FLOOR_CLEARANCE = 4;
const WIRE_CONSTRAINT_PASSES = 10;
const WIRE_GROUND_DRAG = 0.7;

type GrabSide = -1 | 1;

export interface PlugOutletOptions {
  readonly shape: PowerShape;
  readonly decoys: readonly {
    readonly position: Position;
    readonly shape: PowerShape;
  }[];
}

interface OutletPresentation {
  readonly position: Position;
  readonly shape?: PowerShape;
  readonly plate?: Phaser.GameObjects.Rectangle;
  readonly marking?: Phaser.GameObjects.Graphics;
  readonly sockets?: readonly Phaser.GameObjects.Ellipse[];
  readonly label?: Phaser.GameObjects.Text;
}

function paintOutlet(outlet: OutletPresentation, occupied: boolean): void {
  const { label, plate, sockets, marking, shape, position } = outlet;
  label
    ?.setText(occupied ? 'OUTLET · POWERED' : 'OUTLET')
    .setColor(
      occupied ? '#bbf7d0' : shape === undefined ? '#fecaca' : '#f8fafc',
    );
  sockets?.forEach((socket) => socket.setVisible(!occupied));
  if (!plate || shape === undefined || marking === undefined) return;

  plate
    .setFillStyle(occupied ? PLUG_COLOR : OUTLET_WHITE)
    .setStrokeStyle(4, occupied ? 0xfca5a5 : 0x94a3b8);
  marking.clear();
  drawPowerShape(
    marking,
    shape,
    position.x + 23,
    position.y,
    12,
    occupied ? OUTLET_WHITE : SOCKET_COLOR,
  );
}

function createOutlet(
  scene: Phaser.Scene,
  position: Position,
  shape?: PowerShape,
): OutletPresentation {
  const { x, y } = position;
  const outlet = {
    position,
    shape,
    plate: scene.add
      .rectangle(x + 14, y, 64, 84, PLUG_COLOR)
      .setStrokeStyle(4, 0xfca5a5)
      .setDepth(3),
    sockets: [-9, 9].map((dy) =>
      scene.add.ellipse(x, y + dy, 8, 16, SOCKET_COLOR).setDepth(4),
    ),
    marking: shape === undefined ? undefined : scene.add.graphics().setDepth(4),
    label: scene.add
      .text(x + 14, y - 48, 'OUTLET', {
        fontFamily: 'ui-monospace, monospace',
        fontSize: '12px',
      })
      .setOrigin(0.5, 1)
      .setDepth(6),
  };
  paintOutlet(outlet, false);
  return outlet;
}

interface WirePoint {
  x: number;
  y: number;
  previousX: number;
  previousY: number;
}

export class TinkererPlugPuzzle {
  private readonly plugVisual: Phaser.GameObjects.Container;
  private readonly targetOutlet: OutletPresentation;
  private readonly decoyOutlets: readonly OutletPresentation[];
  private readonly coloredOutlets: boolean;
  private readonly feed?: Position;
  private readonly light?: Phaser.GameObjects.Arc;
  private readonly plugArt?: Phaser.GameObjects.Image;
  private pulseSeconds = 0;
  private readonly idlePrompt: string;
  private readonly hint?: InteractionPrompt;
  private promptVisible = true;
  private action = '';
  private readonly statusText: Phaser.GameObjects.Text;
  private readonly wireGraphics: Phaser.GameObjects.Graphics;
  private readonly wireAnchorMarker: Phaser.GameObjects.Arc;
  private readonly wirePoints: WirePoint[];
  private wireAnchor: Position | null = null;
  private plugPosition: Position;
  private holder: PlayerCharacter | null = null;
  private dropSpeed = 0;
  private plugOrientation: GrabSide = 1;
  private connectedOutlet?: OutletPresentation;
  private mismatchSeconds = 0;

  public constructor(
    scene: Phaser.Scene,
    public readonly data: TinkererPlugData,
    private readonly floorY: number,
    outlets?: PlugOutletOptions | 'archive',
    private readonly playCue?: (
      cue: 'click' | 'zap' | 'pickup' | 'unplug',
    ) => void,
  ) {
    this.plugPosition = { ...data.plugStart };
    this.coloredOutlets = outlets === 'archive';
    if (outlets === 'archive') {
      this.idlePrompt = '';
      this.hint = new InteractionPrompt(scene);
      const center = { x: data.outlet.x, y: floorY - 37 };
      const { feed, light } = addPowerStation(scene, center);
      this.feed = feed;
      this.light = light;
      this.wireAnchor = this.feed;
      this.targetOutlet = { position: center };
      this.decoyOutlets = [-SOCKET_SPACING, SOCKET_SPACING].map((dx) => ({
        position: { ...center, x: center.x + dx },
      }));
    } else {
      this.idlePrompt =
        outlets === undefined
          ? 'MATCH RED PLUG TO OUTLET'
          : 'FIND THE MATCHING OUTLET';
      this.targetOutlet = createOutlet(scene, data.outlet, outlets?.shape);
      this.decoyOutlets =
        outlets?.decoys.map(({ position, shape }) =>
          createOutlet(scene, position, shape),
        ) ?? [];
    }
    this.plugVisual = scene.add.container(data.plugStart.x, data.plugStart.y);
    if (this.coloredOutlets) {
      this.plugArt = scene.add
        .image(0, 0, 'archive-plug')
        .setScale(ARCHIVE_PLUG_SCALE);
      this.plugVisual.add(this.plugArt);
    } else {
      const plugBody = scene.add.rectangle(-6, 0, 30, PLUG_HEIGHT, PLUG_COLOR);
      this.plugVisual.add([
        scene.add
          .rectangle(-18, 0, 15, 18, 0x374151)
          .setStrokeStyle(2, 0x111827),
        plugBody,
        scene.add.rectangle(15, -9, 12, 6, 0xe5e7eb),
        scene.add.rectangle(15, 9, 12, 6, 0xe5e7eb),
      ]);
      if (outlets === undefined) {
        plugBody.setStrokeStyle(3, 0xfca5a5);
        this.plugVisual.add(
          scene.add.rectangle(-6, 0, 12, 16, PLUG_BODY_COLOR),
        );
      }
    }
    this.plugVisual.setDepth(5);
    this.statusText = scene.add
      .text(data.plugStart.x, data.plugStart.y - PLUG_HEIGHT / 2 - 10, '', {
        backgroundColor: '#080b16cc',
        color: '#fee2e2',
        fontFamily: 'ui-monospace, monospace',
        fontSize: '12px',
        fontStyle: 'bold',
        padding: { x: 5, y: 3 },
      })
      .setOrigin(0.5, 1)
      .setDepth(6);
    this.wireGraphics = scene.add.graphics().setDepth(4);
    this.wireAnchorMarker = scene.add
      .circle(data.plugStart.x, data.plugStart.y, 7, 0x1f2937)
      .setStrokeStyle(2, this.coloredOutlets ? NEUTRAL_PLUG_COLOR : 0xf87171)
      .setDepth(4)
      .setVisible(false);
    this.wirePoints = this.createWirePoints();
    this.resetWirePoints();
    this.render();
    this.updatePresentation(undefined);
  }

  public update(
    activeCharacter: PlayerCharacter,
    grabPressed: boolean,
    deltaSeconds: number,
  ): boolean {
    this.mismatchSeconds = Math.max(0, this.mismatchSeconds - deltaSeconds);
    let consumed = false;
    if (this.connectedOutlet !== undefined) {
      if (this.canUnplug(activeCharacter) && grabPressed) {
        this.disconnect();
        this.grab(activeCharacter, this.plugOrientation);
        this.playCue?.('unplug');
        consumed = true;
      }
    } else if (this.holder !== null) {
      this.plugOrientation = this.holder.getFacingDirection();
      this.holder.setPlugCarry(this.plugOrientation);
      this.plugPosition = this.carriedPosition(this.holder, false);
      if (grabPressed && this.holder === activeCharacter) {
        consumed = true;
        const alignedOutlet = this.getAlignedOutlet();
        if (
          alignedOutlet === this.targetOutlet ||
          (this.coloredOutlets && alignedOutlet !== undefined)
        ) {
          this.plugIn(alignedOutlet);
          if (alignedOutlet !== this.targetOutlet) {
            activeCharacter.startElectricalShock(WRONG_OUTLET_SHOCK_SECONDS);
          }
        } else if (alignedOutlet !== undefined)
          this.mismatchSeconds = MISMATCH_SECONDS;
        else this.release();
      }
    } else {
      this.updateDrop(deltaSeconds);
      if (
        grabPressed &&
        activeCharacter.hasAbility('route-power') &&
        activeCharacter.getPlugGrip() === undefined
      ) {
        const side = this.findGrabSide(activeCharacter);
        if (side !== null) {
          this.grab(activeCharacter, side);
          this.playCue?.('pickup');
          consumed = true;
        }
      }
    }

    this.pulseSeconds = this.isPowered()
      ? Math.min(0.6, this.pulseSeconds + deltaSeconds)
      : 0;
    this.updateWire(deltaSeconds);
    this.updatePresentation(activeCharacter);
    return consumed;
  }

  public showPlugPrompt(visible: boolean): void {
    this.promptVisible = visible;
    this.statusText.setVisible(visible);
  }
  public render(): void {
    const position =
      this.holder === null
        ? this.plugPosition
        : this.carriedPosition(this.holder, true);
    this.plugVisual
      .setPosition(position.x, position.y)
      .setScale(this.plugOrientation, 1)
      .setDepth(
        this.holder === null ? 5 : this.holder.visualObject.depth - 0.25,
      );
    if (this.plugArt) {
      const seated = this.connectedOutlet !== undefined;
      // Side view in hand. At the wall the pins disappear behind the bezel.
      this.plugArt
        .setCrop(0, 0, seated ? 34 : 42, 30)
        .setAngle(seated ? -90 : 0)
        .setPosition(
          seated ? this.tipOffset() : 0,
          seated ? -5 : this.restOffset(),
        );
    }
    const promptOffset = this.coloredOutlets
      ? this.connectedOutlet
        ? 169
        : 76
      : PLUG_HEIGHT / 2 + 10;
    this.statusText.setPosition(position.x, position.y - promptOffset);
    if (this.hint) {
      if (this.action && this.promptVisible) {
        this.hint.show(
          position.x,
          position.y - promptOffset,
          'plug',
          this.action,
        );
      } else this.hint.hide();
    }
    this.drawWire(this.getWireRoot(position));
  }

  public reset(): void {
    this.disconnect();
    this.mismatchSeconds = 0;
    this.release();
    this.plugOrientation = 1;
    this.wireAnchor = this.feed ?? null;
    this.pulseSeconds = 0;
    this.showPlugPrompt(true);
    this.wireAnchorMarker.setVisible(false);
    this.plugPosition = { ...this.data.plugStart };
    this.resetWirePoints();
    this.render();
    this.updatePresentation(undefined);
  }

  public isPowered(): boolean {
    return this.connectedOutlet === this.targetOutlet;
  }

  private grab(character: PlayerCharacter, side: GrabSide): void {
    if (this.wireAnchor === null) {
      this.wireAnchor = this.getWireRoot(this.plugPosition);
      this.wireAnchorMarker
        .setPosition(this.wireAnchor.x, this.wireAnchor.y)
        .setVisible(true);
      this.resetWirePoints();
    }
    this.holder = character;
    this.plugOrientation = side;
    character.setPlugCarry(side);
    this.plugPosition = this.carriedPosition(character, false);
  }

  private carriedPosition(
    character: PlayerCharacter,
    interpolated: boolean,
  ): Position {
    const grip = character.getPlugGrip(interpolated);
    if (grip === undefined) return this.plugPosition;
    return { x: grip.x + this.plugOrientation * HANDLE_OFFSET, y: grip.y };
  }

  private updateDrop(deltaSeconds: number): void {
    const floor = this.floorY - PLUG_HEIGHT / 2;
    if (this.plugPosition.y >= floor) return;
    this.dropSpeed += DROP_GRAVITY * deltaSeconds;
    this.plugPosition = {
      x: this.plugPosition.x,
      y: Math.min(floor, this.plugPosition.y + this.dropSpeed * deltaSeconds),
    };
  }

  private findGrabSide(character: PlayerCharacter): GrabSide | null {
    const characterBounds = character.physicsObject.getBounds();
    const dx = this.plugPosition.x - characterBounds.centerX;
    const dy = this.plugPosition.y - characterBounds.centerY;
    const range = this.data.interactionRange;
    if (
      Math.abs(dx) > (characterBounds.width + PLUG_WIDTH) / 2 + range ||
      Math.abs(dy) > (characterBounds.height + PLUG_HEIGHT) / 2 + range
    )
      return null;
    return dx === 0 ? character.getFacingDirection() : dx > 0 ? 1 : -1;
  }

  private getAlignedOutlet(): OutletPresentation | undefined {
    if (this.isAlignedWith(this.targetOutlet.position))
      return this.targetOutlet;
    return this.decoyOutlets.find(({ position }) =>
      this.isAlignedWith(position),
    );
  }

  private isAlignedWith(position: Position): boolean {
    const tipX = this.plugPosition.x + this.plugOrientation * this.tipOffset();
    const snap = this.coloredOutlets
      ? ARCHIVE_SNAP_RANGE
      : { x: OUTLET_SNAP_RANGE, y: PLUG_HEIGHT / 2 };
    return (
      Math.abs(tipX - position.x) <= snap.x &&
      Math.abs(this.plugPosition.y - position.y) <= snap.y
    );
  }

  private plugIn(outlet: OutletPresentation): void {
    this.connectedOutlet = outlet;
    this.light?.setVisible(this.isPowered());
    this.release();
    this.plugPosition = {
      x: outlet.position.x - this.plugOrientation * this.tipOffset(),
      y: outlet.position.y,
    };
    paintOutlet(outlet, true);
    this.playCue?.(outlet === this.targetOutlet ? 'click' : 'zap');
  }

  private canUnplug(character: PlayerCharacter): boolean {
    return (
      this.coloredOutlets &&
      !character.isShocked() &&
      character.hasAbility('route-power') &&
      character.getPlugGrip() === undefined &&
      this.findGrabSide(character) !== null
    );
  }

  private disconnect(): void {
    if (this.connectedOutlet === undefined) return;
    paintOutlet(this.connectedOutlet, false);
    this.connectedOutlet = undefined;
    this.light?.setVisible(false);
  }

  private updatePresentation(
    activeCharacter: PlayerCharacter | undefined,
  ): void {
    if (this.hint) {
      this.action = '';
      const nearby =
        activeCharacter &&
        !activeCharacter.isShocked() &&
        this.findGrabSide(activeCharacter) !== null;
      if (this.connectedOutlet) {
        if (activeCharacter && this.canUnplug(activeCharacter))
          this.action = 'UNPLUG';
        const powered = this.isPowered();
        this.statusText
          .setColor(powered ? '#bbf7d0' : '#fde68a')
          .setText(this.action ? '' : powered ? 'POWERED' : 'NO POWER');
      } else if (this.holder) {
        if (this.holder === activeCharacter)
          this.action = this.getAlignedOutlet() ? 'CONNECT' : 'DROP';
        this.statusText.setText('');
      } else if (
        nearby &&
        activeCharacter.hasAbility('route-power') &&
        activeCharacter.getPlugGrip() === undefined
      ) {
        this.action = 'GRAB';
        this.statusText.setText('');
      } else
        this.statusText.setColor('#fde68a').setText(nearby ? 'TINKERER' : '');
      return;
    }
    if (this.connectedOutlet !== undefined) {
      this.statusText.setText('PLUGGED IN').setColor('#bbf7d0');
      return;
    }

    if (this.holder !== null) {
      const alignedOutlet = this.getAlignedOutlet();
      const prompt =
        alignedOutlet === undefined
          ? 'PRESS F / □ TO DROP'
          : alignedOutlet !== this.targetOutlet && this.mismatchSeconds > 0
            ? 'OUTLET MISMATCH'
            : 'PRESS F / □ TO CONNECT';
      this.statusText
        .setText(
          this.holder === activeCharacter ? prompt : 'TINKERER HOLDING PLUG',
        )
        .setColor('#fee2e2');
      return;
    }

    if (activeCharacter === undefined) {
      this.statusText.setText('PRESS F / □ TO GRAB').setColor('#fee2e2');
      return;
    }

    const isNearby = this.findGrabSide(activeCharacter) !== null;
    if (!isNearby) {
      this.statusText.setText(this.idlePrompt).setColor('#fee2e2');
    } else if (activeCharacter.hasAbility('route-power')) {
      this.statusText.setText('PRESS F / □ TO GRAB').setColor('#fee2e2');
    } else {
      this.statusText.setText('TINKERER ONLY').setColor('#fde68a');
    }
  }

  private release(): void {
    this.holder?.setPlugCarry(null);
    this.holder = null;
    this.dropSpeed = 0;
  }

  private tipOffset(): number {
    return PLUG_TIP_OFFSET * (this.coloredOutlets ? ARCHIVE_PLUG_SCALE : 1);
  }

  private restOffset(): number {
    return this.holder === null &&
      !this.connectedOutlet &&
      this.plugPosition.y >= this.floorY - PLUG_HEIGHT / 2
      ? PLUG_HEIGHT / 2 - 15 * ARCHIVE_PLUG_SCALE
      : 0;
  }

  private getWireRoot(position: Position): Position {
    if (this.plugArt && this.connectedOutlet) {
      const { x, y } = this.connectedOutlet.position;
      return { x, y: y + 21 };
    }
    return {
      x: position.x - this.plugOrientation * this.tipOffset(),
      y: position.y + (this.plugArt ? 4 + this.restOffset() : 0),
    };
  }

  private createWirePoints(): WirePoint[] {
    return Array.from({ length: WIRE_POINT_COUNT }, () => ({
      x: 0,
      y: 0,
      previousX: 0,
      previousY: 0,
    }));
  }

  private resetWirePoints(): void {
    const root = this.getWireRoot(this.plugPosition);
    const anchor = this.getWireAnchor(root);
    this.wirePoints.forEach((point, index) => {
      const t = index / (this.wirePoints.length - 1);
      point.x = anchor.x + (root.x - anchor.x) * t;
      point.y = anchor.y + (root.y - anchor.y) * t;
      point.previousX = point.x;
      point.previousY = point.y;
    });
  }

  private updateWire(deltaSeconds: number): void {
    if (this.wireAnchor === null) return;
    const root = this.getWireRoot(this.plugPosition);
    const anchor = this.wireAnchor;
    const gravityStep = WIRE_GRAVITY * deltaSeconds * deltaSeconds;
    const last = this.wirePoints.length - 1;
    const floorLimit = this.floorY - WIRE_FLOOR_CLEARANCE;
    const distance = Math.hypot(root.x - anchor.x, root.y - anchor.y);
    const slack = Math.min(60, 16 + distance * 0.08);
    const linkLength = (distance + slack) / last;

    Object.assign(this.wirePoints[0]!, anchor);
    Object.assign(this.wirePoints[last]!, root);
    for (let index = 1; index < last; index += 1) {
      const point = this.wirePoints[index]!;
      const drag = point.y >= floorLimit ? WIRE_GROUND_DRAG : 1;
      const velocityX = (point.x - point.previousX) * WIRE_DAMPING;
      const velocityY = (point.y - point.previousY) * WIRE_DAMPING;
      point.previousX = point.x;
      point.previousY = point.y;
      point.x += velocityX * drag;
      point.y = Math.min(point.y + velocityY + gravityStep, floorLimit);
    }

    // Neighboring points pull on each other as the grounded end pays out slack.
    // Alternating sweeps propagate tension from both pinned ends.
    for (let pass = 0; pass < WIRE_CONSTRAINT_PASSES; pass += 1) {
      for (let link = 0; link < last; link += 1) {
        const index = pass % 2 === 0 ? link : last - 1 - link;
        const start = this.wirePoints[index]!;
        const end = this.wirePoints[index + 1]!;
        const dx = end.x - start.x;
        const dy = end.y - start.y;
        const length = Math.hypot(dx, dy);
        if (length <= linkLength) continue;
        const startWeight = index === 0 ? 0 : index === last - 1 ? 1 : 0.5;
        const correction = (length - linkLength) / length;
        start.x += dx * correction * startWeight;
        start.y = Math.min(floorLimit, start.y + dy * correction * startWeight);
        end.x -= dx * correction * (1 - startWeight);
        end.y = Math.min(
          floorLimit,
          end.y - dy * correction * (1 - startWeight),
        );
      }
    }
  }

  private getWireAnchor(root: Position): Position {
    return (
      this.wireAnchor ?? {
        x: root.x - this.plugOrientation * 20,
        y: root.y,
      }
    );
  }

  private drawWire(root: Position): void {
    this.wireGraphics.clear();
    this.wireGraphics.lineStyle(7, 0x1f2937, 1);
    this.drawWirePath(root);
    this.wireGraphics.lineStyle(
      3,
      this.coloredOutlets ? NEUTRAL_PLUG_COLOR : 0xf87171,
      1,
    );
    this.drawWirePath(root);
    if (this.isPowered() && this.feed) {
      const progress = this.pulseSeconds / 0.6;
      this.wireGraphics.lineStyle(8, 0x42ff74, 0.32);
      this.drawWirePath(root, progress);
      this.wireGraphics.lineStyle(3, 0x85ffac);
      this.drawWirePath(root, progress);
    }
    if (this.plugArt) return;
    this.wireGraphics.fillStyle(0xe5e7eb, 1).fillCircle(root.x, root.y, 4);
  }

  private drawWirePath(root: Position, progress = 1): void {
    const anchor = this.getWireAnchor(root);
    this.wireGraphics.beginPath();
    this.wireGraphics.moveTo(anchor.x, anchor.y);
    if (this.wireAnchor !== null) {
      for (
        let index = 1;
        index < (this.wirePoints.length - 1) * progress;
        index += 1
      ) {
        const point = this.wirePoints[index]!;
        this.wireGraphics.lineTo(point.x, point.y);
      }
    }
    if (progress === 1) this.wireGraphics.lineTo(root.x, root.y);
    this.wireGraphics.strokePath();
  }
}
