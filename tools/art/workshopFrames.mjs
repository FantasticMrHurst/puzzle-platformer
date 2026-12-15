/* global document, Image */
import { Buffer } from 'node:buffer';
import { URL } from 'node:url';
import { readFile, writeFile } from 'node:fs/promises';
import { chromium } from '@playwright/test';

const source = new URL(
  '../../src/assets/tutorial/city/works/workshop.png',
  import.meta.url,
);
const directory = new URL(
  '../../src/assets/tutorial/workshop/',
  import.meta.url,
);
const layout = {
  valve: { x: 235, y: 196, width: 64, height: 41 },
  fitting: { x: 326, y: 220, width: 58, height: 61 },
  carrier: { x: 438, y: 202, width: 75, height: 52 },
  furnace: { x: 164, y: 198, width: 24, height: 31 },
  tubes: { x: 360, y: 190, width: 72, height: 37 },
};
const framesPerSecond = 20;
const frameCount = framesPerSecond * 6;

const browser = await chromium.launch();
try {
  const page = await browser.newPage();
  const original = await readFile(source, { encoding: 'base64' });
  const sheets = await page.evaluate(
    async ({ original, layout, framesPerSecond, frameCount }) => {
      const hut = new Image();
      hut.src = 'data:image/png;base64,' + original;
      await hut.decode();
      const work = document.createElement('canvas');
      work.width = hut.width;
      work.height = hut.height;
      const ctx = work.getContext('2d', { willReadFrequently: true });
      ctx.imageSmoothingEnabled = false;
      const round = Math.round;
      const clamp = (n) => Math.max(0, Math.min(1, n));
      const smooth = (n) => {
        const u = clamp(n);
        return u * u * (3 - 2 * u);
      };
      const stroke = (points, color, width) => {
        ctx.beginPath();
        points.forEach(([x, y], i) =>
          ctx[i ? 'lineTo' : 'moveTo'](round(x), round(y)),
        );
        ctx.strokeStyle = color;
        ctx.lineWidth = width;
        ctx.lineCap = 'square';
        ctx.lineJoin = 'bevel';
        ctx.stroke();
      };
      const shape = (points) => {
        ctx.beginPath();
        points.forEach(([x, y], i) => ctx[i ? 'lineTo' : 'moveTo'](x, y));
        ctx.closePath();
      };
      const cutout = (corners, render) => {
        ctx.save();
        shape(corners);
        ctx.clip();
        render();
        ctx.restore();
      };
      const plate = (x, y, w, h, color) => {
        ctx.fillStyle = color;
        ctx.fillRect(round(x), round(y), round(w), round(h));
      };
      const patch = (corners, dx, dy) =>
        cutout(corners, () => ctx.drawImage(hut, dx, dy));

      function valve(t) {
        const turn = smooth((t - 0.35) / 1.03) - smooth((t - 1.65) / 0.55);
        const grip = smooth((t - 0.08) / 0.28) - smooth((t - 2.12) / 0.36);
        if (grip < 0.02) return;
        patch(
          [
            [246, 217],
            [259, 222],
            [267, 214],
            [274, 214],
            [271, 226],
            [258, 228],
            [247, 226],
          ],
          0,
          -19,
        );
        const angle = turn * 0.75;
        cutout(
          [
            [267, 207],
            [277, 203],
            [286, 209],
            [287, 219],
            [279, 228],
            [269, 224],
          ],
          () => {
            ctx.save();
            ctx.translate(277, 216);
            ctx.rotate(angle);
            ctx.drawImage(hut, -277, -216);
            ctx.restore();
          },
        );
        const hand = [268 + 4 * turn, 216 + 8 * turn];
        const arm = [[245, 218], [254, 223 + 3 * turn], hand];
        stroke(arm, '#242040', 8);
        stroke(arm, '#564f89', 5);
        stroke(
          [
            [247, 217],
            [254, 221 + 3 * turn],
            [hand[0], hand[1] - 1],
          ],
          '#8488bd',
          2,
        );
        plate(hand[0] - 2, hand[1] - 2, 5, 4, '#8082b6');
      }

      function fitting(t) {
        const swing = (start) =>
          smooth((t - start) / 0.33) - smooth((t - start - 0.34) / 0.14);
        const action = Math.max(swing(1.45), swing(2.06));
        const engaged = smooth((t - 1.24) / 0.16) - smooth((t - 2.67) / 0.22);
        if (engaged < 0.02) return;
        patch(
          [
            [350, 256],
            [359, 254],
            [367, 253],
            [367, 261],
            [357, 266],
            [351, 267],
          ],
          0,
          -11,
        );
        const elbow = [344 + action * 2, 261 - action * 8];
        const hand = [358 - action * 2, 259 - action * 17];
        stroke([[337, 252], elbow, hand], '#352333', 8);
        stroke([[337, 252], elbow, hand], '#c29985', 5);
        stroke([elbow, hand], '#d8b7a3', 2);
        plate(hand[0] - 2, hand[1] - 2, 5, 5, '#766a9b');
        const head = [365 - action * 6, 267 - action * 37];
        stroke([hand, head], '#683b28', 3);
        stroke(
          [
            [head[0] - 4, head[1] - 2],
            [head[0] + 4, head[1] + 1],
          ],
          '#362e46',
          6,
        );
        stroke(
          [
            [head[0] - 4, head[1] - 3],
            [head[0] + 3, head[1]],
          ],
          '#e4c19b',
          2,
        );
        for (const time of [1.93, 2.54]) {
          const age = t - time;
          if (age < 0 || age > 0.19) continue;
          ctx.globalAlpha = 1 - age / 0.19;
          plate(368 + age * 31, 266 - age * 44, 2, 2, '#ffd480');
          plate(370 + age * 42, 269 - age * 17, 1, 1, '#fff2b3');
          ctx.globalAlpha = 1;
        }
      }

      const canister = [
        [461, 224],
        [488, 222],
        [493, 220],
        [499, 225],
        [501, 233],
        [496, 240],
        [481, 242],
        [460, 241],
        [455, 238],
        [455, 231],
      ];
      function carrier(t) {
        const lift = smooth((t - 3.03) / 0.67) - smooth((t - 4.77) / 0.6);
        if (lift < 0.01) return;
        patch(
          [
            [458, 223],
            [490, 221],
            [500, 223],
            [502, 242],
            [463, 245],
            [451, 241],
            [451, 230],
          ],
          0,
          -26,
        );
        const tip =
          0.13 * (smooth((t - 3.93) / 0.4) - smooth((t - 4.46) / 0.31));
        const rise = round(lift * 11);
        const shift = round(lift * 3);
        const hand = [464 + shift, 240 - rise];
        stroke(
          [[452, 225], [452 + shift, 233 - rise * 0.38], hand],
          '#262243',
          9,
        );
        stroke(
          [[452, 225], [452 + shift, 233 - rise * 0.38], hand],
          '#626aa9',
          6,
        );
        ctx.save();
        ctx.translate(477 + shift, 232 - rise);
        ctx.rotate(-tip);
        ctx.translate(-477, -232);
        cutout(canister, () => ctx.drawImage(hut, 0, 0));
        ctx.restore();
        plate(hand[0] - 3, hand[1] - 2, 6, 4, '#777dbd');
        plate(490 + shift, 239 - rise, 5, 3, '#454d9b');
      }

      function furnace(t) {
        for (let i = 0; i < 5; i++) {
          const u = ((t + i * 0.38) % 1.5) / 1.5;
          ctx.globalAlpha = Math.sin(Math.PI * u) * 0.78;
          plate(
            171 + i * 2 + Math.sin(u * 5 + i) * 3,
            225 - 19 * u,
            1,
            1,
            '#ffe08b',
          );
        }
        ctx.globalAlpha = 1;
      }
      function tubes(t) {
        for (const [index, x] of [372, 396, 420].entries()) {
          cutout(
            [
              [x - 8, 192],
              [x + 8, 192],
              [x + 8, 224],
              [x - 8, 224],
            ],
            () => {
              for (let i = 0; i < 4; i++) {
                const u = ((t + 0.31 * i + 0.25 * index) % 1.5) / 1.5;
                const bx = x + (i - 1.5) * 3 + Math.sin(8 * u + i) * 2;
                const by = 223 - u * 33;
                ctx.globalAlpha = Math.sin(Math.PI * u) * 0.66;
                plate(bx, by, 2, 2, '#bcfff3');
                plate(bx, by + 1, 1, 1, '#466aa5');
              }
            },
          );
        }
        ctx.globalAlpha = 1;
      }

      const draw = { valve, fitting, carrier, furnace, tubes };
      const result = {};
      const columns = 12;
      for (const [name, { x, y, width, height }] of Object.entries(layout)) {
        const sheet = document.createElement('canvas');
        sheet.width = width * columns;
        sheet.height = height * Math.ceil(frameCount / columns);
        const output = sheet.getContext('2d');
        ctx.clearRect(0, 0, work.width, work.height);
        ctx.drawImage(hut, 0, 0);
        const originalPixels = ctx.getImageData(x, y, width, height).data;
        for (let frame = 0; frame < frameCount; frame++) {
          ctx.clearRect(0, 0, work.width, work.height);
          ctx.drawImage(hut, 0, 0);
          draw[name](frame / framesPerSecond);
          const changed = ctx.getImageData(x, y, width, height);
          for (let pixel = 0; pixel < changed.data.length; pixel += 4) {
            if (
              changed.data[pixel] === originalPixels[pixel] &&
              changed.data[pixel + 1] === originalPixels[pixel + 1] &&
              changed.data[pixel + 2] === originalPixels[pixel + 2] &&
              changed.data[pixel + 3] === originalPixels[pixel + 3]
            ) {
              changed.data.fill(0, pixel, pixel + 4);
            }
          }
          output.putImageData(
            changed,
            (frame % columns) * width,
            Math.floor(frame / columns) * height,
          );
        }
        result[name] = sheet.toDataURL().split(',')[1];
      }
      return result;
    },
    { original, layout, framesPerSecond, frameCount },
  );

  await Promise.all(
    Object.entries(sheets).map(([name, png]) =>
      writeFile(new URL(name + '.png', directory), Buffer.from(png, 'base64')),
    ),
  );
  await writeFile(
    new URL('clips.json', directory),
    JSON.stringify({ framesPerSecond, frameCount, layout }, null, 2) + '\n',
  );
} finally {
  await browser.close();
}
