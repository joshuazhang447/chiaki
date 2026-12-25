import * as T from 'three';

const SHADOWS_ON_LAND = new URLSearchParams(location.search).has('shadows');

export function createWorld({
  box,
  names: tagBox,
  data,
  places,
  still: calm,
  model,
  view,
  onmove,
  onslow,
  taken,
}) {
  const D2R = Math.PI / 180,
    HALF = Math.tan(17 * D2R),
    WW = 2 * Math.PI * 330,
    clamp = (v, a, b) => Math.min(b, Math.max(a, v)),
    mix = (a, b, k) => a + (b - a) * k,
    wrap16 = (n) => (n << 16) >> 16;
  const phone = matchMedia('(pointer: coarse)').matches,
    few = (navigator.deviceMemory || 8) <= 3,
    NEAR = 13,
    KEEP = phone ? 26 : 70;
  let FULL = few ? 110 : phone ? 185 : 235,
    lite = false;
  const gl = new T.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
  gl.setPixelRatio(Math.min(devicePixelRatio || 1, phone ? 2 : 1.75));
  gl.shadowMap.enabled = !few;
  gl.shadowMap.type = T.PCFShadowMap;
  gl.shadowMap.autoUpdate = false;
  box.prepend(gl.domElement);
  gl.domElement.setAttribute('aria-hidden', 'true');
  gl.domElement.className = 'c3';
  gl.domElement.style.display = '';
  const scene = new T.Scene(),
    cam = new T.PerspectiveCamera(34, 1, 1, 9000);
  scene.background = new T.Color('#AFD3D7');
  const mat = new T.MeshLambertMaterial({
      vertexColors: true,
      flatShading: true,
      side: T.DoubleSide,
    }),
    sea = new T.Mesh(
      new T.PlaneGeometry(9000, 9000),
      new T.MeshLambertMaterial({ color: '#A8C9CD' }),
    );
  sea.receiveShadow = true;
  scene.add(sea);
  scene.add(new T.HemisphereLight('#E9F2FF', '#BCC8D4', 2.15));
  const sun = new T.DirectionalLight('#FFF9F0', 2.55);
  sun.castShadow = !few;
  sun.shadow.mapSize.setScalar(phone ? 2048 : 4096);
  sun.shadow.radius = 3;
  scene.add(sun, sun.target);

  const M4 = new T.Matrix4();
  function unpack(info, raw, alone = () => false) {
    const all = [...info.meshes, ...info.protos],
      sum = (l, i, k = 1) => l.reduce((s, m) => s + m[i] * k, 0),
      nv = sum(all, 1),
      ni = sum(all, 2, 3),
      nc = sum(info.protos, 3),
      st = info.step,
      g72 = info.grow || 200;
    let at = 0;
    const two = (n) => {
      const a = new Int32Array(n),
        lo = at,
        hi = at + n;
      at += 2 * n;
      for (let i = 0; i < n; i++) {
        const z = raw[lo + i] | (raw[hi + i] << 8);
        a[i] = (z >>> 1) ^ -(z & 1);
      }
      return a;
    };
    const X = two(nv),
      Y = two(nv),
      Z = two(nv),
      C = two(nv),
      I = two(ni),
      PX = two(nc),
      PY = two(nc),
      PZ = two(nc),
      TURN = raw.subarray(at, at + nc),
      BIG = raw.subarray(at + nc, at + 2 * nc),
      pal = info.colours.map((h) => new T.Color('#' + h)),
      out = [],
      still = [],
      reach = info.box ? Math.max(info.box[2] - info.box[0], info.box[3] - info.box[1]) : 0;
    let v0 = 0,
      i0 = 0,
      c0 = 0,
      px = 0,
      py = 0,
      pz = 0;
    for (const [name, v, t, copies, fit] of all) {
      const [ox, oy, oz, sx, sz] = fit || [0, 0, 0, st, st];
      const pos = new Float32Array(v * 3),
        rgb = new Float32Array(v * 3),
        idx = new Uint32Array(t * 3);
      let x = 0,
        y = 0,
        z = 0,
        c = 0,
        top = -1;
      for (let i = 0; i < v; i++) {
        x = wrap16(x + X[v0 + i]);
        y = wrap16(y + Y[v0 + i]);
        z = wrap16(z + Z[v0 + i]);
        c += C[v0 + i];
        pos[i * 3] = ox + x * sx;
        pos[i * 3 + 1] = oy + y * sx;
        pos[i * 3 + 2] = oz + z * sz;
        pal[c].toArray(rgb, i * 3);
      }
      for (let i = 0; i < t * 3; i++) {
        const k = top + 1 - I[i0 + i];
        idx[i] = k;
        if (k > top) top = k;
      }
      v0 += v;
      i0 += t * 3;
      const where = [];
      for (let i = 0; i < (copies || 0); i++, c0++) {
        px = wrap16(px + PX[c0]);
        py = wrap16(py + PY[c0]);
        pz = wrap16(pz + PZ[c0]);
        const a = (TURN[c0] / 128) * Math.PI,
          k = BIG[c0] / g72,
          s = Math.sin(a) * k,
          o = Math.cos(a) * k;
        where.push([o, -s, 0, px * st, s, o, 0, py * st, 0, 0, k, pz * st, 0, 0, 0, 1]);
      }
      if (copies > 5) {
        const g = shape(pos, rgb, idx),
          cells = new Map();
        for (const w of where) {
          const c = reach < 260 ? 0 : Math.floor(w[3] / 130) * 999 + Math.floor(w[7] / 130);
          cells.has(c) ? cells.get(c).push(w) : cells.set(c, [w]);
        }
        for (const c of cells.values()) {
          const m = new T.InstancedMesh(g, mat, c.length);
          c.forEach((w, i) => m.setMatrixAt(i, M4.set(...w)));
          m.computeBoundingSphere();
          out.push(finish(m, name));
        }
      } else if (copies)
        for (const w of where) {
          const p = new Float32Array(pos.length);
          for (let i = 0; i < v; i++) {
            const a = pos[i * 3],
              b = pos[i * 3 + 1],
              q = pos[i * 3 + 2];
            p[i * 3] = w[0] * a + w[1] * b + w[3];
            p[i * 3 + 1] = w[4] * a + w[5] * b + w[7];
            p[i * 3 + 2] = w[10] * q + w[11];
          }
          still.push([p, rgb, idx]);
        }
      else if (alone(name) || name === 'coast lines')
        out.push(finish(new T.Mesh(shape(pos, rgb, idx), mat), name));
      else still.push([pos, rgb, idx]);
    }
    if (still.length) {
      const n = still.reduce((s, q) => s + q[0].length, 0),
        m = still.reduce((s, q) => s + q[2].length, 0),
        P = new Float32Array(n),
        Q = new Float32Array(n),
        J = new Uint32Array(m);
      let a = 0,
        b = 0;
      for (const [p, q, j] of still) {
        P.set(p, a);
        Q.set(q, a);
        for (let i = 0; i < j.length; i++) J[b + i] = j[i] + a / 3;
        a += p.length;
        b += j.length;
      }
      out.push(finish(new T.Mesh(shape(P, Q, J), mat), 'land'));
    }
    return out;
  }
  const shape = (pos, rgb, idx) => {
    const g = new T.BufferGeometry();
    g.setAttribute('position', new T.BufferAttribute(pos, 3));
    g.setAttribute('color', new T.BufferAttribute(rgb, 3));
    g.setIndex(new T.BufferAttribute(idx, 1));
    g.computeBoundingSphere();
    return g;
  };
  const finish = (m, name) => {
    m.name = name;
    m.castShadow = name !== 'coast lines';
    m.receiveShadow = SHADOWS_ON_LAND;
    return m;
  };

  const { q: Q, colours, lands, lines } = data.world,
    BIN = data.bin,
    half = BIN.length / 2,
    C3 = colours.map((h) => new T.Color('#' + h)),
    SNOW = new T.Color('#FBFCFA'),
    GREEN = ['#54806A', '#86AB72', '#5C9468', '#93AB66', '#EFE6D4'].map((c) => new T.Color(c)),
    ROOF = new T.Color('#B0614C');
  function raise(o) {
    let at = o.at;
    const n = () => {
        const z = BIN[at] | (BIN[half + at] << 8);
        at++;
        return (z >>> 1) ^ -(z & 1);
      },
      pos = [],
      rgb = [],
      idx = [];
    let x = 0,
      y = 0,
      base = [];
    const v = (a, b, c, k) => (pos.push(a, b, c), rgb.push(k.r, k.g, k.b), pos.length / 3 - 1),
      ring = () => {
        const p = [],
          m = n();
        for (let i = 0; i < m; i++) {
          x = wrap16(x + n());
          y = wrap16(y + n());
          p.push(new T.Vector2(x / Q, y / Q));
        }
        return p;
      };
    for (let l = n(), k = 0; k < l; k++) {
      const z0 = n() / 100,
        z1 = n() / 100,
        top = C3[n()],
        side = C3[n()],
        R = [];
      for (let i = n(); i > 0; i--) R.push(ring());
      if (z0 === 0) base.push(...R);
      R.forEach((r, i) => {
        if (T.ShapeUtils.isClockWise(r) === (i === 0)) r.reverse();
      });
      const flat = R.flat(),
        f = T.ShapeUtils.triangulateShape(R[0], R.slice(1)),
        s = pos.length / 3;
      for (const p of flat) v(p.x, p.y, z1, top);
      for (const t of f) idx.push(s + t[0], s + t[1], s + t[2]);
      for (const r of R) {
        const s = pos.length / 3,
          m = r.length;
        for (const p of r) {
          v(p.x, p.y, z0, side);
          v(p.x, p.y, z1, side);
        }
        for (let i = 0; i < m; i++) {
          const a = s + 2 * i,
            b = s + 2 * ((i + 1) % m);
          idx.push(a, b, b + 1, a, b + 1, a + 1);
        }
      }
    }
    const edge = [];
    for (let i = n(); i > 0; i--) edge.push(ring());
    for (let i = n(); i > 0; i--) {
      const cx = n() / Q,
        cy = n() / Q,
        z = n() / 100,
        R = n() / 100,
        H = n() / 100,
        a = C3[n()],
        b = C3[n()],
        white = n(),
        s = pos.length / 3,
        w = (k) => 0.88 + 0.24 * Math.abs(Math.sin(cx * 3.1 + cy * 1.7 + k * 2.3));
      for (let k = 0; k < 8; k++) {
        const t = (k * Math.PI) / 4 + cx,
          c = Math.cos(t) * R * w(k),
          d = Math.sin(t) * R * w(k),
          e = 0.46 + 0.1 * Math.sin(k * 2 + cy);
        v(cx + c, cy + d, z, k % 2 ? a : b);
        v(cx + c * e, cy + d * e, z + H * (1 - e) * (k % 2 ? 1.05 : 0.88), k % 2 ? a : b);
      }
      const tip = v(cx, cy, z + H, white ? SNOW : b);
      for (let k = 0; k < 8; k++) {
        const p = s + 2 * k,
          q = s + 2 * ((k + 1) % 8);
        idx.push(p, q, q + 1, p, q + 1, p + 1, white ? tip : p + 1, q + 1, tip);
        if (white) idx.splice(-3, 3);
      }
      if (white) {
        const u = pos.length / 3;
        for (let k = 0; k < 8; k++) {
          const j = (s + 2 * k + 1) * 3;
          v(pos[j], pos[j + 1], pos[j + 2], SNOW);
        }
        for (let k = 0; k < 8; k++) idx.push(u + k, u + ((k + 1) % 8), tip);
      }
    }
    x = y = 0;
    for (let i = n(); i > 0; i--) {
      x = wrap16(x + n());
      y = wrap16(y + n());
      const z = n() / 100,
        kind = n(),
        k = n() / 20,
        X = x / Q,
        Y = y / Q,
        c = GREEN[kind],
        s = pos.length / 3;
      if (kind === 4) {
        const w = 0.34 * k,
          h = 0.34 * k;
        for (const e of [0, h])
          for (const [a, b] of [
            [-w, -w * 0.8],
            [w, -w * 0.8],
            [w, w * 0.8],
            [-w, w * 0.8],
          ])
            v(X + a, Y + b, z + e, c);
        const q = pos.length / 3;
        for (const [a, b] of [
          [-w, -w * 0.8],
          [w, -w * 0.8],
          [w, w * 0.8],
          [-w, w * 0.8],
        ])
          v(X + a * 1.15, Y + b * 1.2, z + h, ROOF);
        const t = v(X, Y, z + h * 1.9, ROOF);
        for (let i = 0; i < 4; i++) {
          const j = (i + 1) % 4;
          idx.push(s + i, s + j, s + 4 + j, s + i, s + 4 + j, s + 4 + i, q + i, q + j, t);
        }
        continue;
      }
      const low = kind ? 0.3 * k : 0.1 * k,
        r = (kind ? 0.3 : 0.27) * k,
        m = 5;
      for (let i = 0; i < m; i++) {
        const a = (i * 2 * Math.PI) / m + X;
        v(X + Math.cos(a) * r, Y + Math.sin(a) * r, z + (kind ? 0.55 * k : low), c);
      }
      const t = v(X, Y, z + (kind ? 0.92 : 1.02) * k, c),
        u = kind ? v(X, Y, z + low * 0.6, c) : 0;
      for (let i = 0; i < m; i++) {
        const j = (i + 1) % m;
        idx.push(s + i, s + j, t);
        if (kind) idx.push(s + j, s + i, u);
      }
    }
    return [
      shape(new Float32Array(pos), new Float32Array(rgb), new Uint32Array(idx)),
      edge.length ? edge : base,
    ];
  }
  const area = (r) => {
    let s = 0;
    for (let i = 0, j = r.length - 1; i < r.length; j = i++)
      s += r[j][0] * r[i][1] - r[i][0] * r[j][1];
    return Math.abs(s);
  };
  const L = lands.map((o) => {
      const [geo, edge] = raise(o),
        g = new T.Group(),
        far = finish(new T.Mesh(geo, mat), 'far'),
        s = o.s,
        [px, py] = o.p;
      g.scale.setScalar(s);
      g.add(far);
      scene.add(g);
      const rings = edge.map((r) => r.map((p) => [px + p.x * s, py + p.y * s])),
        main = rings.reduce((a, b) => (area(b) > area(a) ? b : a)),
        span = (l, k) => [Math.min(...l.map((p) => p[k])), Math.max(...l.map((p) => p[k]))],
        [ax, bx] = span(main, 0),
        [ay, by] = span(main, 1),
        b = o.b;
      return {
        code: o.c,
        of: o.c.match(/^far (\w{3})/)?.[1] || o.c,
        o,
        g,
        far,
        heroes: [],
        x: px,
        y: py,
        z: o.z || 0,
        rings,
        c: o.l || [(ax + bx) / 2, (ay + by) / 2],
        b: [px + b[0] * s, py + b[1] * s, px + b[2] * s, py + b[3] * s],
        view: (o.f || b).map((v, k) => (k % 2 ? py : px) + v * s),
        own: places[o.c],
        full: null,
        state: 0,
        used: 0,
      };
    }),
    byCode = Object.fromEntries(L.map((l) => [l.code, l]));

  const line = (paths, colour, opacity, wide, closed) => {
    const pos = [],
      off = [],
      idx = [];
    for (const p of paths) {
      const n = p.length,
        s = pos.length / 3;
      for (let i = 0; i < n; i++) {
        const a = p[closed ? (i + n - 1) % n : Math.max(i - 1, 0)],
          b = p[i],
          c = p[closed ? (i + 1) % n : Math.min(i + 1, n - 1)];
        let ux = c[0] - a[0],
          uy = c[1] - a[1];
        const d = Math.hypot(ux, uy) || 1;
        for (const e of [-1, 1]) {
          pos.push(b[0], b[1], 0);
          off.push((-uy / d) * e, (ux / d) * e);
        }
      }
      for (let i = 0; i < (closed ? n : n - 1); i++) {
        const a = s + 2 * i,
          b = s + 2 * ((i + 1) % n);
        idx.push(a, b, b + 1, a, b + 1, a + 1);
      }
    }
    const g = new T.BufferGeometry();
    g.setAttribute('position', new T.BufferAttribute(new Float32Array(pos), 3));
    g.setAttribute('off', new T.BufferAttribute(new Float32Array(off), 2));
    g.setIndex(idx);
    const m = new T.Mesh(
      g,
      new T.ShaderMaterial({
        uniforms: {
          w: { value: 1 },
          pull: { value: 0.8 },
          c: { value: new T.Color(colour).convertLinearToSRGB() },
          o: { value: opacity },
        },
        vertexShader:
          'attribute vec2 off; uniform float w, pull; void main() { vec4 p = modelViewMatrix * vec4(position.xy + off * w, position.z, 1.); p.xyz *= 1. - pull / length(p.xyz); gl_Position = projectionMatrix * p; }',
        fragmentShader:
          'uniform vec3 c; uniform float o; void main() { gl_FragColor = vec4(c, o); }',
        transparent: true,
        side: T.DoubleSide,
        depthWrite: false,
      }),
    );
    m.frustumCulled = false;
    m.wide = wide;
    m.renderOrder = opacity < 1 ? 1 : 2;
    return m;
  };
  const borders = lines.map((r) => {
      let x = 0,
        y = 0;
      const p = [];
      for (let i = 0; i < r.length; i += 2) {
        x += r[i];
        y += r[i + 1];
        p.push([x / 10, y / 10]);
      }
      return p;
    }),
    fence = [-1, 0, 1].map(() => null);
  fence[0] = line(borders, '#FBFCFA', 0.8, 0.75);
  for (const k of [1, 2]) {
    fence[k] = new T.Mesh(fence[0].geometry, fence[0].material);
    fence[k].frustumCulled = false;
  }
  scene.add(...fence);

  data.hero
    .then((raw) => {
      for (const l of L)
        if (l.o.h) {
          const h = l.o.h;
          for (const m of unpack(
            { ...h, protos: h.protos || [] },
            raw.subarray(h.at, h.at + h.n),
            (n) => h.far.includes(n),
          )) {
            if (!h.far.includes(m.name)) continue;
            const bb = new T.Box3().setFromBufferAttribute(m.geometry.attributes.position),
              z = bb.max.z - bb.min.z,
              y = bb.max.y - bb.min.y;
            m.frustumCulled = false;
            l.g.add(m);
            HERO.push({
              l,
              m,
              s: h.spots[m.name],
              wide: Math.max(bb.max.x - bb.min.x, y, z * 0.8),
              high: z,
              deep: y,
              shown: 0,
              want: 0,
              rank: ((FAME.indexOf(l.code) + 99) % 99) + h.far.indexOf(m.name) * 60,
            });
          }
        }
      HERO.sort((a, b) => a.rank - b.rank);
      wake();
    })
    .catch(() => {});
  const FAME = [
    'EGY',
    'FRA',
    'CHN',
    'IND',
    'USA',
    'BRA',
    'AUS',
    'JPN',
    'RUS',
    'PER',
    'ITA',
    'KHM',
    'TZA',
    'MEX',
    'GRC',
    'ZAF',
    'ARE',
    'TUR',
    'CAN',
    'NPL',
    'MDG',
    'MNG',
    'KOR',
    'TWN',
    'IDN',
    'MAR',
    'ISL',
    'ARG',
    'NZL',
    'ETH',
    'UZB',
    'MLI',
    'VNM',
    'NOR',
    'ESP',
    'KAZ',
    'NGA',
    'COD',
    'ZMB',
    'NAM',
    'DZA',
    'IRN',
    'UKR',
    'MYS',
    'CUB',
    'PAN',
    'SDN',
  ];
  const HERO = [];

  const now = { ...view },
    to = { ...view };
  let far = 1600,
    W = 1,
    H = 1;
  const lean = (d) =>
    (d < 180
      ? mix(30, 60, clamp(Math.log(d / NEAR) / Math.log(180 / NEAR), 0, 1))
      : mix(60, 70, clamp(Math.log(d / 180) / Math.log(9), 0, 1))) * D2R;
  const place = () => {
    const a = lean(now.d),
      z = mix(0.6, gz, clamp((NEAR - now.d) / 9, 0, 1));
    floor.constant = -z;
    cam.position.set(
      now.x,
      now.y - Math.cos(a) * now.d,
      Math.sin(a) * now.d + z - 0.6 * clamp(now.d / NEAR, 0, 1),
    );
    cam.lookAt(now.x, now.y, z);
    cam.near = now.d * 0.12;
    cam.far = now.d * 6 + 300;
    cam.updateProjectionMatrix();
    cam.updateMatrixWorld();
  };
  const floor = new T.Plane(new T.Vector3(0, 0, 1), -0.6),
    ray = new T.Raycaster(),
    hit = new T.Vector3(),
    v3 = new T.Vector3();
  const ground = (px, py) => {
    place();
    ray.setFromCamera(new T.Vector2((px / W) * 2 - 1, 1 - (py / H) * 2), cam);
    return ray.ray.intersectPlane(floor, hit) ? { x: hit.x, y: hit.y } : null;
  };
  let least = NEAR,
    gz = 0.6;
  const tiny = () =>
    L.reduce((b, l) => {
      if (l.o.s > 0.45) return b;
      const w = Math.max(l.b[2] - l.b[0], l.b[3] - l.b[1]),
        d = Math.hypot(near(l.c[0]) - to.x, l.c[1] - to.y) / w;
      return d < 1.6 && (!b || d < b[1]) ? [l, d] : b;
    }, null);
  const limit = () => {
    const t = L && tiny();
    least = t ? clamp(17 * t[0].o.s, 1.2, NEAR) : NEAR;
    if (t) gz = t[0].z + 0.82 * t[0].o.s;
    to.d = clamp(to.d, least, far);
    const e = to.d * HALF;
    to.y = clamp(to.y, Math.min(-470 + e * 0.8, 160), Math.max(790 - e * 0.8, 160));
  };
  function zoom(f, px = W / 2, py = H / 2) {
    const d = clamp(to.d * f, least, far),
      keep = { ...now },
      p = (Object.assign(now, to), ground(px, py));
    Object.assign(now, { x: to.x, y: to.y, d });
    const q = ground(px, py);
    Object.assign(now, keep);
    if (p && q && Math.abs(p.x - q.x) < WW) {
      to.x += p.x - q.x;
      to.y += p.y - q.y;
    }
    to.d = d;
    limit();
    wake();
  }
  const near = (x) => now.x + ((((x - now.x) % WW) + WW * 1.5) % WW) - WW / 2;
  let seen = [0, 0, 1, 1];
  const inView = (b) => {
    const w = b[2] - b[0],
      cx = near((b[0] + b[2]) / 2);
    return cx + w / 2 > seen[0] && cx - w / 2 < seen[2] && b[3] > seen[1] && b[1] < seen[3];
  };

  let busy = 0;
  const queue = [];
  function want() {
    const close = now.d < FULL * 1.15;
    if (close)
      for (const l of L)
        if (!l.state && l.o.m && inView(l.b)) {
          l.state = 1;
          queue.push(l);
        }
    for (const l of L)
      if (l.full) {
        if (inView(l.b)) l.used = performance.now();
      }
    const have = L.filter((l) => l.full);
    if (have.length > KEEP)
      for (const l of have.sort((a, b) => a.used - b.used).slice(0, have.length - KEEP))
        if (!inView(l.b)) {
          l.g.remove(l.full);
          l.full.traverse((m) => {
            m.geometry?.dispose();
            m.dispose?.();
          });
          l.tags?.forEach((n) => {
            n.e.remove();
            N.splice(N.indexOf(n), 1);
          });
          l.full = l.tags = null;
          l.state = 0;
        }
    while (busy < 3 && queue.length) {
      const l = queue.shift();
      if (!inView(l.b)) {
        l.state = 0;
        continue;
      }
      busy++;
      model(l.code)
        .then(
          ([info, raw]) => {
            l.full = new T.Group();
            l.full.add(...unpack(info, raw));
            l.g.add(l.full);
            l.used = performance.now();
            l.state = 2;
            l.tags = info.labels.map(([t, x, y, z, n]) =>
              tag(
                t,
                '',
                () => [near(l.x + x * l.g.scale.x), l.y + y * l.g.scale.x, l.z + z * l.g.scale.x],
                0,
                n * l.g.scale.x * clamp(Math.max(l.b[2] - l.b[0], l.b[3] - l.b[1]) / 150, 1, 1.8),
                l.code,
              ),
            );
            shade = 0;
          },
          () => {
            l.state = 3;
          },
        )
        .finally(() => {
          busy--;
          wake();
        });
    }
  }

  const N = [];
  const tag = (t, c, p, a, b, code, first = 0) => {
    const e = document.createElement('span');
    e.textContent = t;
    if (c) e.className = c;
    tagBox.append(e);
    const n = { e, p, a, b, code, first, w: 0, on: 0 };
    N.push(n);
    return n;
  };
  for (const l of [...L]
    .filter((l) => l.own)
    .sort(
      (a, b) => (b.b[2] - b.b[0]) * (b.b[3] - b.b[1]) - (a.b[2] - a.b[0]) * (a.b[3] - a.b[1]),
    )) {
    const c = l.c,
      big = Math.max(l.b[2] - l.b[0], l.b[3] - l.b[1]);
    tag(
      l.own.name,
      'land',
      () => [near(c[0]), c[1], l.o.s < 0.45 ? l.z + l.o.s : 1],
      big < 26 ? 0 : Math.min(big * 0.5, 100),
      big < 26 ? 400 : big * 17,
      l.code,
      1,
    ).tall = l.b[3] - l.b[1];
  }
  let ring = null;
  function tags(room) {
    const used = [...room, ...taken()];
    for (const n of N) {
      const p = n.p(),
        dist = now.d;
      let on = dist <= n.b && dist > n.a && (n.first || dist < FULL * 1.1);
      if (!on && !n.on) continue;
      if (on) {
        n.w ||= n.e.offsetWidth;
        n.h ||= n.e.offsetHeight;
        v3.set(...p).project(cam);
        const x = ((v3.x + 1) / 2) * W - n.w / 2,
          y = ((1 - v3.y) / 2) * H - n.h - (n.first ? -n.h / 2 : 6),
          fits = (q) =>
            x > 4 &&
            q > 6 &&
            x + n.w < W - 4 &&
            q + n.h < H - 6 &&
            !used.some(
              (u) => x - 5 < u[2] && x + n.w + 5 > u[0] && q - 3 < u[3] && q + n.h + 3 > u[1],
            );
        on = false;
        if (v3.z < 1)
          for (const o of n.first && dist > FULL ? [n.o || 0, 0, 32, -32, 52] : [0])
            if ((!o || Math.abs(o) < 20 + ((n.tall / (2 * HALF * now.d)) * H) / 2) && fits(y + o)) {
              on = true;
              n.o = o;
              n.e.style.transform = `translate(${x.toFixed(1)}px,${(y + o).toFixed(1)}px)`;
              used.push([x - 5, y + o - 3, x + n.w + 5, y + o + n.h + 3]);
              break;
            }
      }
      if (on !== n.on) {
        n.on = on;
        n.e.classList.toggle('on', on);
      }
    }
  }

  function heroes(dt) {
    const tall = 2 * HALF * now.d,
      k = clamp(Math.log(now.d / FULL) / Math.log(1600 / FULL), 0, 1),
      size = Math.min(1, (W / H) * 1.7) * tall * mix(0.03, 0.078, k ** 0.7),
      used = [],
      tip = -Math.max(0, lean(now.d) - 38 * D2R) * Math.min(1, k * 4);
    let moving = false;
    for (const h of HERO) {
      const s = h.l.g.scale.x,
        x = near(h.l.x + h.s[0] * s),
        y = h.l.y + h.s[1] * s,
        up = Math.max(1, size / (h.wide * s));
      let on = !(h.l.full && now.d < FULL) && inView([x - 4, y - 4, x + 4, y + 4]);
      if (on) {
        v3.set(x, y, 0.8).project(cam);
        const px = ((v3.x + 1) / 2) * W,
          py = ((1 - v3.y) / 2) * H,
          r = (((h.wide * s * up) / tall) * H) / 2,
          t = ((h.high * s * up) / tall) * H * 0.7,
          q = [px - r, py - Math.max(r * 0.8, t), px + r, py + r * 0.7];
        on =
          now.d < FULL * 1.15 ||
          !used.some((u) => q[0] < u[2] && q[2] > u[0] && q[1] < u[3] && q[3] > u[1]);
        if (on) used.push(q);
      }
      h.want = on ? 1 : 0;
      if (h.shown !== h.want) {
        h.shown = calm ? h.want : clamp(h.shown + (h.want - h.shown > 0 ? dt : -dt) * 5, 0, 1);
        moving = true;
      }
      const f = up * (h.shown * (2 - h.shown));
      h.m.visible = f > 0.01;
      h.m.scale.setScalar(Math.max(f, 0.001));
      const cs = Math.cos(tip),
        sn = Math.sin(tip),
        [a, b, c] = h.s;
      h.m.rotation.x = tip;
      h.m.position.set(
        a * (1 - f),
        b - f * (b * cs - c * sn),
        c - f * (b * sn + c * cs) - sn * h.deep * f * 0.5,
      );
    }
    return [moving, used];
  }
  function settle() {
    const top = ground(0, 0),
      tr = ground(W, 0),
      bl = ground(0, H),
      br = ground(W, H),
      e = 2 * HALF * now.d;
    seen = [
      Math.min(top?.x ?? -1e9, bl.x) - 2,
      Math.min(bl.y, br.y) - 2,
      Math.max(tr?.x ?? 1e9, br.x) + 2,
      Math.min(top?.y ?? 1e9, now.y + e * 2) + 2,
    ];
    const seam = seen[2] - seen[0] > WW * 0.55;
    for (const l of L) {
      l.g.position.set(near(l.x), l.y, l.z);
      const full = l.full && now.d < FULL;
      if (l.full) l.full.visible = full;
      l.far.visible = !full;
      l.g.visible = inView(l.b);
      if (seam && l.g.visible) {
        const w = l.b[2] - l.b[0],
          cx = near((l.b[0] + l.b[2]) / 2),
          side = cx < now.x ? 1 : -1,
          x = cx + side * WW,
          on = x + w / 2 > seen[0] && x - w / 2 < seen[2];
        if (on && !l.twin) {
          l.twin = l.far.clone();
          scene.add(l.twin);
          l.twin.scale.copy(l.g.scale);
        }
        if (l.twin) {
          l.twin.visible = on;
          l.twin.position.set(near(l.x) + side * WW, l.y, l.z);
        }
      } else if (l.twin) l.twin.visible = false;
    }
    sea.position.set(now.x, now.y, 0);
    const px = (2 * HALF * now.d) / H,
      turn = Math.round(now.x / WW) * WW;
    fence.forEach((f, k) => {
      f.position.set(turn + (k - 1) * WW, 0, 0.82);
      f.visible = Math.abs(now.x - f.position.x) < WW;
    });
    fence[0].material.uniforms.w.value = px * fence[0].wide;
    fence[0].material.uniforms.o.value = 0.8 * clamp((now.d - 16) / 45, 0, 1);
    fence[0].material.uniforms.pull.value = Math.min(0.3 + now.d * 0.004, now.d * 0.1);
    if (ring) {
      ring.material.uniforms.w.value = px * 1.7;
      ring.material.uniforms.pull.value = Math.min(1 + now.d * 0.006, now.d * 0.12);
      ring.position.set(near(ring.x0) - ring.x0, 0, ring.z);
    }
  }

  let shade = 0,
    sx = 0,
    sy = 0,
    sR = 0;
  const RAY = new T.Vector3(-0.74, -0.97, 1.23),
    AX = new T.Vector3().crossVectors(new T.Vector3(0, 1, 0), RAY).normalize(),
    AY = new T.Vector3().crossVectors(RAY, AX).normalize();
  function shadows(still) {
    if (few) return;
    sun.shadow.intensity = SHADOWS_ON_LAND ? 0.8 : now.d < FULL ? 0 : 1;
    if (!sun.shadow.intensity) return;
    const need = HALF * now.d * Math.max(1, W / H) * 1.25 + Math.min(8, now.d * 0.6),
      R = 1.25 ** Math.ceil(Math.log(need * 1.12) / Math.log(1.25)),
      off = Math.hypot(now.x - sx, now.y - sy);
    if (shade && R === sR && off < R * 0.1) return;
    if (shade && !still && off < R * 0.3 && performance.now() - shade < 90) return;

    const c = sun.shadow.camera,
      px = (2 * R) / sun.shadow.mapSize.x,
      p = new T.Vector3(now.x, now.y, 0),
      a = p.dot(AX),
      b = p.dot(AY);
    p.addScaledVector(AX, Math.round(a / px) * px - a).addScaledVector(
      AY,
      Math.round(b / px) * px - b,
    );
    sx = now.x;
    sy = now.y;
    sR = R;
    shade = performance.now();
    sun.target.position.copy(p);
    sun.position.copy(p).addScaledVector(RAY, R);
    Object.assign(c, { left: -R, right: R, top: R, bottom: -R, near: R * 0.05, far: R * 4 });
    c.updateProjectionMatrix();
    sun.shadow.bias = -0.0005;
    sun.shadow.normalBias = px * 0.9;
    gl.shadowMap.needsUpdate = true;
  }

  let going = 0,
    last = 0,
    dead = false,
    slow = 0,
    count = 0;
  const stats = {
    frames: 0,
    ms: 0,
    draws: () => gl.info.render.calls,
    triangles: () => gl.info.render.triangles,
    full: () => L.filter((l) => l.full).length,
    waiting: () => busy + queue.length,
  };
  function frame(t) {
    if (dead) return;
    const gap = t - last,
      dt = clamp(gap / 1000 || 0.016, 0, 0.05);
    last = t;
    const k = calm ? 1 : 1 - Math.exp(-dt * 9),
      a = performance.now();
    now.x += (to.x - now.x) * k;
    now.y += (to.y - now.y) * k;
    now.d *= (to.d / now.d) ** k;
    const rest =
      Math.hypot(to.x - now.x, to.y - now.y) < now.d * 0.0004 &&
      Math.abs(to.d / now.d - 1) < 0.0006;
    if (rest) Object.assign(now, to);
    settle();
    place();
    const [growing, room] = heroes(dt);
    want();
    shadows(rest);
    gl.render(scene, cam);
    tags(room);
    stats.ms += performance.now() - a;
    stats.frames++;
    onmove?.(to.d <= least * 1.01, to.d >= far * 0.99);
    if (count++ > 20 && gap < 400) {
      slow = slow * 0.92 + gap * 0.08;
      if (slow > 70 && count > 60) {
        slow = 0;
        if (lite) {
          count = -400;
          onslow?.();
        } else {
          lite = true;
          count = -60;
          FULL *= 0.55;
          gl.setPixelRatio(1);
          sun.shadow.mapSize.setScalar(1024);
          sun.shadow.map?.dispose();
          sun.shadow.map = null;
          fit();
        }
      }
    }
    if (!rest || growing) going = requestAnimationFrame(frame);
    else going = 0;
  }
  const wake = () => {
    if (!going && !dead) {
      last = performance.now();
      going = requestAnimationFrame(frame);
    }
  };
  function fit() {
    W = box.clientWidth || 1;
    H = box.clientHeight || 1;
    gl.setSize(W, H, false);
    cam.aspect = W / H;
    const was = far;
    far = Math.min((WW * 0.93) / (2 * HALF * cam.aspect), 1180 / (2 * HALF));
    if (to.d > far || to.d > was * 0.99) to.d = far;
    limit();
    for (const n of N) n.w = n.h = 0;
    shade = 0;
    wake();
  }

  function mark(code) {
    if (ring) {
      scene.remove(ring);
      ring.geometry.dispose();
      ring.material.dispose();
      ring = null;
    }
    const l = byCode[code];
    if (l) {
      ring = line(l.rings, '#13231F', 1, 1.7, true);
      ring.x0 = l.c[0];
      ring.z = l.z + 0.5 * l.o.s;
      scene.add(ring);
    }
    wake();
  }
  const go = (x, y, d) => {
    to.x = now.x + ((((x - now.x) % WW) + WW * 1.5) % WW) - WW / 2;
    to.y = y;
    to.d = d;
    limit();
    wake();
  };
  gl.domElement.addEventListener('webglcontextlost', (e) => {
    e.preventDefault();
    dead = true;
    onslow?.(true);
  });
  fit();
  wake();
  return {
    stats,
    now,
    to,
    zoom,
    ground,
    fit,
    mark,
    wake,
    go,
    pan(dx, dy) {
      to.x += dx;
      to.y += dy;
      limit();
    },
    snap() {
      Object.assign(now, to);
      wake();
    },
    areas: L,
    stop() {
      dead = true;
      cancelAnimationFrame(going);
    },
    start() {
      dead = false;
      going = 0;
      wake();
    },
    unit: () => (2 * HALF * now.d) / H,
  };
}
