/**
 * Draw the homepage landscape as a line engraving and save it as public/landscape.webp.
 * The file holds ink coverage only. CSS uses it as a mask, so each theme sets the colour.
 * Everything is seeded, so the same code always draws the same picture. sharp comes with Next.js.
 */
import sharp from "sharp";

const SCALE = 2; // Drawn larger, then reduced for smooth edges.
const width = 1880;
const height = 836;
const W = width * SCALE;
const H = height * SCALE;

const clamp = (value, low = 0, high = 1) => Math.min(high, Math.max(low, value));
const mix = (a, b, t) => a + (b - a) * t;
const smooth = (from, to, value) => {
  const t = clamp((value - from) / (to - from));
  return t * t * (3 - 2 * t);
};

function hash(x, y) {
  let n = (Math.imul(x, 374761393) + Math.imul(y, 668265263)) | 0;
  n = Math.imul(n ^ (n >>> 13), 1274126177);
  return ((n ^ (n >>> 16)) >>> 0) / 4294967296;
}

function noise(x, y) {
  const column = Math.floor(x), row = Math.floor(y);
  const u = x - column, v = y - row;
  const s = u * u * u * (u * (u * 6 - 15) + 10), t = v * v * v * (v * (v * 6 - 15) + 10);
  return mix(
    mix(hash(column, row), hash(column + 1, row), s),
    mix(hash(column, row + 1), hash(column + 1, row + 1), s),
    t,
  );
}

function layered(x, y, octaves, amplitude, shrink, stretch, shape) {
  let total = 0, frequency = 1;
  for (let octave = 0; octave < octaves; octave++) {
    total += amplitude * shape(noise(x * frequency + 31.7 * octave, y * frequency + 11.1 * octave));
    frequency *= stretch;
    amplitude *= shrink;
  }
  return total;
}
const rolling = (x, y, octaves) => layered(x, y, octaves, 0.5, 0.5, 2.03, (n) => n);
const ridged = (x, y) => layered(x, y, 4, 0.55, 0.45, 2.07, (n) => (1 - Math.abs(2 * n - 1)) ** 2);

// The scene, in metres: a camera above the water, looking towards hills on the right.
const camera = 46, horizon = 0.5 * H, focal = 1.15 * H, centre = 0.4 * W;
const peaks = [ // x, distance, height, radius
  [150, 520, 74, 150], [330, 640, 128, 210], [560, 800, 205, 290], [900, 900, 262, 380],
  [420, 1500, 250, 420], [980, 1700, 420, 620], [1650, 2000, 560, 800],
  [150, 2900, 330, 620], [900, 3400, 640, 950], [2100, 3700, 820, 1300],
];

function elevation(x, z) {
  const bentX = x + 70 * (rolling(x * 0.004, z * 0.004, 3) - 0.45);
  const bentZ = z + 90 * (rolling(x * 0.004 + 40, z * 0.004, 3) - 0.45);
  let highest = -14;
  for (const [peakX, peakZ, peakHeight, radius] of peaks) {
    const distance = Math.hypot(bentX - peakX, (bentZ - peakZ) * 0.9) / radius;
    if (distance >= 1.9) continue;
    const relief = 0.62 + 0.62 * ridged((x / radius) * 1.25 + peakX, (z / radius) * 1.25 + peakZ);
    highest = Math.max(highest, -14 + (peakHeight + 14) * Math.exp(-1.5 * distance * distance) * relief);
  }
  return highest;
}

// Walk away from the camera, recording how far off the land is at each pixel.
const depth = new Float32Array(W * H);
const skyline = new Float32Array(W).fill(H);
const previousY = new Float32Array(W).fill(H);
let previousZ = 90;
for (let z = 90; z < 5200; z *= 1.0022) {
  for (let px = 0; px < W; px++) {
    const land = Math.max(-0.01, elevation(((px - centre) / focal) * z, z));
    const y = horizon + (focal * (camera - land)) / z;
    if (y < skyline[px]) {
      if (land > 0) {
        for (let py = Math.max(0, Math.ceil(y)); py < Math.min(H, Math.ceil(skyline[px])); py++) {
          depth[py * W + px] = mix(previousZ, z, clamp((previousY[px] - py) / (previousY[px] - y || 1)));
        }
      }
      skyline[px] = y;
    }
    previousY[px] = y;
  }
  previousZ = z;
}

/** Whether a point is inked, for lines one unit apart that fill `share` of the gap. */
const hatch = (position, share) => Math.abs(position - Math.floor(position) - 0.5) * 2 > 1 - share;

const pitch = 5.4 * SCALE;
const sun = { x: 0.4 * W, y: horizon - 0.185 * H, r: 0.088 * H };

function inkLand(px, py, z) {
  const x = ((px - centre) / focal) * z, step = Math.max(1.5, z * 0.004);
  const lift = (focal * elevation(x, z)) / z;
  const slopeX = (elevation(x + step, z) - elevation(x - step, z)) / (2 * step);
  const slopeZ = (elevation(x, z - step) - elevation(x, z + step)) / (2 * step);
  const light = clamp((0.8 * slopeX + 0.55 + 0.1 * slopeZ) / Math.hypot(slopeX, 1, slopeZ));
  const haze = smooth(700, 3400, z);
  const near = clamp(1 - 1.12 * light);
  const shade = mix(near, 0.1 + near * 0.42, haze);
  const wobble = 2.2 * SCALE * (rolling((px / SCALE) * 0.02, (py / SCALE) * 0.02, 2) - 0.4);
  // Lines follow the height of the land, so they wrap around each hill.
  if (hatch((lift - 0.55 * (py - horizon) + wobble) / (pitch * mix(1.5, 1.15, haze)), clamp(0.12 + shade * 0.8, 0.1, 0.88))) return true;
  return shade > 0.5 && hatch((px + 0.55 * lift) / (pitch * 1.3), clamp((shade - 0.5) * 1.3, 0, 0.6));
}

function inkSea(px, py, presence) {
  const near = (py - horizon) / (H - horizon), position = near ** 0.62 * 58, row = Math.floor(position);
  const dashes = noise((px / SCALE) * mix(0.03, 0.0065, Math.sqrt(near)) + 91.7 * row, row * 7.3);
  const glint = Math.exp(-(((px - sun.x) / (sun.r * (0.75 + 2.1 * near))) ** 2)) * (0.4 + noise((px / SCALE) * 0.03, row * 3.1));
  return Math.abs(position - row - 0.5) * 2 < clamp((dashes - mix(0.66, 0.3, presence)) * 0.95 - 0.62 * glint, 0, 0.42);
}

function inkSky(px, py, presence) {
  const distance = Math.hypot(px - sun.x, py - sun.y);
  if (Math.abs(distance - sun.r) < 0.8 * SCALE) return true;
  if (distance < sun.r) return hatch(py / (pitch * 1.15), clamp(((py - sun.y + 0.35 * sun.r) / sun.r) * 0.3, 0, 0.34));
  const cloud = smooth(0.5, 0.66, rolling((px / SCALE) * 0.0036 + 5, (py / SCALE) * 0.017 + 2.6, 4));
  const band = cloud * smooth(0.02 * H, 0.14 * H, py) * smooth(horizon, horizon * 0.8, py) * presence;
  return hatch(py / (pitch * 1.15), clamp(band * 0.42 - 0.03, 0, 0.36));
}

const ink = new Uint8Array(W * H);
for (let py = 0; py < H; py++) {
  for (let px = 0; px < W; px++) {
    const z = depth[py * W + px];
    const presence = smooth(0.03, 0.36, px / W); // Thins out on the left, where the text sits.
    ink[py * W + px] = z ? inkLand(px, py, z) : py >= horizon ? inkSea(px, py, presence) : inkSky(px, py, presence);
  }
}

/** A tapering curved stroke. A clear halo goes down first, so nearer strokes stand in front. */
function stroke(startX, startY, endX, endY, bendX, bendY, radius, halo = 0) {
  const steps = Math.ceil(Math.hypot(endX - startX, endY - startY) / 0.8);
  for (const value of halo ? [0, 1] : [1]) {
    for (let step = 0; step <= steps; step++) {
      const t = step / steps, a = (1 - t) ** 2, b = 2 * t * (1 - t), c = t * t;
      const x = a * startX + b * bendX + c * endX, y = a * startY + b * bendY + c * endY;
      const r = radius * (1 - t * 0.85) + (value ? 0 : halo);
      for (let py = Math.max(0, Math.floor(y - r)); py <= Math.min(H - 1, y + r); py++) {
        for (let px = Math.max(0, Math.floor(x - r)); px <= Math.min(W - 1, x + r); px++) {
          if ((px - x) ** 2 + (py - y) ** 2 <= r * r) ink[py * W + px] = value;
        }
      }
    }
  }
}

// A grassy bank in the foreground.
const bank = (px) => H * (1.1 - 0.4 * smooth(0.4, 1.02, px / W) + 0.022 * Math.sin((px / W) * 23) + 0.05 * (rolling((px / W) * 7, 3.3, 3) - 0.45));
for (let px = 0; px < W; px++) {
  for (let py = Math.ceil(bank(px)); py < H; py++) {
    const texture = 9 * SCALE * rolling((px / SCALE) * 0.02, (py / SCALE) * 0.02, 2);
    ink[py * W + px] = hatch((py + 0.175 * px + texture) / (pitch * 1.1), clamp(0.25 + ((py - bank(px)) / (0.3 * H)) * 0.8, 0, 0.7));
  }
}
Array.from({ length: 5200 }, (_, seed) => {
  const x = W * (0.4 + 0.62 * hash(seed, 1));
  return { seed, x, y: bank(x) + 0.34 * H * hash(seed, 2) ** 1.3 };
}).filter(({ y }) => y < H * 1.08).sort((a, b) => a.y - b.y).forEach(({ seed, x, y }) => {
  const near = clamp((y - bank(x)) / (0.3 * H));
  const length = SCALE * mix(12, 46, near) * (0.6 + 0.8 * hash(seed, 3));
  const lean = (0.3 + 0.5 * (hash(seed, 4) - 0.35) + 0.25 * (noise((x / W) * 14, 2) - 0.5)) * length;
  stroke(x, y, x + lean, y - length, x + lean * 0.15, y - length * 0.65, SCALE * mix(0.8, 1.7, near), SCALE * mix(0.7, 1.3, near));
});

// Birds: across, down, wingspan.
for (const [across, down, span] of [[0.52, 0.15, 26], [0.565, 0.21, 17], [0.62, 0.11, 15]]) {
  const x = across * W, y = down * H, wing = span * SCALE;
  stroke(x, y, x - wing, y - wing * 0.3, x - wing * 0.45, y - wing * 0.62, SCALE * 1.7);
  stroke(x, y, x + wing, y - wing * 0.42, x + wing * 0.4, y - wing * 0.66, SCALE * 1.7);
}

const pixels = Buffer.alloc(W * H * 4);
ink.forEach((value, index) => { pixels[index * 4 + 3] = value * 255; });
const drawing = await sharp(pixels, { raw: { width: W, height: H, channels: 4 } }).resize(width, height).png().toBuffer();
const { size } = await sharp(drawing).webp({ quality: 1, alphaQuality: 45, effort: 6 }).toFile("public/landscape.webp");
console.log(`Updated public/landscape.webp (${Math.round(size / 1024)} kB)`);
