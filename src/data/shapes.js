import { readFileSync } from 'node:fs';

const MAP_RADIUS = 330;
const MAP_CENTRE = 150;
const RAD = Math.PI / 180;
const SILHOUETTE = 200;
const SPECK = 0.04;

const land = JSON.parse(readFileSync('public/map/land.json', 'utf8'));
const smallShapes = JSON.parse(readFileSync('src/data/small-shapes.json', 'utf8'));

function toDegrees(x, y) {
  const lat = 2.5 * (Math.atan(Math.exp((0.8 * y) / MAP_RADIUS)) - Math.PI / 4);
  return [x / MAP_RADIUS / RAD + MAP_CENTRE, lat / RAD];
}

function ringsOf({ p, u }) {
  return p.map((steps) => {
    const ring = [];
    let x = 0;
    let y = 0;
    for (let i = 0; i < steps.length; i += 2) {
      x += steps[i];
      y += steps[i + 1];
      ring.push(toDegrees(x / u, y / u));
    }
    return ring;
  });
}

const rings = Object.fromEntries(Object.entries(land).map(([code, area]) => [code, ringsOf(area)]));

const centreOf = (code) => toDegrees(...land[code].c);

function around([lon0, lat0]) {
  const sin0 = Math.sin(lat0 * RAD);
  const cos0 = Math.cos(lat0 * RAD);
  return ([lon, lat]) => {
    const turn = (lon - lon0) * RAD;
    const sin = Math.sin(lat * RAD);
    const cos = Math.cos(lat * RAD);
    const k = Math.sqrt(2 / Math.max(1e-6, 1 + sin0 * sin + cos0 * cos * Math.cos(turn)));
    return [k * cos * Math.sin(turn), -k * (cos0 * sin - sin0 * cos * Math.cos(turn))];
  };
}

function equalEarth(lon0) {
  return ([lon, lat]) => {
    const t = Math.asin((Math.sqrt(3) / 2) * Math.sin(lat * RAD));
    const t2 = t * t;
    const t6 = t2 * t2 * t2;
    const slope = 1.340264 - 0.243318 * t2 + t6 * (0.006251 + 0.034164 * t2);
    const x = ((lon - lon0) * RAD * Math.cos(t) * 2) / (Math.sqrt(3) * slope);
    return [x, -t * (1.340264 - 0.081106 * t2 + t6 * (0.000893 + 0.003796 * t2))];
  };
}

function boundsOf(points) {
  const xs = points.map(([x]) => x);
  const ys = points.map(([, y]) => y);
  return [Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys)];
}

const sizeOf = ([left, top, right, bottom]) => Math.max(right - left, bottom - top);

function apart(a, b) {
  const x = Math.max(0, a[0] - b[2], b[0] - a[2]);
  const y = Math.max(0, a[1] - b[3], b[1] - a[3]);
  return Math.hypot(x, y);
}

function simplify(points, tolerance) {
  const keep = new Uint8Array(points.length);
  const stack = [[0, points.length - 1]];
  keep[0] = keep[points.length - 1] = 1;
  while (stack.length) {
    const [from, to] = stack.pop();
    const [ax, ay] = points[from];
    const dx = points[to][0] - ax;
    const dy = points[to][1] - ay;
    const length = Math.hypot(dx, dy);
    let far = tolerance;
    let at = -1;
    for (let i = from + 1; i < to; i++) {
      const px = points[i][0] - ax;
      const py = points[i][1] - ay;
      const off = length > 1e-9 ? Math.abs(px * dy - py * dx) / length : Math.hypot(px, py);
      if (off > far) {
        far = off;
        at = i;
      }
    }
    if (at < 0) continue;
    keep[at] = 1;
    stack.push([from, at], [at, to]);
  }
  return points.filter((_, i) => keep[i]);
}

function pathOf(points, tolerance) {
  const kept = simplify(points, tolerance);
  if (kept.length < 3) return '';
  let last = [0, 0];
  const steps = kept.map(([x, y], i) => {
    const now = [Math.round(x * 2), Math.round(y * 2)];
    const step = [(now[0] - last[0]) / 2, (now[1] - last[1]) / 2];
    last = now;
    return `${i ? (i === 1 ? 'l' : ' ') : 'M'}${step[0]}${step[1] < 0 ? '' : ' '}${step[1]}`;
  });
  return `${steps.join('')}z`;
}

const scaled = (points, scale, left = 0, top = 0) =>
  points.map(([x, y]) => [(x - left) * scale, (y - top) * scale]);

function mainPart(code) {
  const parts = (smallShapes[code] ?? rings[code]).map((ring) => ({ ring, box: boundsOf(ring) }));
  const main = parts.reduce((a, b) => (sizeOf(b.box) > sizeOf(a.box) ? b : a));
  const reach = sizeOf(main.box) * 0.55;
  const near = parts.filter(({ box }) => apart(box, main.box) <= reach);
  const [left, bottom, right, top] = boundsOf(near.flatMap(({ ring }) => ring));
  const project = around([(left + right) / 2, (bottom + top) / 2]);
  return near.map(({ ring }) => ring.map(project));
}

function unitedStates() {
  const within = (test) => rings.USA.filter((ring) => ring.every(test));
  const alaska = within(([lon, lat]) => lon < 235 && lat > 50);
  const hawaii = within(([, lat]) => lat < 24);
  const states = within(([lon, lat]) => lon > 234 && lat > 24);
  const place = (parts, centre, scale, dx, dy) =>
    parts.map((ring) => ring.map(around(centre)).map(([x, y]) => [x * scale + dx, y * scale + dy]));
  return [
    ...place(states, [264, 38], 1, 0, 0),
    ...place(alaska, [208, 64], 0.36, -0.285, 0.215),
    ...place(hawaii, [202.5, 20.5], 1, -0.13, 0.245),
  ];
}

export function silhouette(code, size = SILHOUETTE, tolerance = 0.5) {
  const parts = code === 'USA' ? unitedStates() : mainPart(code);
  const biggest = Math.max(...parts.map((part) => sizeOf(boundsOf(part))));
  const box = boundsOf(parts.filter((part) => sizeOf(boundsOf(part)) > biggest * SPECK).flat());
  const scale = size / sizeOf(box);
  const width = Math.ceil((box[2] - box[0]) * scale);
  const height = Math.ceil((box[3] - box[1]) * scale);
  const drawn = parts
    .map((part) => scaled(part, scale, box[0], box[1]))
    .filter((part) => sizeOf(boundsOf(part)) > tolerance)
    .map((part) => pathOf(part, tolerance));
  return { width, height, path: drawn.join('') };
}

function draw(codes, project, frame, tolerance) {
  const [left, top, width, height] = frame;
  return codes
    .flatMap((code) => rings[code])
    .map((ring) => ring.map(project))
    .filter((points) => {
      const box = boundsOf(points);
      if (box[2] < left || box[0] > left + width) return false;
      return box[3] > top && box[1] < top + height && sizeOf(box) > tolerance * 2;
    })
    .map((points) => pathOf(points, tolerance))
    .join('');
}

const nearTo = (code, [lon0, lat0]) => {
  const [lon, lat] = centreOf(code);
  return Math.abs(((lon - lon0 + 540) % 360) - 180) < 85 && Math.abs(lat - lat0) < 75;
};

export function region({ centre, span, ratio, shown, within, labels, curved = false }) {
  const flat = curved ? around(centre) : equalEarth(centre[0]);
  const middle = flat(centre);
  const size = 1000;
  const scale = size / span;
  const project = (point) => {
    const [x, y] = flat(point);
    return [(x - middle[0]) * scale + size / 2, (y - middle[1]) * scale + size / ratio / 2];
  };
  const frame = [0, 0, size, size / ratio];
  const others = (within ?? Object.keys(land).filter((code) => nearTo(code, centre))).filter(
    (code) => !shown.includes(code),
  );
  return {
    width: size,
    height: Math.round(size / ratio),
    others: draw(others, project, frame, 1.1),
    shown: draw(shown, project, frame, 1.1),
    dots: labels
      .filter(({ dot }) => dot)
      .map(({ dot }) => project(centreOf(dot)).map((value) => Math.round(value))),
    labels: labels.map(({ name, at }) => {
      const [x, y] = project(typeof at === 'string' ? centreOf(at) : at);
      return { name, x: (x / size) * 100, y: ((y * ratio) / size) * 100 };
    }),
  };
}

export function world(groupOf) {
  const width = 1000;
  const project = equalEarth(MAP_CENTRE);
  const [left, top, right, bottom] = boundsOf(Object.values(rings).flat(2).map(project));
  const scale = width / (right - left + 0.06);
  const onPage = (point) => {
    const [x, y] = project(point);
    return [(x - left + 0.03) * scale, (y - top + 0.03) * scale];
  };
  const height = Math.round((bottom - top + 0.06) * scale);
  const frame = [0, 0, width, height];
  const groups = {};
  const dots = [];
  for (const code of Object.keys(land)) {
    const country = code.match(/^far (\w{3})/)?.[1] ?? code;
    const group = groupOf(country) ?? 'none';
    (groups[group] ??= []).push(code);
    const box = boundsOf(rings[code].flat().map(onPage));
    if (group === 'none' || country !== code || sizeOf(box) > 7) continue;
    const [x, y] = onPage(centreOf(code));
    dots.push({ group, x: Math.round(x * 10) / 10, y: Math.round(y * 10) / 10 });
  }
  return {
    width,
    height,
    dots,
    groups: Object.entries(groups).map(([group, codes]) => ({
      group,
      path: draw(codes, onPage, frame, 0.9),
    })),
  };
}
