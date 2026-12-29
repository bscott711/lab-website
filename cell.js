// Hero illustration: a macrophage (green) wrapping a target cell (magenta),
// swept by a tilted light sheet. Everything here is generated, none of it is data.
{
  const cv = document.getElementById('cell'), g = cv.getContext('2d');
  const sv = document.getElementById('slice'), sg = sv.getContext('2d');
  const play = document.getElementById('play'), range = document.getElementById('sheet');
  const reduce = matchMedia('(prefers-reduced-motion: reduce)');

  let seed = 7;
  const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const dir = () => { const y = rnd() * 2 - 1, a = rnd() * 6.2832, r = Math.sqrt(1 - y * y); return [r * Math.cos(a), y, r * Math.sin(a)]; };
  const T = [0.86, 0.62, 0.1], TR = 0.4;                    // target centre and radius
  const TL = Math.hypot(...T), ax = T.map(v => v / TL);
  const pts = [];                                           // x, y, z, kind (0 cell, 1 target)
  const far = (p, r) => Math.hypot(p[0] - T[0], p[1] - T[1], p[2] - T[2]) > r;

  for (let i = 0; i < 9000; i++) {                          // ruffled cell surface, flat on the glass
    const [x, y, z] = dir();
    const ruf = 1 + 0.07 * Math.sin(7 * x + 3 * z) * Math.cos(6 * z - 4 * y) + 0.05 * Math.sin(13 * z + 9 * x);
    let p = [x * 0.98 * ruf, y * 0.72 * ruf, z * 0.9 * ruf];
    if (p[1] < -0.42) { const s = 1 + (-0.42 - p[1]) * 0.9; p = [p[0] * s, -0.42 - rnd() * 0.03, p[2] * s]; }
    if (far(p, TR + 0.1)) pts.push([...p, 0]);
  }
  for (let i = 0; i < 2600; i++) {                          // sparse cytoplasm, leaving out the nucleus
    const d = dir(), r = Math.cbrt(rnd()), p = [d[0] * 0.9 * r, d[1] * 0.62 * r, d[2] * 0.82 * r];
    if (p[1] > -0.42 && far(p, TR + 0.1) && Math.hypot((p[0] + 0.2) / 0.36, (p[1] + 0.05) / 0.28, p[2] / 0.34) > 1) pts.push([...p, 0]);
  }
  for (let i = 0; i < 5200; i++) {                          // the cup around the target
    const d = dir(), c = d[0] * ax[0] + d[1] * ax[1] + d[2] * ax[2];
    if (c > 0.32 + 0.12 * Math.sin(5 * Math.atan2(d[2], d[0]))) continue;
    const r = TR + 0.08 + rnd() * 0.05;
    pts.push([T[0] + d[0] * r, T[1] + d[1] * r, T[2] + d[2] * r, 0]);
  }
  for (let i = 0; i < 3400; i++) {                          // the target cell
    const d = dir(), r = TR * (i % 4 ? 1 : Math.cbrt(rnd()));
    pts.push([T[0] + d[0] * r, T[1] + d[1] * r, T[2] + d[2] * r, 1]);
  }

  const N = [Math.SQRT1_2, Math.SQRT1_2, 0];                // sheet normal: tilted 45 degrees
  const U = [Math.SQRT1_2, -Math.SQRT1_2, 0];               // in-plane axis (the other is z)
  let t = 0, last = 0, playing = !reduce.matches, seen = true, id = 0;

  const size = (c, x) => {
    const d = Math.min(devicePixelRatio || 1, 2), w = c.clientWidth, h = c.clientHeight;
    if (c.width !== Math.round(w * d) || c.height !== Math.round(h * d)) { c.width = Math.round(w * d); c.height = Math.round(h * d); }
    x.setTransform(d, 0, 0, d, 0, 0); x.globalCompositeOperation = 'source-over'; x.clearRect(0, 0, w, h);
    return [w, h];
  };

  function draw() {
    const [w, h] = size(cv, g), s = +range.value / 100 * 1.2 + 0.2, yaw = -0.45 + 0.3 * Math.sin(t * 0.25), pitch = 0.28;
    const cy = Math.cos(yaw), sy = Math.sin(yaw), cp = Math.cos(pitch), sp = Math.sin(pitch), k = Math.min(w / 2.9, h / 2.35);
    const P = p => {
      const x = p[0] * cy + p[2] * sy, z = -p[0] * sy + p[2] * cy, y = p[1] * cp - z * sp, q = p[1] * sp + z * cp, f = 4.6 / (4.6 - q);
      return [w * 0.47 + (x - 0.08) * k * f, h * 0.53 - (y - 0.12) * k * f, f];
    };
    const [sw, sh] = size(sv, sg), sk = Math.min(sw / 2.9, sh / 2.3);

    // light sheet
    const at = (u, z) => P([N[0] * s + U[0] * u, N[1] * s + U[1] * u, z]);
    const c = [at(-1.25, -1.2), at(1.25, -1.2), at(1.25, 1.2), at(-1.25, 1.2)];
    g.beginPath(); c.forEach((p, i) => i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1])); g.closePath();
    g.fillStyle = 'rgba(80,150,255,.17)'; g.fill(); g.strokeStyle = 'rgba(140,190,255,.75)'; g.lineWidth = 1.2; g.stroke();

    g.globalCompositeOperation = sg.globalCompositeOperation = 'lighter';
    for (const p of pts) {
      const off = Math.abs(p[0] * N[0] + p[1] * N[1] - s), q = P(p), lit = off < 0.055;
      g.fillStyle = p[3] ? (lit ? 'rgba(255,120,205,1)' : 'rgba(255,80,185,.36)') : (lit ? 'rgba(175,255,208,.95)' : 'rgba(80,215,140,.24)');
      const r = (lit ? 2.7 : 1.6) * q[2] * Math.max(k / 230, 0.72);
      g.fillRect(q[0] - r / 2, q[1] - r / 2, r, r);
      if (lit) {
        sg.fillStyle = p[3] ? 'rgba(255,100,195,.75)' : 'rgba(120,245,170,.7)';
        sg.fillRect(sw / 2 + p[2] * sk, sh / 2 - (p[0] * U[0] + p[1] * U[1] - 0.1) * sk, 1.8, 1.8);
      }
    }
  }

  function tick(now) {
    id = 0;
    if (!playing || !seen) return;
    if (now - last > 30) {
      t += Math.min((now - (last || now)) / 1000, 0.1); last = now;
      range.value = Math.round(Math.sin(t * 0.55) * 92); draw();
    }
    id = requestAnimationFrame(tick);
  }
  const go = () => { last = 0; if (!id) id = requestAnimationFrame(tick); };
  const set = on => { playing = on; play.textContent = on ? 'Pause' : 'Play'; if (on) go(); };

  play.addEventListener('click', () => set(!playing));
  range.addEventListener('input', () => { set(false); t = Math.asin(Math.max(-1, Math.min(1, range.value / 92))) / 0.55; draw(); });
  reduce.addEventListener('change', () => reduce.matches && set(false));
  const ro = new ResizeObserver(draw); ro.observe(cv);
  const io = new IntersectionObserver(e => { seen = e[0].isIntersecting; if (seen && playing) go(); }); io.observe(cv);
  draw(); set(playing);
}
