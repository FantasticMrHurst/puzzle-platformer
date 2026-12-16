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
export const wreckHoldSeconds = 2;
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
  const sway = arrival * (1 - bank);
  const roll = Math.sin(time * 2.1) * sway;
  const hover = Math.sin(time * 2.1 + 0.6) * sway * 7;
  return {
    x: -215 + (idle.x + 215) * arrival + roll * 9 + bank * 720,
    y: idle.y + hover + bank * 156 - Math.sin(bank * Math.PI) * 28,
    angle:
      (1 - arrival) * -0.1 +
      roll * 0.07 +
      Math.sin(bank * Math.PI * 0.8) * 0.36,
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
  for (let i = 0; i < 104; i++) {
    const emission = i * 0.035;
    const age = launch - emission;
    if (age < 0 || age > 3.2 || age < 0.52 !== atOpening) continue;
    const at = shipPose(time - age, emission);
    const dx = (panelOpening.x - origin.x) * at.scale;
    const dy = (panelOpening.y - origin.y) * at.scale;
    const x = at.x + dx * Math.cos(at.angle) - dy * Math.sin(at.angle);
    const y = at.y + dx * Math.sin(at.angle) + dy * Math.cos(at.angle);
    ctx.beginPath();
    ctx.ellipse(
      x - age * 53 + Math.sin(i * 2.4) * age * 12,
      y - age * 43 + Math.cos(i * 3.3) * age * 14,
      6 + age * (11 + (i % 4)),
      4 + age * (8 + (i % 3)),
      -0.25,
      0,
      Math.PI * 2,
    );
    const opacity = 0.35 * clamp(age / 0.16) * (1 - age / 3.2);
    const color = i % 3 === 0 ? '130,115,133' : '86,75,100';
    ctx.fillStyle = `rgba(${color},${opacity})`;
    ctx.fill();
  }
}

function paintPanelBlast(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  elapsed: number,
): void {
  // Expanding flame lobes leave the cavity first, followed by hot fragments.
  for (let i = 0; i < 7; i++) {
    const age = elapsed - i * 0.024;
    const life = 0.35 + (i % 3) * 0.08;
    if (age < 0 || age >= life) continue;
    const fade = 1 - age / life;
    const angle = Math.PI + (i - 3) * 0.42;
    const travel = age * (99 + (i % 3) * 36);
    const px = x + Math.cos(angle) * travel;
    const py = y + Math.sin(angle) * travel - age * 28;
    const radius = 20 + age * 94;
    const flame = ctx.createRadialGradient(px, py, 0, px, py, radius);
    flame.addColorStop(0, `rgba(255,249,195,${fade})`);
    flame.addColorStop(0.34, `rgba(255,191,42,${fade})`);
    flame.addColorStop(0.66, `rgba(245,87,19,${fade * 0.9})`);
    flame.addColorStop(1, 'rgba(193,37,9,0)');
    ctx.fillStyle = flame;
    ctx.fillRect(px - radius, py - radius, radius * 2, radius * 2);
  }
  for (let i = 0; i < 26; i++) {
    const age = elapsed - (i % 5) * 0.014;
    const life = 0.29 + (i % 7) * 0.072;
    if (age < 0 || age >= life) continue;
    const angle = Math.PI + Math.sin(i * 2.37) * 1.49;
    const speed = 84 + ((i * 31) % 167);
    const vx = Math.cos(angle) * speed;
    const vy = Math.sin(angle) * speed;
    const px = x + vx * age;
    const py = y + vy * age + 112 * age * age;
    const alpha = 1 - age / life;
    ctx.beginPath();
    ctx.moveTo(px - vx * 0.027, py - vy * 0.027);
    ctx.lineTo(px, py);
    ctx.lineWidth = i % 4 === 0 ? 2.4 : 1.4;
    ctx.strokeStyle = `rgba(255,${age < 0.2 ? 210 : 112},52,${alpha})`;
    ctx.stroke();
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

  const { origin, panelOpening, detachedPanelOffset } = anchors.ship;
  if (launch !== undefined) paintSmoke(ctx, time, launch, false);

  if (time >= 0.78) {
    const pose = shipPose(time, launch);
    ctx.save();
    ctx.translate(pose.x, pose.y);
    ctx.rotate(pose.angle);
    ctx.scale(pose.scale, pose.scale);
    ctx.translate(-origin.x, -origin.y);
    ctx.drawImage(layers.farWing, 0, 0);
    ctx.drawImage(layers.upperWing, 0, 0);
    ctx.drawImage(launch === undefined ? layers.hull : layers.openHull, 0, 0);
    ctx.drawImage(layers.nearWing, 0, 0);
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

      paintPanelBlast(ctx, panelOpening.x, panelOpening.y, launch);
    }
    ctx.restore();
  }

  if (launch !== undefined && launch >= 0.23)
    paintSmoke(ctx, time, launch, true);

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
