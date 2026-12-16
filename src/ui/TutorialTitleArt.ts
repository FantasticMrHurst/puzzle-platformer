import anchors from '../assets/title-screen/anchors.json';
import space from '../assets/title-screen/space.webp';
import wreck from '../assets/title-screen/crash-wreck.webp';
import title from '../assets/title-screen/title.png';
import hull from '../assets/title-screen/ship-hull-intact.png';
import openHull from '../assets/title-screen/ship-hull-open.png';
import panel from '../assets/title-screen/ship-access-panel.png';
import farWing from '../assets/title-screen/ship-wing-far.png';
import upperWing from '../assets/title-screen/ship-wing-upper.png';
import nearWing from '../assets/title-screen/ship-wing-near.png';

export const titleSize = anchors.canvas;
export const menuRevealSeconds = 4.33;
export const wreckCutSeconds = 3.65;
export const wreckPoster = wreck;
export const spacePoster = space;

const sources = {
  space,
  wreck,
  title,
  hull,
  openHull,
  panel,
  farWing,
  upperWing,
  nearWing,
};
type Layers = Record<keyof typeof sources, HTMLImageElement>;
const clamp = (x: number) => Math.max(0, Math.min(1, x));
const ease = (x: number) => {
  const t = clamp(x);
  return t * t * (3 - 2 * t);
};

export async function loadTitleArt(): Promise<Layers> {
  const entries = await Promise.all(
    Object.entries(sources).map(async ([name, source]) => {
      const image = new Image();
      image.src = source;
      await image.decode();
      return [name, image] as const;
    }),
  );
  return Object.fromEntries(entries) as Layers;
}

function shipPose(time: number, launch?: number) {
  const { idle } = anchors.ship;
  const arrival = ease((time - 0.78) / 2.05);
  const bank = launch === undefined ? 0 : ease((launch - 0.45) / 3.2);
  const hover = arrival * Math.sin(time * 2.4) * 4 * (1 - bank);
  return {
    x: -215 + (idle.x + 215) * arrival + bank * 720,
    y: idle.y + hover + bank * 156 - Math.sin(bank * Math.PI) * 28,
    angle: (1 - arrival) * -0.1 + Math.sin(bank * Math.PI * 0.8) * 0.36,
    scale: idle.scale * (1 - bank * 0.86),
  };
}

function paintSmoke(
  ctx: CanvasRenderingContext2D,
  time: number,
  launch: number,
  atOpening: boolean,
): void {
  const { origin, panelOpening } = anchors.ship;
  // Sample the same hull transform at each puff's emission time.
  for (let i = 0; i < 64; i++) {
    const emission = i * 0.057;
    const age = launch - emission;
    if (age < 0 || age > 2.7 || age < 0.48 !== atOpening) continue;
    const at = shipPose(time - age, emission);
    const dx = (panelOpening.x - origin.x) * at.scale;
    const dy = (panelOpening.y - origin.y) * at.scale;
    const x = at.x + dx * Math.cos(at.angle) - dy * Math.sin(at.angle);
    const y = at.y + dx * Math.sin(at.angle) + dy * Math.cos(at.angle);
    ctx.beginPath();
    ctx.ellipse(
      x - age * 48,
      y - age * 44 + Math.sin(i * 3.3) * age * 5,
      5 + age * 9,
      3 + age * 7,
      -0.25,
      0,
      Math.PI * 2,
    );
    ctx.fillStyle = `rgba(108,96,123,${0.38 * (1 - age / 2.7)})`;
    ctx.fill();
  }
}

export function paintTitle(
  ctx: CanvasRenderingContext2D,
  layers: Layers,
  time: number,
  launch?: number,
): void {
  const { width, height } = titleSize;
  if (launch !== undefined && launch >= wreckCutSeconds) {
    ctx.drawImage(layers.wreck, 0, 0, width, height);
    const flash = 0.35 * (1 - clamp((launch - wreckCutSeconds) / 0.25));
    if (flash) {
      ctx.fillStyle = `rgba(255,235,195,${flash})`;
      ctx.fillRect(0, 0, width, height);
    }
    return;
  }

  ctx.drawImage(layers.space, 0, 0, width, height);
  for (let i = 0; i < 29; i++) {
    const opacity =
      0.52 *
      Math.pow((1 + Math.sin(time * (1.5 + (i % 5) / 4) + i * 2.3)) / 2, 5);
    ctx.fillStyle = `rgba(215,220,255,${opacity})`;
    ctx.fillRect(
      (37 + i * 157) % width,
      (51 + i * 101) % height,
      i % 5 === 0 ? 2 : 1,
      1,
    );
  }

  const { origin, wingPivots, panelOpening, detachedPanelOffset } =
    anchors.ship;
  if (launch !== undefined) paintSmoke(ctx, time, launch, false);

  if (time >= 0.78) {
    const pose = shipPose(time, launch);
    ctx.save();
    ctx.translate(pose.x, pose.y);
    ctx.rotate(pose.angle);
    ctx.scale(pose.scale, pose.scale);
    ctx.translate(-origin.x, -origin.y);
    const wing = (
      image: HTMLImageElement,
      pivot: { x: number; y: number },
      amount: number,
    ) => {
      ctx.save();
      ctx.translate(pivot.x, pivot.y);
      ctx.rotate(amount);
      ctx.drawImage(image, -pivot.x, -pivot.y);
      ctx.restore();
    };
    const flutter = Math.sin(time * 4.2);
    wing(layers.farWing, wingPivots.far, flutter * 0.046);
    wing(layers.upperWing, wingPivots.upper, -flutter * 0.031);
    ctx.drawImage(launch === undefined ? layers.hull : layers.openHull, 0, 0);
    wing(layers.nearWing, wingPivots.near, flutter * 0.057);
    if (launch !== undefined && launch < 0.89) {
      ctx.save();
      ctx.globalAlpha = 1 - ease((launch - 0.43) / 0.46);
      ctx.translate(
        detachedPanelOffset.x - launch * 135 + layers.panel.width / 2,
        detachedPanelOffset.y +
          launch * 75 +
          launch * launch * 110 +
          layers.panel.height / 2,
      );
      ctx.rotate(-launch * 5.3);
      ctx.drawImage(
        layers.panel,
        -layers.panel.width / 2,
        -layers.panel.height / 2,
      );
      ctx.restore();

      const burst = 1 - clamp(launch / 0.26);
      if (burst) {
        const radius = 11 + launch * 90;
        const flash = ctx.createRadialGradient(
          panelOpening.x,
          panelOpening.y,
          0,
          panelOpening.x,
          panelOpening.y,
          radius,
        );
        flash.addColorStop(0, `rgba(255,244,194,${burst})`);
        flash.addColorStop(0.42, `rgba(255,130,42,${burst})`);
        flash.addColorStop(1, 'rgba(255,75,22,0)');
        ctx.fillStyle = flash;
        ctx.fillRect(
          panelOpening.x - radius,
          panelOpening.y - radius,
          radius * 2,
          radius * 2,
        );
      }
    }
    ctx.restore();
  }

  if (launch !== undefined) paintSmoke(ctx, time, launch, true);

  if (time >= 2.88) {
    const reveal = ease((time - 2.88) / 1.45);
    const layout = anchors.title;
    const w = layers.title.width * layout.idleScale;
    ctx.save();
    ctx.globalAlpha =
      reveal * (launch === undefined ? 1 : 1 - clamp(launch / 0.24));
    ctx.drawImage(
      layers.title,
      layout.idleCenterX - w / 2 + 205 * (1 - reveal),
      layout.idleTop - 255 * (1 - reveal),
      w,
      layers.title.height * layout.idleScale,
    );
    ctx.restore();
  }
}
