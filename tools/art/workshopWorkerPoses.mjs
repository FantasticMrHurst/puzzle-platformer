/* global document, Image */
import { Buffer } from 'node:buffer';
import process from 'node:process';
import { URL } from 'node:url';
import { readFile, writeFile } from 'node:fs/promises';
import { chromium } from '@playwright/test';

const [studyPath, cleanPath, browserChannel] = process.argv.slice(2);
if (!studyPath || !cleanPath) {
  throw new Error(
    'Usage: node tools/art/workshopWorkerPoses.mjs <pose study PNG> <clean hut PNG> [msedge]',
  );
}
const directory = new URL(
  '../../src/assets/tutorial/workshop/',
  import.meta.url,
);
const placement = {
  valve: { x: 221, y: 180, width: 74, height: 105 },
  fitting: { x: 302, y: 221, width: 82, height: 65 },
  carrier: { x: 425, y: 193, width: 76, height: 93 },
};

const browser = await chromium.launch(
  browserChannel ? { channel: browserChannel } : {},
);
try {
  const page = await browser.newPage();
  const [study, clean] = await Promise.all(
    [studyPath, cleanPath].map((path) => readFile(path, 'base64')),
  );
  const assets = await page.evaluate(
    async ({ study, clean, placement }) => {
      async function load(data) {
        const img = new Image();
        img.src = 'data:image/png;base64,' + data;
        await img.decode();
        return img;
      }

      function canvas(width, height) {
        const image = document.createElement('canvas');
        image.width = width;
        image.height = height;
        return image.getContext('2d');
      }

      const [source, hut] = await Promise.all([load(study), load(clean)]);
      const studyContext = canvas(source.width, source.height);
      studyContext.drawImage(source, 0, 0);
      const pixels = studyContext.getImageData(
        0,
        0,
        source.width,
        source.height,
      ).data;
      const encode = (context) => context.canvas.toDataURL().split(',')[1];

      // The center of the valve, the kneeling boot and the carrier's stance
      // anchor the artwork in hut coordinates. Landmark order is consistent
      // between drawings, including the feet, knee, shoulder and the held prop.
      const plans = {
        valve: {
          anchor: [275, 216],
          scale: 0.309,
          views: [
            {
              origin: [318, 151],
              box: [150, 39, 368, 360],
              points: [
                [251, 69],
                [220, 112],
                [203, 177],
                [246, 225],
                [198, 311],
                [263, 313],
                [197, 353],
                [265, 352],
                [252, 157],
                [291, 153],
                [320, 150],
                [321, 115],
                [354, 153],
                [321, 189],
                [180, 153],
                [169, 234],
                [276, 273],
              ],
            },
            {
              origin: [728, 151],
              box: [550, 39, 780, 360],
              points: [
                [673, 70],
                [646, 112],
                [618, 176],
                [663, 223],
                [610, 311],
                [674, 313],
                [610, 353],
                [676, 352],
                [674, 152],
                [711, 128],
                [730, 150],
                [731, 115],
                [764, 153],
                [731, 189],
                [590, 153],
                [567, 234],
                [691, 273],
              ],
            },
            {
              origin: [1136, 151],
              box: [961, 39, 1187, 360],
              points: [
                [1083, 70],
                [1053, 112],
                [1031, 176],
                [1072, 225],
                [1020, 311],
                [1082, 313],
                [1017, 353],
                [1084, 352],
                [1071, 164],
                [1113, 153],
                [1136, 150],
                [1138, 115],
                [1173, 153],
                [1138, 189],
                [1000, 153],
                [975, 234],
                [1100, 273],
              ],
            },
          ],
          cues: [
            [0, 0],
            [0.7, 0],
            [1.25, 1],
            [1.52, 1],
            [2.04, 2],
            [2.58, 2],
            [3.05, 0],
            [6, 0],
          ],
        },
        fitting: {
          anchor: [356, 282],
          scale: 0.245,
          views: [
            {
              origin: [273, 670],
              box: [106, 444, 369, 672],
              points: [
                [245, 472],
                [178, 512],
                [211, 573],
                [268, 585],
                [309, 554],
                [180, 605],
                [224, 635],
                [143, 652],
                [214, 668],
                [262, 665],
                [328, 578],
                [328, 668],
              ],
            },
            {
              origin: [682, 669],
              box: [512, 446, 772, 671],
              points: [
                [647, 474],
                [585, 511],
                [623, 558],
                [690, 535],
                [724, 488],
                [585, 605],
                [630, 635],
                [545, 652],
                [620, 667],
                [669, 664],
                [725, 578],
                [725, 668],
              ],
            },
            {
              origin: [1093, 669],
              box: [927, 453, 1190, 672],
              points: [
                [1066, 482],
                [1003, 515],
                [1041, 564],
                [1101, 571],
                [1148, 558],
                [1001, 608],
                [1043, 635],
                [962, 651],
                [1037, 668],
                [1080, 665],
                [1148, 578],
                [1148, 668],
              ],
            },
          ],
          cues: [
            [0, 0],
            [1.45, 0],
            [1.88, 1],
            [1.98, 1],
            [2.13, 2],
            [2.3, 2],
            [2.64, 0],
            [3.18, 0],
            [3.57, 1],
            [3.67, 1],
            [3.82, 2],
            [3.98, 2],
            [4.32, 0],
            [6, 0],
          ],
        },
        carrier: {
          anchor: [464, 283],
          scale: 0.251,
          views: [
            {
              origin: [231, 1100],
              box: [120, 813, 345, 1102],
              points: [
                [255, 847],
                [221, 909],
                [196, 958],
                [196, 1007],
                [271, 1017],
                [179, 1045],
                [268, 1055],
                [178, 1089],
                [264, 1087],
                [231, 1019],
                [323, 1008],
                [268, 1008],
                [150, 994],
                [261, 940],
              ],
            },
            {
              origin: [640, 1100],
              box: [540, 777, 745, 1102],
              points: [
                [657, 813],
                [624, 871],
                [607, 929],
                [627, 983],
                [684, 1006],
                [589, 1042],
                [665, 1057],
                [591, 1089],
                [676, 1087],
                [630, 934],
                [730, 925],
                [681, 925],
                [559, 979],
                [663, 885],
              ],
            },
            {
              origin: [1054, 1100],
              box: [971, 744, 1155, 1102],
              points: [
                [1045, 782],
                [1025, 840],
                [1019, 917],
                [1022, 981],
                [1072, 987],
                [1005, 1042],
                [1080, 1057],
                [1007, 1089],
                [1091, 1087],
                [1043, 899],
                [1134, 882],
                [1091, 884],
                [993, 963],
                [1071, 847],
              ],
            },
          ],
          cues: [
            [0, 0],
            [0.4, 0],
            [1.05, 1],
            [1.68, 2],
            [2.83, 2],
            [3.44, 1],
            [4.14, 0],
            [6, 0],
          ],
        },
      };

      function cross(a, b, c) {
        return (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]);
      }

      // Triangulate the average pose once. Every output pixel samples ONE
      // aligned drawing, so the interpolation never overlays a second limb.
      function triangles(points) {
        const result = [];
        for (let a = 0; a < points.length - 2; a++) {
          for (let b = a + 1; b < points.length - 1; b++) {
            for (let c = b + 1; c < points.length; c++) {
              const [p, q, r] = [points[a], points[b], points[c]];
              const area = cross(p, q, r);
              if (Math.abs(area) < 0.01) continue;
              const u = [q[0] - p[0], q[1] - p[1]];
              const v = [r[0] - p[0], r[1] - p[1]];
              const m = (u[0] ** 2 + u[1] ** 2) / 2,
                n = (v[0] ** 2 + v[1] ** 2) / 2;
              const center = [
                p[0] + (m * v[1] - n * u[1]) / area,
                p[1] + (n * u[0] - m * v[0]) / area,
              ];
              const radius = (p[0] - center[0]) ** 2 + (p[1] - center[1]) ** 2;
              if (
                points.some(
                  (s, i) =>
                    i !== a &&
                    i !== b &&
                    i !== c &&
                    (s[0] - center[0]) ** 2 + (s[1] - center[1]) ** 2 <
                      radius - 0.0001,
                )
              )
                continue;
              result.push([a, b, c]);
            }
          }
        }
        return result;
      }
      const mix = (a, b, t) => a + (b - a) * t;
      const frames = {};
      for (const [name, plan] of Object.entries(plans)) {
        const { width, height, x, y } = placement[name];
        const { anchor, scale, views, cues } = plan;
        const frameRows = canvas(width * 12, height * 10);
        const pivot = [anchor[0] - x, anchor[1] - y];
        const boundary = [
          [-2, -2],
          [width + 3, -3],
          [width + 2, height + 3],
          [-3, height + 2],
        ];
        const points = views.map(({ origin, points }) =>
          points
            .map(([u, v]) => [
              pivot[0] + scale * (u - origin[0]),
              pivot[1] + scale * (v - origin[1]),
            ])
            .concat(boundary),
        );
        // Fix the ground contact and machine axle at one coordinate in every
        // target pose. The original landmarks still guide texture sampling.
        const locked =
          name === 'valve'
            ? [6, 7, 10, 11, 12, 13]
            : name === 'fitting'
              ? [7, 8, 9, 10, 11]
              : [7, 8];
        const target = points.map((pose) =>
          pose.map((p, i) => (locked.includes(i) ? points[0][i] : p)),
        );
        const average = target[0].map((_, i) =>
          [0, 1].map(
            (axis) =>
              target.reduce((s, p) => s + p[i][axis], 0) / target.length,
          ),
        );
        const mesh = triangles(average);
        for (let frame = 0; frame < 120; frame++) {
          const t = frame / 20;
          const end = cues.findIndex(([time]) => time > t);
          const [startAt, from] = cues[end - 1],
            [endAt, to] = cues[end];
          const phase = (t - startAt) / (endAt - startAt);
          const f = phase * phase * (3 - 2 * phase);
          const view = f < 0.5 ? from : to;
          const { origin, box } = views[view];
          const warped = target[from].map(([u, v], i) => [
            mix(u, target[to][i][0], f),
            mix(v, target[to][i][1], f),
          ]);
          const output = frameRows.createImageData(width, height);
          for (const [i, j, k] of mesh) {
            const [a, b, c] = [warped[i], warped[j], warped[k]];
            const area = cross(a, b, c);
            if (Math.abs(area) < 0.001) continue;
            const edge = (axis, fn) => fn(a[axis], b[axis], c[axis]);
            for (
              let py = Math.max(0, Math.floor(edge(1, Math.min)));
              py < Math.min(height, Math.ceil(edge(1, Math.max)));
              py++
            ) {
              for (
                let px = Math.max(0, Math.floor(edge(0, Math.min)));
                px < Math.min(width, Math.ceil(edge(0, Math.max)));
                px++
              ) {
                const p = [px + 0.5, py + 0.5];
                const u = cross(p, b, c) / area,
                  v = cross(a, p, c) / area,
                  w = 1 - u - v;
                if (Math.min(u, v, w) < 0) continue;
                const [pa, pb, pc] = [
                  points[view][i],
                  points[view][j],
                  points[view][k],
                ];
                const sx = Math.floor(
                  origin[0] +
                    (pa[0] * u + pb[0] * v + pc[0] * w - pivot[0]) / scale,
                );
                const sy = Math.floor(
                  origin[1] +
                    (pa[1] * u + pb[1] * v + pc[1] * w - pivot[1]) / scale,
                );
                if (sx < box[0] || sy < box[1] || sx >= box[2] || sy >= box[3])
                  continue;
                const input = (sy * source.width + sx) * 4;
                const [red, green, blue] = pixels.subarray(input, input + 3);
                // The study has a very dark navy matte, never used on the
                // lit sprite interiors. Remove it before the hut composite.
                if (red < 29 && green < 27 && blue < 62) continue;
                output.data.set([red, green, blue, 255], (py * width + px) * 4);
              }
            }
          }
          frameRows.putImageData(
            output,
            (frame % 12) * width,
            Math.floor(frame / 12) * height,
          );
        }
        frames[name] = encode(frameRows);
      }

      const plate = canvas(hut.width, hut.height);
      plate.drawImage(hut, 0, 0);
      // Replace the two baked fixtures with the same fixtures in the poses.
      // Sample empty wall and floor from the same height to keep the joins.
      const replace = (x, y, w, h, sx) => {
        plate.save();
        plate.beginPath();
        plate.rect(x, y, w, h);
        plate.clip();
        plate.drawImage(hut, x - sx, 0);
        plate.restore();
      };
      replace(265, 204, 22, 25, 435);
      replace(350, 241, 33, 42, 390);
      return { frames, plate: encode(plate) };
    },
    { study, clean, placement },
  );

  await Promise.all(
    Object.entries(assets.frames).map(([name, png]) =>
      writeFile(new URL(name + '.png', directory), Buffer.from(png, 'base64')),
    ),
  );
  await writeFile(
    new URL('../city/works/animated-workshop.png', directory),
    Buffer.from(assets.plate, 'base64'),
  );
  const metadata = new URL('clips.json', directory);
  const clips = JSON.parse(await readFile(metadata, 'utf8'));
  Object.assign(clips.layout, placement);
  await writeFile(metadata, JSON.stringify(clips, null, 2) + '\n');
} finally {
  await browser.close();
}
