// "Tranh khắc gỗ": a goat and her kid in the manner of a village woodblock print.
// Flat colours are printed a little off under a dark key line whose width swells and tapers.
(() => {
  const RED = '#c8452c', YEL = '#e8b23a', GRN = '#2f6b5e', INK = '#2a211c', PAP = '#f3e7cd';
  const PAP2 = '#eadbb8', WHITE = '#fbf4e2', PINK = '#e7a386', RED2 = '#b23a24', YEL2 = '#f2d58c', GRN2 = '#8fae9a';
  const r2 = v => Math.round(v * 100) / 100;

  // ---------- drawing with a carved line ----------
  // A line is written as "x,y,w x,y,w ...": a smooth curve through the points, w is the ink width there.
  // "!" after a point makes it a corner.
  const parse = s => s.trim().split(/\s+/).map(q => {
    const corner = q.endsWith('!'), [x, y, w] = q.replace('!', '').split(',').map(Number);
    return { x, y, w, corner };
  });
  // Bezier pieces of the smooth curve through the points
  function pieces(p, closed) {
    const n = p.length, out = [], last = closed ? n : n - 1, at = i => closed ? p[(i + n) % n] : p[Math.max(0, Math.min(n - 1, i))];
    const tan = i => { // direction at a point, scaled per side so uneven spacing does not make loops
      const a = at(i - 1), b = at(i), c = at(i + 1), d1 = Math.hypot(b.x - a.x, b.y - a.y) || 1e-6, d2 = Math.hypot(c.x - b.x, c.y - b.y) || 1e-6;
      const tx = (b.x - a.x) / d1 * d2 + (c.x - b.x) / d2 * d1, ty = (b.y - a.y) / d1 * d2 + (c.y - b.y) / d2 * d1, s = d1 + d2;
      return { x: tx / s, y: ty / s };
    };
    for (let i = 0; i < last; i++) {
      const a = at(i), b = at(i + 1), d = Math.hypot(b.x - a.x, b.y - a.y) * .36;
      const ta = a.corner ? { x: 0, y: 0 } : tan(i), tb = b.corner ? { x: 0, y: 0 } : tan(i + 1);
      out.push({ a, b, c1: { x: a.x + ta.x * d, y: a.y + ta.y * d }, c2: { x: b.x - tb.x * d, y: b.y - tb.y * d } });
    }
    return out;
  }
  const fillPath = s => { const q = pieces(parse(s), true); return `M${r2(q[0].a.x)} ${r2(q[0].a.y)}` + q.map(k => `C${r2(k.c1.x)} ${r2(k.c1.y)} ${r2(k.c2.x)} ${r2(k.c2.y)} ${r2(k.b.x)} ${r2(k.b.y)}`).join('') + 'Z'; };
  const flat = (s, fill, dx = 0, dy = 0) => `<path fill="${fill}" d="${fillPath(s)}"${dx || dy ? ` transform="translate(${dx} ${dy})"` : ''}/>`;
  // Polygon of the swelling line. base is the width of points that do not give one.
  function linePath(s, closed = false, base = .7) {
    const q = pieces(parse(s), closed), runs = [[]];
    q.forEach((k, i) => { if (i && k.a.corner) runs.push([]); runs[runs.length - 1].push(k); });
    if (closed && runs.length > 1 && !q[0].a.corner) runs[0] = runs.pop().concat(runs[0]);
    let d = '';
    for (const run of runs) {
      const pt = [];
      run.forEach((k, i) => {
        const len = Math.hypot(k.b.x - k.a.x, k.b.y - k.a.y), n = Math.max(3, Math.min(14, Math.ceil(len / .8)));
        for (let j = i ? 1 : 0; j <= n; j++) {
          const t = j / n, u = 1 - t, e = t * t * (3 - 2 * t), wa = isNaN(k.a.w) || k.a.w === undefined ? base : k.a.w, wb = isNaN(k.b.w) || k.b.w === undefined ? base : k.b.w;
          const f = c => u * u * u * k.a[c] + 3 * u * u * t * k.c1[c] + 3 * u * t * t * k.c2[c] + t * t * t * k.b[c];
          pt.push({ x: f('x'), y: f('y'), w: wa + (wb - wa) * e });
        }
      });
      const L = [], R = [];
      pt.forEach((c, i) => {
        const a = pt[Math.max(0, i - 1)], b = pt[Math.min(pt.length - 1, i + 1)], h = Math.hypot(b.x - a.x, b.y - a.y) || 1, nx = -(b.y - a.y) / h * c.w / 2, ny = (b.x - a.x) / h * c.w / 2;
        L.push(r2(c.x + nx) + ' ' + r2(c.y + ny)); R.unshift(r2(c.x - nx) + ' ' + r2(c.y - ny));
      });
      d += 'M' + L.concat(R).join('L') + 'Z';
      for (const e of [pt[0], pt[pt.length - 1]]) if (e.w > .35) { const r = r2(e.w / 2); d += `M${r2(e.x - r)} ${r2(e.y)}a${r} ${r} 0 1 0 ${2 * r} 0a${r} ${r} 0 1 0 ${-2 * r} 0Z`; }
    }
    return d;
  }
  const line = (s, fill = INK, base) => `<path fill="${fill}" d="${linePath(s, false, base)}"/>`;
  const rim = (s, fill = INK, base) => `<path fill="${fill}" d="${linePath(s, true, base)}"/>`;
  // Colour block printed slightly off, then its key line
  const OX = .55, OY = .45;
  const part = (s, fill, base) => flat(s, fill, OX, OY) + rim(s, INK, base);
  const g = (tr, body) => `<g transform="${tr}">${body}</g>`;

  // Whorl of fur: a spiral that starts thick outside and tapers to the eye
  function whorl(cx, cy, r, { turns = 1.9, start = 0, dir = 1, w = 1, fill = INK } = {}) {
    let s = ''; const n = Math.round(turns * 8);
    for (let i = 0; i <= n; i++) { const t = i / n, a = start + dir * t * turns * 2 * Math.PI, q = r * (1 - t * .9); s += `${r2(cx + q * Math.cos(a))},${r2(cy + q * Math.sin(a))},${r2(i === 0 ? .1 : w * (1 - t * .45))} `; }
    return line(s, fill);
  }
  // Short comma of fur
  const comma = (x, y, len, ang, w = .8, fill = INK) => {
    const a = ang * Math.PI / 180, c = Math.cos(a), s = Math.sin(a), P = (u, v, k) => `${r2(x + u * c - v * s)},${r2(y + u * s + v * c)},${k}`;
    return line([P(0, 0, w), P(len * .45, len * .16, w * .75), P(len, 0, .08)].join(' '), fill);
  };

  // ---------- goats ----------
  // Head in profile facing left; the back of the skull is at 0,0 and the nose near -21,2
  const HEAD = '1,-3.4,.7 -4,-5.2,.8 -8.5,-4.4,.7 -14,-1.9,.6 -19,-1,.7 -21.6,1.2,.9 -21,4,.6 -19,6.2,.8 -14,6.6,.8 -8,8.6,1 -2,9,.9 2.6,5,.6 3.4,.4,.5';
  const HORN = '-4.6,-4.4,.5! -4,-11,1 .4,-18.4,1.5 9,-22.6,1.6 18.6,-21.4,1.4 27,-13,.4! 18.4,-17.2,.8 10.6,-17.8,.7 5,-14.4,.7 1.6,-9,.7 .8,-3.2,.5!';
  const hornMarks = () => ['-4.2,-8.6,.9 -1.6,-7.2,.7 1.2,-8,.1', '-2.6,-13.6,.9 .2,-11.6,.7 2.8,-11.6,.1', '.8,-18.4,.9 3,-15.6,.7 5,-14.8,.1', '6.2,-21.6,.9 7.2,-18.6,.6 8.2,-17.4,.1', '12.8,-22.6,.8 12.6,-19.6,.5 13.2,-18.2,.1', '18.8,-21.2,.7 17.8,-19,.5 18,-17.8,.1'].map(q => line(q)).join('');
  function motherHead(c) {
    return g('translate(3.4 .8) rotate(13 0 -4)', part(HORN, c.horn2) + hornMarks()) +
      // beard
      part('-19,5.4,.5! -21,10,.9 -20.6,15.4,1 -16.8,21.4,.3! -14.4,16.6,.9 -11.4,12.6,.8 -9.4,7,.5!', c.beard) +
      line('-17.6,8.6,.9 -18.4,12.6,.7 -17,17.4,.1') + line('-14.6,8.8,.9 -15.4,12.4,.6 -15,15.6,.1') + line('-12,8.8,.7 -12.6,11.2,.1') +
      part(HEAD, c.face) +
      part(HORN, c.horn) + hornMarks() +
      // ear, a leaf held out sideways
      part('0,-.6,.5! 5.8,-4,1.2 13,-3,1 19,2,.4! 12,4.6,.9 4.4,4,.9', c.ear) + line('3.4,.4,1 9,-.2,.7 14.6,.8,.1') + line('6.4,2.4,.6 10,2.4,.1') +
      // forelock
      line('-4,-4.8,1.1 -6,-1.8,.9 -5.4,1,.1') + line('-1.8,-4.4,1.2 -3.4,-1,1 -2.6,2.4,.1') + line('-6.4,-4.8,.8 -7.8,-3,.1') +
      // eye with the goat's level pupil
      flat('-12.4,.2 -10,-2.6 -6.6,-2 -5.4,.4 -8,2 -11,1.6', c.eye) + line('-13.4,1,.2 -11.4,-1.9,1 -8.2,-2.9,1.4 -5.6,-1,1.1 -4.6,1.4,.1') + line('-12.6,.8,.3 -9.6,2.1,.7 -6,1.1,.2') + line('-10.6,-.1,1.3 -7.4,0,1.3') +
      // nose, mouth, cheek
      line('-20.2,1.6,1.1 -19,.7,.9 -18.4,2,.1') + line('-21.2,4,.5 -18.4,3.7,.9 -15.4,4.7,.8 -13.4,3.6,.1') + comma(-15.4, .9, 3.4, 14, .6) +
      line('-7,7.4,.1 -3.4,6.6,.8 -.6,3.8,.8 -.4,1.8,.1') + line('-7.6,5,.1 -5,4.6,.7 -3,2.8,.1');
  }
  const hoof = s => flat(s, INK);

  // Mother standing, facing left. Hooves on y = 96, about 86 wide with the kid.
  const M_BODY = '25,20,.4 32.6,24.6,1 39,35.4,1.4 47,41.6,1.7 57.6,43.4,1.3 68,41.8,1.5 76,42,1.8 82.2,46.8,1.9 83.8,55,1.5 81.6,63,1 81.4,69,.9 83,74.6,1.2 80.4,80,.9 79.6,88,.8 80.6,92,.6! 74.6,92,.5! 75.6,87,.7 75.2,80,.8 73,75,.9 66.6,70.4,.8 63,66.4,.4 55,69,1.1 47,67.4,.5 46.4,73,.8 46.6,79,.9 45,86,.7 45.6,92,.6! 39.4,92,.5! 40.6,86,.7 40.4,79,.9 38.6,71,.8 34,62,1 29,53,1.1 25.4,44,.9 22,34,.5';
  function motherStanding(c) {
    return part('78.6,43.6,.6! 79.4,37.6,1.2 82,32.6,1 86.4,29.6,.3! 86.6,32.8,.8 89.6,32.6,.3! 88.8,37.4,1 86.6,42.6,1.2 82.4,47,.6!', c.tail) + line('81.6,43,1 82.2,38.6,.8 84.4,34.4,.1') + line('84.2,43,.9 85.4,39.6,.7 87.4,36,.1') +
      // far legs
      part('60,64,.5 62.6,74,.9 66,79,.9 63.4,85,.7 61.4,91,.6! 66.6,92.4,.5! 68,87,.6 70.6,80,.9 70,72,.7 70,64,.5', c.far) + hoof('61.2,90.4! 66.9,91.6! 67,95.4! 60,95!') +
      part('33,60,.5 34.6,72,.8 34,79,.9 32,86,.7 30.8,91.4,.6! 36,92.2,.5! 37.6,86,.6 39.4,79,.9 41,70,.6', c.far) + hoof('30.6,90.8! 36.4,91.6! 36.4,95.4! 29,95!') +
      part(M_BODY, c.body) +
      hoof('74.2,91.4! 81,91.4! 82,96! 77.8,96! 77.6,93.6! 77,96! 72.6,96!') + hoof('39,91.4! 46,91.4! 46.6,96! 42.6,96! 42.2,93.6! 41.6,96! 37.2,96!') +
      motherFur(c) +
      g('translate(26 21.5) rotate(-31)', motherHead(c));
  }
  // Commas turning round a whorl, like hair round a crown
  function rays(cx, cy, r, from, to, n, len, w, fill = INK, dir = 1) {
    let o = ''; for (let i = 0; i < n; i++) { const a = from + (to - from) * i / (n - 1), q = a * Math.PI / 180; o += comma(r2(cx + r * Math.cos(q)), r2(cy + r * Math.sin(q)), len * (i % 2 ? .8 : 1), a + dir * 52, w, fill); } return o;
  }
  // Pale patch under a whorl, its edge licking out in tufts that turn the same way on the lower side
  function tuftPatch(cx, cy, r, n, start, dir, fill) {
    const at = (a, k) => `${r2(cx + r * k * Math.cos(a))} ${r2(cy + r * k * Math.sin(a))}`, st = dir * 2 * Math.PI / n;
    let d = 'M' + at(start, 1);
    for (let i = 0; i < n; i++) {
      const a = start + i * st, tip = i % 2 ? 1.2 : 1.32;
      if (Math.sin(a + st * .6) < .1) { d += `Q${at(a + st * .5, 1.04)} ${at(a + st, 1)}`; continue; } // hair falls, so the upper edge stays plain
      d += `Q${at(a + st * .7, 1.06)} ${at(a + st * 1.25, tip)}Q${at(a + st * .95, 1.08)} ${at(a + st, 1)}`;
    }
    return `<path fill="${fill}" d="${d}Z"/>`;
  }
  function motherFur(c) {
    return tuftPatch(71.6, 57.4, 8.6, 10, .3, -1, c.patch) + tuftPatch(45.8, 54.2, 8, 9, .5, 1, c.patch) +
      // haunch and shoulder: the contour of the leg winds up into the whorl
      line('78.6,78,.1 80,69,1 80.6,58.4,1.7 74.6,49.4,1.9 66,51.2,1.8 63.6,58.6,1.6 68.4,64.6,1.5 75,62,1.4 75.6,56,1.2 71,53.6,1.1 67.8,57,1 70,60.4,.9 72.2,58.6,.7') +
      line('38.8,76,.1 38.4,66,1 37,57,1.6 40.6,48.4,1.8 49,47,1.8 54,53.4,1.6 50.4,60.4,1.5 43.6,59.6,1.4 41.8,53.8,1.2 46,50.8,1.1 49.4,53.8,1 47.4,57,.9 45,55.8,.7') +
      // coat along the spine, neck and belly
      [[41, 39.6, 60], [46.4, 42.8, 34], [51.6, 44.4, 20], [57, 45, 12], [62.4, 44.8, 6], [67.6, 44, 8]].map(([x, y, a], i) => comma(x, y, i % 2 ? 4 : 5.6, a, 1.3)).join('') +
      [[31.4, 28, 88], [34.4, 33, 80], [37.6, 37, 76], [27.4, 31, 92], [30.4, 37, 84], [33, 43, 80], [26.8, 39, 84], [29.4, 46, 76]].map(([x, y, a], i) => comma(x, y, i % 3 === 1 ? 6 : 4.8, a, 1.15)).join('') +
      [[57.6, 50, 100], [60, 53.6, 96], [57.6, 56.4, 104], [60.6, 60.4, 110], [57, 62.6, 118]].map(([x, y, a]) => comma(x, y, 3.8, a, 1.05)).join('') +
      line('75.4,82.6,.8 77.6,83.6,.6 79.4,82.4,.1') + line('41,81.4,.8 43.4,82.6,.6 45.4,81.4,.1');
  }

  // Kid, facing right, pressed under the mother's throat. Hooves on y = 98.
  const K_BODY = '24.6,49,.4 18.6,55,.8 14.6,62,.9 8,64,1 3.4,66.4,1 1.8,72,1 4,77.4,.8 2.6,82.6,1 4.4,88,.7 3.8,94,.5! 8.4,94,.5! 8.8,88,.6 8.6,82.6,.8 11.4,78.6,.6 17.4,79,.8 20.4,77.6,.5 21,84,.8 20.4,89,.6 20.8,94,.5! 25.4,94,.5! 25.2,88,.6 26,82,.8 27.6,73,.8 30.6,65,.9 31.4,56,.7';
  function kid(c) {
    return part('3.4,66.6,.5! .6,61.6,1 .9,56.4,.8 4.2,52.8,.3! 4.6,55.4,.6 7.4,54.8,.3! 8.2,59.8,.9 7.8,64.8,.5!', c.tail) + line('4.2,63.8,.9 3.4,60.6,.7 4,57.2,.1') +
      part('9,76,.4 11.6,83,.8 11,88,.6 12.2,93,.5! 16.4,92.4,.5! 15.6,87,.6 16,82,.7 16.4,76,.4', c.far) + hoof('11.8,92.2! 16.8,91.8! 18,95.4! 12,95.6!') +
      part('22,72,.4 24.6,82,.8 25.6,88,.6 27.6,92.6,.5! 31.6,91.4,.5! 29.6,86.6,.6 28.8,81,.7 26.4,68,.4', c.far) + hoof('27.2,91.8! 31.8,90.8! 33.4,94.2! 27.8,95!') +
      part(K_BODY, c.body) + hoof('3.4,93.4! 8.8,93.4! 9.6,97.6! 6.8,97.6! 6.4,95.6! 5.8,97.6! 2.6,97.6!') + hoof('20.4,93.4! 25.8,93.4! 27,97.6! 24,97.6! 23.6,95.6! 23,97.6! 20,97.6!') +
      line('5,82,.1 4.4,75.6,.8 5.4,69,1.2 11,67.2,1.3 13.4,71.8,1.2 10.4,75.4,1.1 7.4,73.4,1 8.6,70.6,.8 10.6,71.8,.6', c.mark) +
      line('24.4,84,.1 24.8,77,.8 27.2,70,1.1 25.2,64.8,1.2 19.6,65.4,1.2 18.2,70.4,1.1 21.8,73,1 24.2,70.2,.9 22.2,67.8,.7 20.8,69.6,.5', c.mark) +
      comma(14, 66, 3.4, 10, .8, c.mark) + comma(14.4, 75.6, 3.4, -8, .8, c.mark) + comma(21, 57, 4.4, 108, .8, c.mark) + comma(25.4, 56, 4.6, 100, .8, c.mark) +
      g('translate(26.4 50.6) scale(-1 1) rotate(16)', kidHead(c));
  }
  // Kid's head faces left like the mother's: rounder, horn buds, eye closed
  function kidHead(c) {
    return part('.4,-3.6,.5! .8,-7.4,.6 3.6,-8.6,.4! 3.8,-5,.6 3.4,-2,.5!', c.horn) +
      part('2.4,-2.4,.6 -2.4,-4.8,.8 -6.8,-3.6,.7 -10.6,-.6,.6 -14,.8,.8 -14.4,3.4,.7 -12.6,5,.7 -8.4,5.6,.7 -4,7.8,.9 1.4,7.2,.8 4,3,.6', c.face) +
      part('-2,-4.4,.5! -1.6,-8.4,.7 1.4,-10,.4! 1.8,-6,.6 1.2,-3.4,.5!', c.horn) +
      part('.6,-1,.5! 6,-2.8,.8 11.4,.4,.7 14.4,5.4,.4! 8.6,6,.7 3,3,.7', c.ear) + line('3.4,.4,.6 7.4,1.2,.5 11,3.6,.1') +
      line('-8,.6,.1 -6,1.9,.9 -3.6,.4,.9 -3,-.6,.1') + line('-12.8,1.4,.8 -12,1,.6 -11.6,1.8,.1') + line('-13.8,3.7,.4 -11.4,3.2,.6 -9.4,2.6,.1');
  }
  const ON_PAPER = { mother: { body: YEL, face: WHITE, far: '#c9942c', horn: GRN2, horn2: GRN, ear: PINK, beard: WHITE, tail: WHITE, patch: WHITE, eye: YEL2 },
    kid: { body: RED, face: RED, far: RED2, horn: YEL, ear: PINK, tail: WHITE, mark: WHITE } };


  // Mother reared up on her hind legs to browse, facing left. Drawn in envelope coordinates, hooves on y = 141.
  const R_BODY = '45.6,40,.4 50.6,47,1.2 53.6,56,1.6 58.6,67,1.7 64.6,79,1.5 69.6,90,1.9 70.4,100,1.7 67,108,1.3 64.4,113.6,1 66,120.6,1.4 62.6,126,1 59.6,132,.8 60,137,.6! 54,137,.5! 54.4,131,.7 56.6,124.4,.9 55.6,118,1 48.6,112,1.2 44.4,104,1 44.6,97,.5 41.6,89,1.3 36.6,81.6,.8 30,82,1 24,79.6,1.1 18,74.4,.8 14.6,72.4,.5! 16.8,67,.5! 21.6,69.4,.8 26.6,72.4,.9 30.6,70.6,.5 30.4,64,1.4 30,56,1.2 31.6,47,.5';
  function motherRearing(c) {
    return part('66.4,91,.6! 68.6,85.4,1.2 72.4,81.6,1 76.8,80.4,.3! 76,83.6,.8 78.4,84.8,.3! 76.4,89,1 73.4,93,1.2 68.6,96,.6!', c.tail) + line('69.4,91,1 71,87.4,.8 74,84.2,.1') + line('71.6,92,.9 73.6,89.4,.7 75.4,86.8,.1') +
      part('58,106,.5 65.6,113,1 70.6,121,1.2 69,128,.9 68.4,134,.7 69.4,138,.6! 74.4,137.4,.5! 74.2,131,.8 76.4,122,1.4 72.6,112,1 68,102,.6', c.far) + hoof('69,137.2! 74.8,136.4! 77,140.4! 69.6,141!') +
      part('36,60,.5 27,65,1.2 21.4,61,1 17.6,56.6,.8 14.4,54.8,.5! 11.6,59.4,.5! 16.4,63.4,.9 21,69,1.1 29,74,1.1 38,72,.5', c.far) + hoof('14.8,54! 11,59.8! 6.8,58.2! 7.8,56.4! 9.4,56.2! 8.4,55! 9.4,51.8!') +
      part(R_BODY, c.body) + hoof('53.6,136.4! 60.6,136.4! 61.8,141! 57.8,141! 57.4,138.8! 56.8,141! 52.2,141!') + hoof('17.4,66.2! 14,73.2! 9,71.2! 10.2,69.4! 12,69! 10.8,68! 12,64.4!') +
      tuftPatch(57.8, 101.6, 9, 10, .2, 1, c.patch) + tuftPatch(43.6, 72.4, 7.8, 9, .4, -1, c.patch) +
      line('64.6,122,.1 60.6,115.4,1 52.4,110.6,1.7 48.8,102.4,1.9 53.4,94,1.9 62,93,1.8 66.6,99,1.7 63.6,106,1.5 56.8,105.6,1.3 54.8,100,1.2 58.6,97.2,1.1 61.6,100,1 59.6,102.4,.7') +
      line('23,76.6,.1 30.6,77.4,1 38.6,79.6,1.7 46.6,79.6,1.8 51,73.4,1.8 47.6,65.6,1.7 40,65.2,1.6 36.6,70.6,1.4 39.6,75.4,1.2 44.4,74.6,1.1 45.4,70.6,.9 42.2,69.6,.7') +
      [[48.4, 47, 74], [50.6, 54, 68], [54.2, 62.6, 60], [57.4, 69.6, 62], [61, 76.6, 62], [64.4, 83.4, 66], [66.6, 90, 84]].map(([x, y, a], i) => comma(x, y, i % 2 ? 4.2 : 6, a, 1.4)).join('') +
      [[44.6, 45, 86], [45.6, 53, 80], [40.6, 48, 92], [41, 56, 88], [36.4, 50, 98], [35.6, 58, 96]].map(([x, y, a], i) => comma(x, y, i % 3 === 1 ? 6 : 4.8, a, 1.2)).join('') +
      [[56.4, 77, 74], [60, 82, 76], [53.6, 82, 80], [57, 86.4, 84], [50, 86.4, 86], [47, 92, 96]].map(([x, y, a]) => comma(x, y, 4, a, 1.1)).join('') +
      g('translate(42 41) rotate(9)', motherHead(c));
  }

  // ---------- plants, cake, paper ----------
  // Five petals. An ink petal with a smaller colour petal set off-centre in it gives an uneven carved rim.
  function flower(x, y, r, rot, kind, fill, core = INK) {
    const notch = kind === 'dao', d = q => notch
      ? `M0 ${r2(-.1 * q)}C${r2(-.62 * q)} ${r2(-.3 * q)} ${r2(-.66 * q)} ${r2(-.92 * q)} ${r2(-.2 * q)} ${r2(-1.02 * q)}L0 ${r2(-.88 * q)}L${r2(.2 * q)} ${r2(-1.02 * q)}C${r2(.66 * q)} ${r2(-.92 * q)} ${r2(.62 * q)} ${r2(-.3 * q)} 0 ${r2(-.1 * q)}Z`
      : `M0 ${r2(-.1 * q)}C${r2(-.3 * q)} ${r2(-.3 * q)} ${r2(-.7 * q)} ${r2(-.62 * q)} ${r2(-.36 * q)} ${r2(-.94 * q)}C${r2(-.12 * q)} ${r2(-1.1 * q)} ${r2(.3 * q)} ${r2(-1.06 * q)} ${r2(.42 * q)} ${r2(-.84 * q)}C${r2(.62 * q)} ${r2(-.5 * q)} ${r2(.26 * q)} ${r2(-.26 * q)} 0 ${r2(-.1 * q)}Z`;
    let o = '';
    for (let i = 0; i < 5; i++) { const a = rot + i * 72 + (i % 2 ? 4 : -3), k = 1 + ((i * 7) % 5 - 2) * .035; o += `<g transform="rotate(${a}) scale(${r2(k)})"><path fill="${INK}" d="${d(r)}"/><path fill="${fill}" transform="translate(${r2(.05 * r)} ${r2(-.13 * r)})" d="${d(r * .8)}"/></g>`; }
    const n = notch ? 7 : 9; let st = '';
    for (let i = 0; i < n; i++) { const a = (rot + i * 360 / n + (i % 3) * 7) * Math.PI / 180, q = r * (notch ? .42 : .52) * (i % 2 ? 1 : .78), X = r2(q * Math.cos(a)), Y = r2(q * Math.sin(a)); st += `M0 0L${X} ${Y}M${X} ${Y}h.01`; }
    o += `<path d="${st}" fill="none" stroke="${core}" stroke-width="${r2(Math.max(.26, r * .055))}" stroke-linecap="round"/>` + `<circle r="${r2(r * .15)}" fill="${core}"/>`;
    return g(`translate(${x} ${y})`, o);
  }
  function bud(x, y, r, ang, fill) {
    const e = (q, dx) => `M0 0C${r2(-.9 * q)} ${r2(-.4 * q)} ${r2(-.7 * q)} ${r2(-1.7 * q)} ${r2(dx)} ${r2(-1.9 * q)}C${r2(.8 * q)} ${r2(-1.6 * q)} ${r2(.9 * q)} ${r2(-.4 * q)} 0 0Z`;
    return g(`translate(${x} ${y}) rotate(${ang})`, `<path fill="${INK}" d="${e(r, 0)}"/><path fill="${fill}" transform="translate(${r2(r * .1)} ${r2(-.42 * r)})" d="${e(r * .72, 0)}"/>`);
  }
  // Young leaf pointing along ang
  const leaf = (x, y, len, ang, fill) => g(`translate(${x} ${y}) rotate(${ang})`, part(`0,0,.3! ${r2(len * .4)},${r2(-len * .2)},.9 ${len},0,.2! ${r2(len * .45)},${r2(len * .17)},.5`, fill) + line(`${r2(len * .1)},0,.5 ${r2(len * .7)},0,.1`));
  // Branch: solid ink with light nicks cut out along it
  const nick = (x, y, len, ang, w, fill) => comma(x, y, len, ang, w, fill);
  const grass = (x, y, k, fill = INK) => g(`translate(${x} ${y}) scale(${k})`, line('0,0,1.1 -.8,-4,.9 -3.6,-7.4,.1', fill) + line('.6,0,1.1 .8,-5,.9 .2,-9.6,.1', fill) + line('1.4,0,1.1 2.6,-3.6,.9 5.4,-6,.1', fill));
  // A bánh chưng tied with split bamboo
  function cake(leafA, leafB, tie) {
    return part('0,3,.9! 17,0,.9! 21,15.6,.9! 3.6,19.4,.9!', leafA) + part('0,3,.8! 3.6,19.4,.8! 1.6,22,.7! -2.2,6,.7!', leafB) + part('3.6,19.4,.8! 21,15.6,.8! 19.4,18.6,.7! 1.6,22,.7!', leafB) +
      line('2.6,8,.1 9,5.6,.6 17,5.4,.1') + line('4.4,13.4,.1 11,12.4,.6 18,10,.1') + line('5,16.6,.1 11,15.4,.5 15,15.4,.1') +
      ['5.4,1.6,1.7 9.4,18.4,1.7 7.6,20.8,1.4', '11.2,.6,1.7 15.4,17,1.7 13.8,19.8,1.4', '-1.4,9.4,1.4 1.2,8.2,1.7 18.6,5,1.7', '-.2,14.6,1.4 2.6,13.6,1.7 20,10.4,1.7'].map(q => line(q.replace(/,([\d.]+)(?=\s|$)/g, (m, w) => ',' + r2(+w + .75)), INK) + line(q, tie)).join('');
  }
  // Paper: a few brush streaks across the shell coat
  function streaks(W, H, seed, tones, n) {
    const R = TET.rng(seed); let o = '';
    for (let i = 0; i < n; i++) { const y = r2(H * (i + R()) / n), x = r2(-8 + R() * W * .7), L = W * (.25 + R() * .6), w = .14 + R() * .22, b = (R() - .5) * .8; o += line(`${x},${y},.05 ${r2(x + L * .4)},${r2(y + b)},${r2(w)} ${r2(x + L)},${r2(y + b * .4)},.05`, tones[i % tones.length]); }
    return o;
  }
  const rect = (x, y, w, h, fill) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${fill}"/>`;
  const shell = (w, h, seed) => rect(0, 0, w, h, PAP) + streaks(w, h, seed, [PAP2, WHITE, PAP2], Math.round(h / 4.6));

  // Strip of red paper hung on a cord, words one under another
  function strip(x, y, w, h, str, { fill = RED, ink = WHITE, size = 9, cord = 8 } = {}) {
    const c = x + w / 2, box = `${x},${y + .3},1! ${r2(c)},${y - .4},.8 ${x + w},${y},1.1! ${x + w - .4},${r2(y + h * .5)},.8 ${x + w + .3},${y + h},1.1! ${r2(c)},${y + h + .5},.9 ${x + .2},${y + h - .2},1! ${x - .3},${r2(y + h * .5)},.8`;
    const words = str.trim().split(/\s+/), lines = words.length <= 5 ? words.join('\n') : str;
    return line(`${r2(c - w * .3)},${y},.5 ${r2(c)},${y - cord},.6! ${r2(c + w * .3)},${y},.5`) + part(box, fill) +
      line(`${x + 1.8},${y + 1.9},.35 ${x + w - 1.6},${y + 1.7},.4! ${x + w - 1.5},${y + h - 1.7},.35! ${x + 1.7},${y + h - 1.8},.4! ${x + 1.8},${y + 1.9},.35`, YEL) +
      TET.block(lines, { font: 'but', size, min: 2.4, x: x + 3, y: y + 2.4, w: w - 6, h: h - 4, lh: words.length <= 5 ? 1.16 : 1.3, align: 'middle', valign: 'middle', fill: ink });
  }

  // ---------- pieces ----------
  const family = c => motherStanding(c.mother) + g('translate(-1.5 4.5) scale(.96)', kid(c.kid));
  // Peach branch entering top left and running over the horns. In 100-wide card coordinates.
  function peachBranch() {
    const D = PINK, F = (x, y, r, a, f = D) => flower(x, y, r, a, 'dao', f, f === RED ? YEL2 : INK);
    return line('-3,24,4.6 7,15.6,3.8! 16,13,3.2 27,7,2.8! 41,8.4,2.3 52,4.4,2! 66,6.6,1.6 78,3.6,1.3! 92,6,.9 103,3,.5') + line('7,15.6,2.4 9,6,1.6! 16,-2,1') + line('27,7,1.8 32,1,1.1 40,-3,.7') + line('78,3.6,1.1 86,10.4,.9! 88,17,.6! 93,21,.2') + line('16,13,1.6 21,20,1! 20,25,.3') +
      nick(1, 19.6, 5, -40, .7, PAP) + nick(11, 13.8, 7, -14, .6, PAP) + nick(20, 10.4, 6, -30, .5, PAP) + nick(31, 7, 7, 5, .45, PAP) + nick(44, 7.2, 6, -20, .4, PAP) +
      leaf(72, 5, 6.5, 62, GRN) + leaf(9, 6, 7, -150, GRN) + leaf(88, 16.4, 6, 110, GRN) +
      F(12.6, 11, 5.4, 10) + F(4.4, 5.2, 4.4, 40, RED) + F(21, 19.4, 3.9, 25, RED) + F(33.6, 4.4, 4.6, -12) + F(52, 5.4, 4.8, 30, RED) + F(79, 5, 5, 5) + F(88.4, 12.4, 3.8, 50, RED) + F(97.6, 5.4, 4, 20) +
      bud(20, 24, 1.6, 190, D) + bud(93, 20.6, 1.7, 140, D) + bud(66, 6, 1.6, 10, RED) + bud(43, 8, 1.4, 20, RED) + bud(71, 5, 1.4, -20, D);
  }
  // Field: flat green with short blades cut out of it in staggered rows
  function blades(x0, y0, x1, y1, seed, fill = GRN2) {
    const R = TET.rng(seed); let o = '', row = 0;
    for (let y = y0; y < y1; y += 5.2, row++) for (let x = x0 + (row % 2 ? 5.5 : 0); x < x1; x += 11) {
      const X = r2(x + R() * 4 - 2), Y = r2(y + R() * 2 - 1), k = .8 + R() * .5;
      o += comma(X, Y, r2(2.6 * k), -112, .75, fill) + comma(r2(X + .9), Y, r2(3.4 * k), -84, .8, fill) + (R() > .4 ? comma(r2(X + 1.8), Y, r2(2.2 * k), -52, .7, fill) : '');
    }
    return o;
  }
  const ground = (y0, y1, seed) => flat(`-6,${y0 + 1.4}! 12,${y0 - .6} 34,${y0 + .8} 58,${y0 - .8} 82,${y0 + .6} 106,${y0 - .4}! 106,${y1}! 78,${y1 + 1} 50,${y1 - .8} 22,${y1 + .8} -6,${y1 - .4}!`, GRN) + line(`-3,${y0 + 1.2},.6 12,${y0 - .8},1.1 34,${y0 + .6},.6 58,${y0 - 1},1.2 82,${y0 + .4},.7 103,${y0 - .6},1.1`) + blades(2, y0 + 6, 102, y1 - 1, seed);

  function letter(c, b, sizes) { // to, greeting and signature in box b; a missing part gives its room to the others
    const toH = c.to ? b.h * .18 : 0, frH = c.from ? b.h * .17 : 0, gap = c.to ? b.h * .02 : 0;
    return (c.to ? TET.block('Gửi ' + c.to, { font: 'but', size: sizes.to, min: 2.8, x: b.x, y: b.y, w: b.w, h: toH, lh: 1.3, valign: 'middle', fill: RED2 }) : '') +
      (c.msg ? TET.block(c.msg, { font: 'sach', size: sizes.msg, min: 2.5, x: b.x, y: b.y + toH + gap, w: b.w, h: b.h - toH - gap - frH, lh: 1.34, valign: 'middle', fill: INK }) : '') +
      (c.from ? TET.block(c.from, { font: 'but', size: sizes.from, min: 2.8, x: b.x, y: b.y + b.h - frH, w: b.w, h: frH, lh: 1.3, align: 'end', valign: 'middle', fill: INK }) : '');
  }
  // Two lines of nearly equal length when one line would be too small
  function balance(str, font, size, w) {
    const q = str.trim().split(/\s+/); if (q.length < 3 || TET.measure(str, font, size) <= w) return str;
    let best = str, low = 1e9;
    for (let k = 1; k < q.length; k++) { const a = q.slice(0, k).join(' '), b = q.slice(k).join(' '), m = Math.max(TET.measure(a, font, size), TET.measure(b, font, size)) * (/[,.;:!]$/.test(a) || /^và /.test(b) ? .8 : 1); if (m < low) { low = m; best = a + '\n' + b; } }
    return best;
  }
  // One line, or two even ones, shrunk together so the chosen break holds. keep: smallest size still set on one line
  function lines(str, o, keep = o.size) {
    const q = balance(str, o.font, keep, o.w), wide = Math.max(...q.split('\n').map(l => TET.measure(l, o.font, o.size)));
    return TET.block(q, { ...o, size: Math.max(o.min, Math.min(o.size, o.size * o.w / wide * .995)) });
  }
  // Without a title the strip gives way to a long blossoming twig
  const twig = () => line('66,5.6,1.9 70.6,14,1.5! 68,24,1.2! 73.6,33,.9! 72,42,.3') + line('68,24,1 62,29,.7! 61,34,.3') + line('70.6,14,1 78,20,.6! 80,25,.3') + leaf(68.6, 22, 6.5, 20, GRN) + leaf(73, 36, 6, 150, GRN) + leaf(76, 18.4, 5.5, 30, GRN) +
    flower(70.4, 14.6, 5, 12, 'dao', RED, YEL2) + flower(67.6, 26, 4.4, 40, 'dao', PINK) + flower(73.6, 32.8, 3.8, 0, 'dao', RED, YEL2) + bud(61, 33, 1.8, 185, RED) + bud(72, 41, 1.8, 185, PINK) + bud(80, 24.4, 1.8, 165, RED) + bud(63.4, 28, 1.5, 250, PINK);

  function card(c) {
    const talk = c.message && (c.to || c.msg || c.from);
    if (talk) return shell(100, 140, 5) + ground(94, 101.6, 3) + peachBranch() + grass(50, 94.6, .7) + grass(95, 95.4, .8) + grass(3, 96, .6) +
      (c.title ? strip(52.6, 13, 21.4, 33, c.title, { size: 9, cord: 8 }) : twig()) + g('translate(6.4 15.4) scale(.84)', family(ON_PAPER)) + letter(c, { x: 8, y: 102.8, w: 84, h: 34 }, { to: 6.2, msg: 4.7, from: 5.8 });
    return shell(100, 140, 5) + ground(120, 148, 3) + peachBranch() + grass(96, 122, 1) + grass(2, 121, .8) +
      (c.title ? strip(56.4, 15, 26, 45, c.title, { size: 11.6, cord: 10 }) : twig()) + g('translate(5 27)', family(ON_PAPER)) + g('translate(54.5 114.6) scale(.95)', cake(GRN2, GRN, YEL)) + flower(15, 132, 3.6, 10, 'dao', PINK) + flower(41, 129.4, 3, 40, 'dao', RED, YEL2) + flower(87, 133.6, 3, 0, 'dao', RED, YEL2);
  }
  function inside(c) {
    return shell(100, 140, 9) + g('translate(108 1) scale(-.78 .78)', peachBranch()) + line('6,128.6,.2 28,127.6,1 60,128.6,.6 95,127.4,.2') + grass(41, 128, .7) + grass(88, 128, .6) + g('translate(8 66) scale(.64)', kid(ON_PAPER.kid)) + flower(56, 132, 2.6, 20, 'dao', PINK) + flower(63, 134.4, 1.9, 50, 'dao', RED, YEL2) +
      // the kid stands under the greeting, so each part has its own place here
      (c.to ? TET.block('Gửi ' + c.to, { font: 'but', size: 7.6, min: 3, x: 12, y: 30, w: 76, h: 16, lh: 1.28, valign: 'bottom', fill: RED2 }) : '') +
      (c.msg ? TET.block(c.msg, { font: 'sach', size: 5.5, min: 2.6, x: 12, y: c.to ? 49 : 34, w: 76, h: c.to ? 42 : 57, lh: 1.36, fill: INK }) : '') +
      (c.from ? lines(c.from, { font: 'but', size: 6.8, min: 3, x: 36, y: 100, w: 52, h: 20, lh: 1.3, align: 'end', valign: 'middle', fill: INK }, 5.4) : '');
  }
  const ON_RED = { mother: { body: YEL, face: WHITE, far: '#c9942c', horn: GRN2, horn2: GRN, ear: PINK, beard: WHITE, tail: WHITE, patch: WHITE, eye: YEL2 }, kid: { body: WHITE, face: WHITE, far: PAP2, horn: YEL, ear: PINK, tail: YEL, mark: INK } };
  // The field at the foot of the envelope runs on from front to back
  const field = body => flat('-6,140! 20,138.6 48,140 86,138.8! 86,172! -6,172!', GRN) + line('-3,139.8,1 20,138.4,.7 48,139.8,1.3 83,138.6,.8') + body;
  function front(c) {
    const F = (x, y, r, a, f = YEL) => flower(x, y, r, a, 'mai', f);
    const words = c.wish || 'Đinh Mùi 2027', small = c.wish ? 'Đinh Mùi 2027' : '';
    return rect(0, 0, 80, 165, RED) + streaks(80, 165, 4, [RED2], 26) +
      // old apricot tree up the left edge
      line('-2,146,13 2,128,8.6 1,112,7.4! 5,98,6.6 3.6,84,6.4! 7,70,5.8 4,56,5.2! 8,42,4.4 6,28,3.8! 14,17,3 26,13,2.4! 40,8,2 54,10,1.6! 66,5,1.2 84,7,.7') + line('6,28,2.6 3,16,1.8! 7,4,1.2 6,-3,.8') + line('8,42,2 16,34,1.4! 18.6,29,.6') + line('26,13,1.6 32,3,1! 34,-3,.6') + line('54,10,1.2 62,16,.9! 71,17,.3') +
      nick(3, 122, 8, -96, 1, RED) + nick(3.4, 106, 9, -74, 1, RED) + nick(5, 92, 7, -100, .9, RED) + nick(5.4, 78, 8, -78, .9, RED) + nick(5.6, 64, 7, -104, .8, RED) + nick(6.6, 48, 6, -76, .7, RED) + nick(8.6, 24.4, 7, -44, .6, RED) + nick(17, 15.6, 7, -14, .5, RED) +
      leaf(18, 30.4, 6.5, -70, GRN2) + leaf(40, 8.4, 7, 50, GRN2) + leaf(62, 15.6, 6.5, 75, GRN2) + leaf(4, 17, 6.5, 170, GRN2) +
      F(7, 11, 5.4, 10) + F(17.6, 25.6, 4.4, 40) + F(22, 13, 5, 0) + F(33.6, 4.6, 4, 25) + F(46, 8.8, 5.6, 14) + F(67, 5.4, 4.8, 44) + F(72, 17, 3.4, 5) + bud(58, 13, 1.7, 140, YEL) + bud(12.4, 38, 1.7, 30, YEL) + bud(56, 9, 1.6, 10, YEL) + bud(78, 6.6, 1.6, 60, YEL) +
      field('') + g('translate(8.6 57.4) scale(.86)', kid(ON_RED.kid)) + g('translate(0 .9)', motherRearing(ON_RED.mother)) + grass(46, 141, .7) + grass(78, 140.6, .7) +
      lines(words, { font: 'but', size: 10, min: 3, x: 6, y: small || c.to ? 142.4 : 145.6, w: 68, h: 12, lh: 1.2, align: 'middle', valign: 'middle', fill: WHITE }, 7.6) +
      footer(c.to ? 'Gửi ' + c.to : '', small);
  }
  // Small line under the wish: name on the left, year on the right
  function footer(to, year) {
    const o = { font: 'sach', size: 3.7, y: 159.4, fill: YEL2 }, room = year ? 41 : 68;
    if (!to) return year ? TET.text(year, { ...o, x: 40, anchor: 'middle' }) : '';
    return (year ? TET.text(year, { ...o, x: 74, anchor: 'end' }) : '') + (TET.measure(to, 'sach', 3.7) <= room ? TET.text(to, { ...o, x: 6 })
      : TET.block(to, { ...o, min: 2.4, x: 6, y: 154.6, w: room, h: 7.8, lh: 1.25, valign: 'middle' }));
  }
  // Coat pattern: whorls with hair turning round them, in staggered rows
  function coat(W, y0, y1, step, col, k = 1) {
    let o = '', row = 0;
    for (let y = y0; y < y1; y += step * .86, row++) for (let i = -1; i * step < W + step; i++) {
      const x = r2(i * step + (row % 2 ? step / 2 : 0)), d = (i + row) % 2 ? 1 : -1;
      o += whorl(x, r2(y), step * .25, { start: row * 1.3 + i * 2.1, dir: d, w: step * .055 * k, turns: 1.7, fill: col }) + rays(x, y, step * .36, 0, 300, 6, step * .17, step * .042 * k, col, d);
    }
    return o;
  }
  function back(c) {
    return rect(0, 0, 80, 165, RED) + coat(80, 8, 134, 20, RED2) + field('') + grass(20, 140.6, .8) + grass(68, 140.4, .7) + (c.from ? '' : blades(4, 147, 80, 163, 6)) +
      g('translate(27 117.6) scale(1.12)', cake(GRN2, GRN, YEL)) + flower(57, 138.4, 3.4, 12, 'mai', YEL) + flower(23.6, 141.4, 2.4, 40, 'mai', YEL) +
      (c.from ? lines(c.from, { font: 'but', size: 7.4, min: 3, x: 8, y: 145.4, w: 64, h: 14, lh: 1.3, align: 'middle', valign: 'middle', fill: WHITE }, 5.6) : '');
  }
  function flap() {
    return rect(0, 0, 80, 28, YEL) + coat(80, 3.4, 22, 13.4, RED, 1.15) + flat('-4,25! 14,24.2 36,25.4 60,24.2 84,25! 84,32! -4,32!', RED) + line('-3,24.8,1 14,24,.6 36,25.2,1.1 60,24,.6 83,24.8,1');
  }

  TET.designs.push({
    id: 'khac', name: 'Tranh khắc gỗ', note: 'Dê mẹ dê con dưới cành đào, màu bẹt in hơi lệch nét như tranh khắc gỗ làng.',
    ground: '#2f6b5e', ink: '#fbf1dc', giay: '#f3e7cd', edge: { front: RED, back: RED, flap: YEL }, card, inside, front, back, flap
  });
})();
