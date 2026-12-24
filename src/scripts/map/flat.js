const WORLD_WIDTH = 2 * Math.PI * 330;
const HALF_VIEW = Math.tan((17 * Math.PI) / 180);
const NEAREST = 24;
const DOT_BELOW = 11;
const SEA = '#DCE8E8';
const FADED = '#C3CEC8';
const NO_ENTRY = '#C9CFCB';
const INK = '#13231F';
const GREY = '#5C6B65';

const clamp = (value, low, high) => Math.min(high, Math.max(low, value));
const wrap = (x) => (((x % WORLD_WIDTH) + WORLD_WIDTH * 1.5) % WORLD_WIDTH) - WORLD_WIDTH / 2;

function readArea([code, land], places) {
  const path = new Path2D();
  const rings = land.p.map((steps) => {
    const points = [];
    let x = 0;
    let y = 0;
    for (let i = 0; i < steps.length; i += 2) {
      x += steps[i];
      y += steps[i + 1];
      points.push([x / land.u, y / land.u]);
    }
    points.forEach(([px, py], i) => (i ? path.lineTo(px, py) : path.moveTo(px, py)));
    path.closePath();
    return points;
  });
  const [left, bottom, right, top] = land.b;
  const of = code.match(/^far (\w{3})/)?.[1] ?? code;
  return {
    code,
    of,
    path,
    rings,
    b: land.b,
    c: land.c,
    size: Math.max(right - left, top - bottom),
    place: places[of],
    neutral: code.startsWith('neutral'),
  };
}

export function createFlatMap({ box, names, land, places, view, bandOf, onmove, still, taken }) {
  const canvas = document.createElement('canvas');
  canvas.className = 'c2';
  canvas.setAttribute('aria-hidden', 'true');
  box.prepend(canvas);
  const pen = canvas.getContext('2d');
  const css = getComputedStyle(document.documentElement);
  const colours = ['--safe', '--watch', '--later', '--soon'].map((name) =>
    css.getPropertyValue(name).trim(),
  );

  const areas = Object.entries(land).map((entry) => readArea(entry, places));
  const countries = areas.filter((area) => places[area.code]).sort((a, b) => b.size - a.size);
  const labels = countries.map((area) => {
    const element = document.createElement('span');
    element.className = 'land';
    element.textContent = area.place.name;
    names.append(element);
    return { area, element, width: 0, height: 0, on: false };
  });

  const now = { ...view };
  const to = { ...view };
  let bands = bandOf;
  let width = 1;
  let height = 1;
  let ratio = 1;
  let farthest = 1600;
  let only = null;
  let picked = null;
  let request = 0;
  let last = 0;
  let stopped = false;

  const unit = () => (2 * HALF_VIEW * now.d) / height;
  const fillOf = (area) => {
    if (!area.place) return NO_ENTRY;
    const band = bands(area.of);
    return only !== null && band !== only ? FADED : colours[band];
  };

  function limit() {
    to.d = clamp(to.d, NEAREST, farthest);
    const half = to.d * HALF_VIEW * 0.8;
    to.y = clamp(to.y, Math.min(-470 + half, 160), Math.max(790 - half, 160));
  }

  function ground(px, py) {
    const u = unit();
    return { x: now.x + (px - width / 2) * u, y: now.y - (py - height / 2) * u };
  }

  function zoom(factor, px = width / 2, py = height / 2) {
    const d = clamp(to.d * factor, NEAREST, farthest);
    const change = (2 * HALF_VIEW * (to.d - d)) / height;
    to.x += (px - width / 2) * change;
    to.y -= (py - height / 2) * change;
    to.d = d;
    limit();
    wake();
  }

  function drawAreas(shift, seen, u) {
    for (const area of areas) {
      const [left, bottom, right, top] = area.b;
      if (right + shift < seen.left || left + shift > seen.right) continue;
      if (top < seen.bottom || bottom > seen.top) continue;
      pen.fillStyle = fillOf(area);
      pen.fill(area.path, 'evenodd');
      pen.strokeStyle = area.neutral ? GREY : '#fff';
      pen.lineWidth = 1.1 * u;
      pen.setLineDash(area.neutral ? [4 * u, 3 * u] : []);
      pen.stroke(area.path);
      pen.setLineDash([]);
    }
  }

  function drawDots(shift, seen, u) {
    for (const area of countries) {
      const x = area.c[0] + shift;
      if (area.size / u >= DOT_BELOW || x <= seen.left || x >= seen.right) continue;
      pen.beginPath();
      pen.arc(area.c[0], area.c[1], 5 * u, 0, 7);
      pen.fillStyle = fillOf(area);
      pen.fill();
      pen.strokeStyle = '#fff';
      pen.lineWidth = 1.4 * u;
      pen.stroke();
    }
  }

  function drawPicked(u) {
    const area = areas.find(({ code }) => code === picked);
    if (!area) return;
    pen.strokeStyle = INK;
    pen.lineWidth = 3 * u;
    if (area.size / u >= DOT_BELOW) return pen.stroke(area.path);
    pen.beginPath();
    pen.arc(area.c[0], area.c[1], 7 * u, 0, 7);
    pen.stroke();
  }

  function placeLabels(u) {
    const used = taken();
    for (const label of labels) {
      const { area, element } = label;
      const small = area.size / u < DOT_BELOW;
      label.width ||= element.offsetWidth;
      let on =
        (area.size / u > 58 && label.width < (area.size / u) * 1.5) ||
        (now.d < 330 && small) ||
        area.code === picked;
      if (only !== null && bands(area.code) !== only) on = false;
      if (on) {
        label.height ||= element.offsetHeight;
        const x = wrap(area.c[0] - now.x) / u + width / 2 - label.width / 2;
        const lift = small ? label.height + 9 : label.height / 2;
        const y = height / 2 - (area.c[1] - now.y) / u - lift;
        const right = x + label.width + 3;
        const bottom = y + label.height + 2;
        on =
          x > 4 &&
          y > 4 &&
          right < width - 4 &&
          bottom < height - 4 &&
          !used.some((r) => x - 3 < r[2] && right > r[0] && y - 2 < r[3] && bottom > r[1]);
        if (on) {
          used.push([x - 3, y - 2, right, bottom]);
          element.style.transform = `translate(${x.toFixed(1)}px,${y.toFixed(1)}px)`;
        }
      }
      if (on !== label.on) {
        label.on = on;
        element.classList.toggle('on', on);
      }
    }
  }

  function draw() {
    const u = unit();
    const scale = ratio / u;
    const seen = {
      left: now.x - (width / 2) * u,
      right: now.x + (width / 2) * u,
      bottom: now.y - (height / 2) * u,
      top: now.y + (height / 2) * u,
    };
    pen.setTransform(1, 0, 0, 1, 0, 0);
    pen.fillStyle = SEA;
    pen.fillRect(0, 0, canvas.width, canvas.height);
    for (const turn of [-1, 0, 1]) {
      const shift = (turn + Math.round(now.x / WORLD_WIDTH)) * WORLD_WIDTH;
      const x = canvas.width / 2 - (now.x - shift) * scale;
      pen.setTransform(scale, 0, 0, -scale, x, canvas.height / 2 + now.y * scale);
      pen.lineJoin = 'round';
      drawAreas(shift, seen, u);
      drawDots(shift, seen, u);
      drawPicked(u);
    }
    placeLabels(u);
  }

  function frame(time) {
    if (stopped) return;
    const seconds = Math.min(0.05, (time - last) / 1000 || 0.016);
    last = time;
    const share = still ? 1 : 1 - Math.exp(-seconds * 10);
    now.x += (to.x - now.x) * share;
    now.y += (to.y - now.y) * share;
    now.d *= (to.d / now.d) ** share;
    const arrived =
      Math.hypot(to.x - now.x, to.y - now.y) < now.d * 0.0004 &&
      Math.abs(to.d / now.d - 1) < 0.0006;
    if (arrived) Object.assign(now, to);
    draw();
    onmove(to.d <= NEAREST * 1.01, to.d >= farthest * 0.99);
    request = arrived ? 0 : requestAnimationFrame(frame);
  }

  function wake() {
    if (request || stopped) return;
    last = performance.now();
    request = requestAnimationFrame(frame);
  }

  function fit() {
    width = box.clientWidth || 1;
    height = box.clientHeight || 1;
    ratio = Math.min(devicePixelRatio || 1, 2);
    canvas.width = width * ratio;
    canvas.height = height * ratio;
    const before = farthest;
    farthest = Math.min(
      (WORLD_WIDTH * 0.97) / ((2 * HALF_VIEW * width) / height),
      1240 / (2 * HALF_VIEW),
    );
    if (to.d > farthest || to.d > before * 0.99) to.d = farthest;
    limit();
    for (const label of labels) label.width = label.height = 0;
    wake();
  }

  fit();

  return {
    now,
    to,
    areas,
    zoom,
    ground,
    fit,
    wake,
    unit,
    go(x, y, d) {
      to.x = now.x + wrap(x - now.x);
      to.y = y;
      to.d = d;
      limit();
      wake();
    },
    pan(dx, dy) {
      to.x += dx;
      to.y += dy;
      limit();
    },
    snap() {
      Object.assign(now, to);
      wake();
    },
    mark(code) {
      picked = code;
      wake();
    },
    colour(nextBands, nextOnly) {
      bands = nextBands;
      only = nextOnly;
      wake();
    },
    start() {
      stopped = false;
      request = 0;
      wake();
    },
    stop() {
      stopped = true;
      cancelAnimationFrame(request);
    },
  };
}
