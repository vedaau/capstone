// Rotating low-poly asteroid for the hero section.
// NOTE: I did not write this file by hand. It was generated with AI help.
// It builds a bumpy sphere out of triangles and draws it on a canvas with simple lighting.

(function () {
  const canvas = document.getElementById('asteroid');
  const ctx = canvas.getContext('2d');
  let size = 0;
  let spin = 0.6;

  // seeded random numbers, so the asteroid has the same shape on every page load
  let seed = 16;
  function rand() {
    seed |= 0; seed = seed + 0x6D2B79F5 | 0;
    let t = Math.imul(seed ^ seed >>> 15, 1 | seed);
    t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t;
    return ((t ^ t >>> 14) >>> 0) / 4294967296;
  }

  function normalize(v) {
    const len = Math.hypot(v[0], v[1], v[2]);
    return [v[0] / len, v[1] / len, v[2] / len];
  }

  // start with a 20-sided shape and split every triangle into 4, three times
  function buildAsteroid() {
    const t = (1 + Math.sqrt(5)) / 2;
    let verts = [[-1,t,0],[1,t,0],[-1,-t,0],[1,-t,0],[0,-1,t],[0,1,t],[0,-1,-t],[0,1,-t],[t,0,-1],[t,0,1],[-t,0,-1],[-t,0,1]].map(normalize);
    let faces = [[0,11,5],[0,5,1],[0,1,7],[0,7,10],[0,10,11],[1,5,9],[5,11,4],[11,10,2],[10,7,6],[7,1,8],
                 [3,9,4],[3,4,2],[3,2,6],[3,6,8],[3,8,9],[4,9,5],[2,4,11],[6,2,10],[8,6,7],[9,8,1]];

    for (let s = 0; s < 3; s++) {
      const cache = {};
      const next = [];
      const midpoint = function (a, b) {
        const key = a < b ? a + '_' + b : b + '_' + a;
        if (cache[key] === undefined) {
          const A = verts[a], B = verts[b];
          verts.push(normalize([A[0] + B[0], A[1] + B[1], A[2] + B[2]]));
          cache[key] = verts.length - 1;
        }
        return cache[key];
      };
      for (const [a, b, c] of faces) {
        const ab = midpoint(a, b), bc = midpoint(b, c), ca = midpoint(c, a);
        next.push([a, ab, ca], [b, bc, ab], [c, ca, bc], [ab, bc, ca]);
      }
      faces = next;
    }

    // lumps
    const waves = [];
    for (let i = 0; i < 7; i++) {
      const freq = 1.2 + i * 0.75;
      waves.push({
        k: normalize([rand() - 0.5, rand() - 0.5, rand() - 0.5]).map(x => x * freq),
        phase: rand() * 6.28,
        amp: 0.13 / (1 + i * 0.55)
      });
    }

    // craters
    const craters = [];
    for (let i = 0; i < 9; i++) {
      craters.push({
        center: normalize([rand() - 0.5, rand() - 0.5, rand() - 0.5]),
        radius: 0.18 + rand() * 0.3,
        depth: 0.05 + rand() * 0.08
      });
    }

    verts = verts.map(function (p) {
      let r = 1;
      for (const w of waves) {
        r += w.amp * Math.sin(w.k[0] * p[0] + w.k[1] * p[1] + w.k[2] * p[2] + w.phase);
      }
      for (const c of craters) {
        const dot = p[0] * c.center[0] + p[1] * c.center[1] + p[2] * c.center[2];
        const q = Math.acos(Math.max(-1, Math.min(1, dot))) / c.radius;
        if (q < 1) r -= c.depth * (1 - q * q);
        else if (q < 1.25) r += c.depth * 0.25 * (1 - (q - 1) / 0.25);
      }
      // stretch it so it's potato shaped instead of round
      return [p[0] * r * 1.22, p[1] * r * 0.98, p[2] * r * 0.9];
    });

    const tints = faces.map(() => 0.88 + rand() * 0.24);
    return { verts: verts, faces: faces, tints: tints };
  }

  const asteroid = buildAsteroid();
  const light = normalize([-0.55, 0.62, 0.56]);

  function resize() {
    size = canvas.clientWidth;
    canvas.width = size;
    canvas.height = size;
  }

  function draw() {
    spin += 0.0037;   // rotation speed

    // rotate every point
    const cy = Math.cos(spin), sy = Math.sin(spin);
    const cx = Math.cos(0.38), sx = Math.sin(0.38);
    const cz = Math.cos(0.22), sz = Math.sin(0.22);
    const pts = asteroid.verts.map(function (p) {
      const x = p[0] * cy + p[2] * sy;
      const z = -p[0] * sy + p[2] * cy;
      const y2 = p[1] * cx - z * sx;
      const z2 = p[1] * sx + z * cx;
      return [x * cz - y2 * sz, x * sz + y2 * cz, z2];
    });

    // keep only the triangles facing the camera and work out how bright each one is
    const visible = [];
    for (let i = 0; i < asteroid.faces.length; i++) {
      const f = asteroid.faces[i];
      const a = pts[f[0]], b = pts[f[1]], c = pts[f[2]];
      const ux = b[0] - a[0], uy = b[1] - a[1], uz = b[2] - a[2];
      const vx = c[0] - a[0], vy = c[1] - a[1], vz = c[2] - a[2];
      const nx = uy * vz - uz * vy, ny = uz * vx - ux * vz, nz = ux * vy - uy * vx;
      if (nz <= 0) continue;
      const len = Math.hypot(nx, ny, nz);
      const lit = Math.max(0, (nx * light[0] + ny * light[1] + nz * light[2]) / len);
      visible.push({ a: a, b: b, c: c, depth: a[2] + b[2] + c[2], lit: lit, shade: (0.05 + 0.95 * lit) * asteroid.tints[i] });
    }
    visible.sort((p, q) => p.depth - q.depth);

    // draw the triangles
    const scale = size * 0.33;
    const mid = size / 2;
    ctx.clearRect(0, 0, size, size);
    ctx.lineWidth = 0.8;
    for (const t of visible) {
      const r = Math.min(255, 168 * t.shade + 40 * t.lit * t.lit);
      const g = Math.min(255, 152 * t.shade + 22 * t.lit * t.lit);
      const b = Math.min(255, 146 * t.shade);
      const color = 'rgb(' + Math.floor(r) + ',' + Math.floor(g) + ',' + Math.floor(b) + ')';
      ctx.fillStyle = color;
      ctx.strokeStyle = color;
      ctx.beginPath();
      ctx.moveTo(mid + t.a[0] * scale, mid - t.a[1] * scale);
      ctx.lineTo(mid + t.b[0] * scale, mid - t.b[1] * scale);
      ctx.lineTo(mid + t.c[0] * scale, mid - t.c[1] * scale);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    }
  }

  window.addEventListener('resize', resize);
  resize();
  setInterval(draw, 16);
})();

