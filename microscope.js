// Model of an oblique plane microscope: a tilted plane cuts a fried-egg-shaped cell, slice by slice.
{
  const N = 36, tilt = Math.PI / 4, X = 140, Y = 98;
  const pockets = [[-55, 30, 15, 12], [20, -36, 18, 12], [45, 34, 17, 14], [-22, 6, 34, 13], [-80, -18, 11, 8]];   // swallowed fluid: x, y, height, radius
  const scope = document.getElementById('scope'), camera = document.getElementById('camera');
  const sweep = document.getElementById('sweep'), count = document.getElementById('slice');
  // Height of the cell above the glass at (x, y); 0 outside it.
  const edge = a => 1 + .07 * Math.sin(3 * a + 1) + .05 * Math.sin(5 * a) + .03 * Math.sin(9 * a);
  const height = (x, y) => {
    const r = Math.hypot(x / X, y / Y) / edge(Math.atan2(y / Y, x / X));
    if (r >= 1) return 0;
    const fold = 24 * Math.exp(-(((x - 72) / 12) ** 2) - (((y + 18) / 24) ** 2));
    return 20 * Math.sqrt(1 - r * r) + 66 * Math.exp(-((r / .42) ** 2)) + fold;
  };
  const px = (x, y, z) => (380 + x * 1.4 + y * .62).toFixed(1) + ' ' + (236 + y * .62 - z * 1.45).toFixed(1);
  // One slice: for each y, how far up the tilted plane the cell reaches.
  const cut = i => {
    const s = -X * 1.15 - 40 + (i / (N - 1)) * (X * 2.3 + 40), row = [];
    for (let y = -Y * 1.12; y <= Y * 1.12; y += 3) {
      let lo = -1, hi = 0;
      for (let u = 0; u < 130; u += 1) {
        if (u * Math.sin(tilt) < height(s + u * Math.cos(tilt), y)) { if (lo < 0) lo = u; hi = u; }
      }
      if (lo >= 0) row.push([y, lo, hi + 1]);
    }
    return { s, row };
  };
  const slices = Array.from({ length: N }, (_, i) => cut(i));
  const at = (s, y, u) => px(s + u * Math.cos(tilt), y, u * Math.sin(tilt));
  const outline = ({ s, row }) => row.length < 2 ? '' :
    'M' + row.map(([y, , hi]) => at(s, y, hi)).join('L') + 'L' + row.toReversed().map(([y, lo]) => at(s, y, lo)).join('L') + 'Z';
  const face = ({ row }) => row.length < 2 ? '' : (p =>
    'M' + row.map(([y, , hi]) => p(y, hi)).join('L') + 'L' + row.toReversed().map(([y, lo]) => p(y, lo)).join('L') + 'Z'
  )((y, u) => (200 + y * 1.55).toFixed(1) + ' ' + (232 - u * 1.75).toFixed(1));

  // Where the tilted plane cuts each pocket it leaves a dark circle.
  const holes = s => pockets.map(([x, y, z, r]) => {
    const d = (x - s) * Math.sin(tilt) - z * Math.cos(tilt), u = (x - s) * Math.cos(tilt) + z * Math.sin(tilt);
    return Math.abs(d) >= r ? '' : `<ellipse cx="${200 + y * 1.55}" cy="${232 - u * 1.75}" rx="${Math.sqrt(r * r - d * d) * 1.55}" ry="${Math.sqrt(r * r - d * d) * 1.75}" fill="#000" stroke="#ffd0ec" stroke-width="3"/>`;
  }).join('');

  const draw = () => {
    const n = +sweep.value, now = slices[n - 1], s = now.s;
    const sheet = [[-116, 0], [116, 0], [116, 112], [-116, 112]].map(([y, u]) => at(s, y, u)).join('L');
    scope.innerHTML =
      `<path d="M${px(-188, -122, 0)}L${px(188, -122, 0)}L${px(188, 122, 0)}L${px(-188, 122, 0)}Z" fill="#fff" fill-opacity=".45" stroke="#0a0c10" stroke-width="1.5"/>` +
      slices.slice(0, n).map((c, i) => `<path d="${outline(c)}" fill="${i === n - 1 ? '#c4007f' : '#fff'}" stroke="#0a0c10" stroke-width="${i === n - 1 ? 2 : 1}" stroke-linejoin="round"/>`).join('') +
      `<path d="M${sheet}Z" fill="#c4007f" fill-opacity=".22" stroke="#c4007f" stroke-width="2"/>` +
      `<path d="M380 420L${px(s, 116, 0)}L${px(s, -116, 0)}Z" fill="#c4007f" fill-opacity=".16"/>` +
      '<path d="M300 420H460L436 500H324Z" fill="#0a0c10"/><ellipse cx="380" cy="420" rx="80" ry="13" fill="#fff" stroke="#0a0c10" stroke-width="3"/>' +
      '<text x="478" y="472">One lens</text>' +
      `<text x="20" y="318">Glass</text><path d="M${innerWidth > 860 ? 72 : 108} 312L${px(-150, 122, 0)}" stroke="#0a0c10" fill="none"/>` +
      `<text x="20" y="40">Sheet of light</text>` +
      `<path d="M${innerWidth > 860 ? 140 : 222} 34L${at(s, -116, 104)}" stroke="#0a0c10" fill="none"/>`;
    camera.innerHTML = `<path d="${face(now)}" fill="#ff5fbb" stroke="#ffd0ec" stroke-width="3" stroke-linejoin="round"/>` + holes(s);
    count.textContent = `slice ${n} of ${N}`;
  };
  sweep.addEventListener('input', draw);
  addEventListener('resize', draw);
  draw();
}
