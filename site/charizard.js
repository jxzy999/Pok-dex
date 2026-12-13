// All five 3.2 s clips start and end in the same stance. This is also the
// source for the standalone 512 px GIFs, exported at 25 frames per second.
export const poses = ['hover', 'roar', 'flame', 'claw', 'tail'];
const duration = 3.2;
let previous;

export function createPlayer(button) {
  const ctx = button.querySelector('canvas').getContext('2d');
  if (!ctx || typeof Path2D !== 'function') return;
  let remaining = [];
  let elapsed = 0;
  let pose;

  function next() {
    if (!remaining.length) remaining = poses.slice();
    const choices = remaining.length === 1 ? remaining : remaining.filter(name => name !== previous);
    pose = choices[Math.floor(Math.random() * choices.length)];
    remaining.splice(remaining.indexOf(pose), 1);
    previous = pose;
    elapsed = 0;
  }

  next();
  button.onclick = next;
  return delta => {
    elapsed += delta;
    if (elapsed >= duration) next();
    drawPose(ctx, pose, elapsed / duration);
    if (button.dataset.pose !== pose) button.dataset.pose = pose;
  };
}

// Draw in a 512-unit square. The scene clock supplies normalized clip time.
export function drawPose(c, pose, t) {
  const pi = Math.PI,
    tau = pi * 2,
    sin = Math.sin,
    cos = Math.cos,
    deg = pi / 180;
  const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
  const lerp = (a, b, k) => a + (b - a) * k;
  const eased = a => clamp(a) ** 2 * (3 - 2 * clamp(a));
  const ramp = (a, b) => eased((t - a) / (b - a));
  const beat = (a, b, e, f) => ramp(a, b) * (1 - ramp(e, f));
  const cycle = t * tau;
  const osc = (k, o = 0) => sin(k * cycle + o);
  const phase = cycle * 6;
  c.save();
  c.setTransform(c.canvas.width / 512, 0, 0, c.canvas.height / 512, 0, 0);
  c.clearRect(0, 0, 512, 512);
  c.lineCap = 'round';
  c.lineJoin = 'round';
  const ink = '#2c2024',
    brown = '#753b2c',
    orange = '#e69759',
    light = '#ffbd78';
  function path(d, fill, stroke = null, weight = 1.85) {
    const p = typeof d === 'string' ? new Path2D(d) : d;
    if (fill) {
      c.fillStyle = fill;
      c.fill(p);
    }
    if (stroke) {
      c.strokeStyle = stroke;
      c.lineWidth = weight;
      c.stroke(p);
    }
  }
  function line(d, col = ink, w = 1.25) {
    path(d, null, col, w);
  }
  function poly(pts, fill, stroke = null, w = 1.6) {
    path(`M${pts.map(v => v.join(' ')).join(' L')}Z`, fill, stroke, w);
  }
  function shade(x, y, x1, y1, ...colors) {
    const g = c.createLinearGradient(x, y, x1, y1);
    colors.forEach((col, i) => g.addColorStop(i / (colors.length - 1), col));
    return g;
  }
  function oval(x, y, rx, ry, col, rot = 0, outline = null, w = 1.5) {
    const p = new Path2D();
    p.ellipse(x, y, rx, ry, rot, 0, tau);
    path(p, col, outline, w);
  }
  function group(x, y, angle = 0, sx = 1, sy = sx) {
    c.save();
    c.translate(x, y);
    c.rotate(angle * deg);
    c.scale(sx, sy);
  }
  function end() {
    c.restore();
  }
  function inside(d, paint) {
    c.save();
    c.clip(new Path2D(d));
    paint();
    c.restore();
  }
  function rot(x, y, a) {
    return [x * cos(a * deg) - y * sin(a * deg), x * sin(a * deg) + y * cos(a * deg)];
  }
  function tween(u, a, b) {
    return [lerp(a[0], b[0], u), lerp(a[1], b[1], u)];
  }

  // Anticipation, takeoff, contact and recovery windows.
  const lift = pose === 'hover' ? beat(0.095, 0.245, 0.774, 0.93) : 0;
  const soar = pose === 'hover' ? beat(0.04, 0.17, 0.83, 0.98) : 0;
  const roar = pose === 'roar' ? beat(0.205, 0.334, 0.625, 0.82) : 0;
  const breathe = pose === 'flame' ? beat(0.232, 0.325, 0.715, 0.86) : 0;
  const breath = pose === 'flame' ? beat(0.308, 0.393, 0.683, 0.798) : 0;
  const ready = pose === 'claw' ? beat(0.048, 0.21, 0.272, 0.385) : 0;
  const leap = pose === 'claw' ? beat(0.262, 0.402, 0.52, 0.765) : 0;
  const slash = pose === 'claw' ? ramp(0.327, 0.525) : 0;
  const swipe = pose === 'claw' ? beat(0.262, 0.371, 0.51, 0.657) : 0;
  const twist = pose === 'tail' ? beat(0.067, 0.235, 0.303, 0.485) : 0;
  const sweep = pose === 'tail' ? beat(0.294, 0.547, 0.59, 0.863) : 0;
  const crouch = [
    beat(0.01, 0.103, 0.11, 0.205) + beat(0.834, 0.935, 0.943, 1),
    beat(0.03, 0.18, 0.195, 0.31),
    beat(0.055, 0.177, 0.198, 0.32),
    ready + 0.55 * beat(0.45, 0.57, 0.615, 0.805),
    twist
  ][poses.indexOf(pose)];
  const air = lift * (1 + 0.055 * osc(3, 0.58));
  const heave = osc(2) * 3;
  const catchAir = pose === 'hover' ? cos(3 * cycle + 1.92) : 0;
  const pitch =
    -1.1 * osc(1) + 5 * roar - 10 * breathe + 7 * ready - 17 * leap - 7 * twist + 12 * sweep - 3 * air;
  const X =
    254 +
    2.5 * osc(1) +
    3 * soar * osc(2) +
    14 * roar +
    43 * breathe +
    26 * ready -
    29 * leap -
    13 * twist +
    25 * sweep;
  const Y = 340 - heave + 15 * crouch - 64 * air - 13 * roar + 10 * breathe - 12 * leap - 12 * sweep;
  const position = (x, y) => {
    const p = rot(x, y, pitch);
    return [X + p[0], Y + p[1]];
  };
  const headX = -32 + 3 * osc(1) + 25 * roar - 9 * breathe - 11 * leap - 8 * twist + 5 * sweep + 7 * crouch;
  const headY = -187 + 2 * osc(2) - 12 * roar + 18 * breathe + 26 * crouch + 17 * leap + 11 * lift + 6 * sweep;
  const angle =
    12 +
    2 * osc(1) +
    34 * roar +
    9 * breathe -
    10 * crouch +
    4 * leap -
    8 * air -
    2 * sweep +
    roar * 1.7 * osc(15);
  const jaw = 1.2 + roar * (39 + 1.2 * osc(12)) + 34 * breathe + 14 * leap + 11 * sweep + 6 * lift;
  const blink = 1 - 0.974 * (beat(0.033, 0.055, 0.065, 0.086) + beat(0.883, 0.903, 0.912, 0.937));
  const wingLift = clamp(
    0.14 * osc(2, -0.45) -
      0.49 * crouch +
      soar * (0.95 * catchAir - 0.04) +
      roar * 0.85 -
      0.21 * breathe +
      0.22 * leap -
      0.33 * twist +
      0.66 * sweep,
    -1,
    0.99
  );
  const flare =
    0.96 +
    0.06 * osc(4) +
    0.07 * osc(7) +
    0.36 * roar +
    0.32 * breathe +
    0.18 * air +
    0.18 * twist +
    0.26 * sweep;

  // Local flicker on the tail.
  function fire(x, y, k, tilt = 0) {
    group(x, y, tilt, k, k);
    const a = 6 * osc(6),
      b = 5 * osc(8, 0.24),
      d = osc(5, 0.3) * 7;
    const outer = `M-4 1 Q-25 -7 -16 -35 Q-13 -24 -10 -25 C-15 -43 ${-3 + a} -49 ${-9 + a} -69 Q${13 + b} -47 7 -36 Q15 -41 14 -47 Q25 -29 14 -23 Q19 -24 22 -31 Q23 -8 7 -2 L1 3Z`;
    path(outer, shade(0, -64, 0, 2, '#e35538', '#fa6932', '#e44626'), '#a74629', 1.3);
    path(
      `M-1 1 Q-16 -8 -13 -25 Q-4 -18 -6 -31 Q${4 + b} -47 ${-4 + a} -56 Q9 -45 4 -26 Q13 -31 13 -37 Q17 -22 11 -15 L17 -19 Q14 -6 5 -2Z`,
      '#ffae29'
    );
    path(
      `M1 0 Q-12 -4 -9 -19 L-4 -13 Q-2 -16 -4 -24 Q${1 + a * 0.5} -23 ${3 + d * 0.55} -40 Q9 -31 6 -13 L12 -21 Q13 -6 1 0`,
      '#fff076'
    );
    path('M0 -1 Q-6 -5 -3 -14 Q-1 -10 1 -10 L3 -20 Q7 -5 0 -1', '#fffadb');
    for (let n = 0; n < 3; n++) {
      const u = (t * 4 + n * 0.333) % 1;
      const px = (n % 2 ? 1 : -1) * (10 + 6 * sin(phase + n) + u * 6);
      const py = -40 - u * 34;
      oval(px, py, (1.7 - u) * sin(pi * u), 4 * sin(pi * u), n === 0 ? '#fff18e' : '#ff8940', 0.3 * osc(5));
    }
    end();
  }

  // The wrist leads, the outer spar follows, and the two trailing scallops lag behind it.
  function wing(side) {
    const [x, y] = position(side * 17, -91);
    const near = side > 0;
    const up = clamp(wingLift + side * (0.06 + 0.07 * osc(2)), -1, 1);
    const delay = up + soar * 0.48 * sin(3 * cycle + 1.92);
    const width = Math.min(
      side < 0 ? x - 11 : 501 - x,
      (near ? 210 : 212) *
        (1 -
          0.18 * crouch -
          0.22 * breathe -
          0.07 * ready -
          0.18 * twist -
          0.17 * sweep -
          0.12 * roar +
          0.09 * soar)
    );
    const high = Math.max(42 - y, -117 - 37 * up + 6 * crouch);
    const endY = 32 - 83 * delay - 37 * up + 5 * osc(2, 0.16) + 13 * sweep;
    const midY = 29 - 40 * up - 33 * delay + 5 * osc(2, -0.3);
    const lowY = 32 - 22 * up - 13 * delay;
    const wrist = (near ? 95 : 115) + 10 * up,
      far = 197;
    group(x, y, 0, (side * width) / 204, 1);
    const edge = `M-4 14 Q15 -6 38 -13 Q60 -21 ${wrist - 8} ${high + 4} Q${wrist + 12} ${high - 5} 142 ${high + 17} L174 ${lerp(high, endY, 0.355)} Q201 ${lerp(high, endY, 0.65)} ${far} ${endY}`;
    const fold = ` Q177 ${endY - 72} 151 ${midY - 59} Q114 ${midY - 64} 101 ${midY} Q84 ${midY - 39} 62 ${lowY - 30} Q43 ${lowY - 31} 49 ${lowY} Q24 6 -4 14`;
    const outline = edge + fold + 'Z';
    path(outline, shade(96, high, 143, midY, '#125163', near ? '#388b9f' : '#287888', '#62b6bb'), ink, 2.3);
    inside(outline, () => {
      path(`M-1 20 L77 -114 L${wrist + 6} ${high} Q75 -9 101 ${midY} L92 71 L0 70Z`, '#125668');
      path(
        `M${wrist - 2} ${high + 7} Q70 ${midY - 26} 75 ${lowY - 13} Q46 ${lowY - 16} 31 2 Q44 -65 85 -110Z`,
        '#1d7180'
      );
      path(
        `M${wrist + 5} ${high + 8} L151 ${high + 26} L177 ${lerp(high, endY, 0.44)} L192 ${endY - 17} Q158 ${endY - 65} 130 ${midY - 63} L120 ${midY - 52} L111 ${midY - 57}Z`,
        near ? '#449eae' : '#4196a6'
      );
      path(
        `M${wrist + 14} ${high + 18} L141 ${high + 32} L159 ${lerp(high, endY, 0.38)} L145 ${high + 35} L138 ${high + 33} L152 ${high + 45} Z`,
        '#8cc4c83d'
      );
      path(`M${wrist + 1} ${high + 8} Q${wrist - 7} ${high + 64} 101 ${midY} L117 ${midY - 61}Z`, '#144859a6');
      line(`M${wrist + 2} ${high + 8} Q87 ${midY - 65} 101 ${midY}`, '#163440', 1.8);
      line(`M${wrist - 3} ${high + 7} Q69 ${lowY - 35} 49 ${lowY}`, '#0e3e50', 1.3);
    });
    line(`M${wrist + 17} ${high + 26} l19 10 -9 -2 7 5`, '#7abfc55a', 2.7);
    const rib =
      edge +
      ' L190 ' +
      (endY - 22) +
      ' Q187 ' +
      lerp(high, endY, 0.58) +
      ' 168 ' +
      lerp(high, endY, 0.385) +
      ' L140 ' +
      (high + 24) +
      ' Q' +
      (wrist + 12) +
      ' ' +
      (high + 3) +
      ' ' +
      (wrist - 2) +
      ' ' +
      (high + 14) +
      ' Q61 -12 47 -5 Q21 6 2 24Z';
    path(rib, shade(70, high, 90, 0, '#f5ab65', '#ca7342', '#a55c38'), ink, 1.7);
    const q = wrist - 7;
    path(
      `M${q - 8} ${high + 21} L${q - 2} ${high + 3} Q${q - 23} ${high - 22} ${q - 12} ${high - 21} Q${q - 8} ${high - 20} ${q + 5} ${high + 1} L${q + 15} ${high}`,
      orange,
      ink,
      1.95
    );
    path(`M${q - 6} ${high + 12} L${q} ${high + 2} L${q + 21} ${high + 2} L${q + 12} ${high + 6}Z`, '#ffd391');
    line(fold.replace(' Q177', `M197 ${endY} Q177`), ink, 1.65);
    end();
  }
  // Curved, tapered tail. Its far end crosses the ground plane during the turn.
  const tipX =
    432 + 15 * osc(2, 0.5) + 12 * roar + 4 * air + 12 * twist - 345 * sweep - 8 * leap + 22 * breathe;
  const tipY = 321 - 16 * osc(2) - 18 * air - 6 * roar - 51 * twist + 68 * sin(sweep * pi) - 51 * sweep;
  let foreground;
  function tail() {
    const [baseX, baseY] = position(-65, -15);
    const edgeY = 390 + 6 * osc(1) * soar - 61 * air + 3 * crouch;
    const root = `M${baseX + 16} ${baseY} C${baseX - 75} ${baseY - 28} ${baseX - 122} ${edgeY + 16} ${baseX - 69} ${edgeY + 9} Q${baseX - 30} ${edgeY + 8} ${X + 20} ${edgeY - 5} L${X + 52} ${edgeY - 26}Z`;
    path(root, shade(122, baseY, 130, edgeY, '#d48953', '#bf6742', '#975031'), ink, 1.9);
    inside(root, () => {
      path(`M${baseX - 113} ${edgeY - 20} q38 16 114 -19 l120 25 -30 40 -200 9Z`, '#b99d72');
      line(`M${baseX - 98} ${edgeY - 16} q32 11 97 -20`, brown, 1.25);
      path(`M${baseX - 85} ${edgeY - 26} q25 -48 73 -31 q-21 1 -26 5 l10 0 q-29 3 -57 26`, '#ec9b5b');
    });
    const startX = X + 4,
      startY = edgeY - 22;
    const endX = tipX,
      endY = tipY;
    const k = sweep;
    const p0 = [startX, startY],
      p1 = [X + 113, edgeY + 6],
      p2 = [tipX - 17, edgeY - 13],
      p3 = [endX, endY];
    const p01 = tween(0.5, p0, p1),
      p12 = tween(0.5, p1, p2),
      p23 = tween(0.5, p2, p3);
    const mp = tween(0.5, p01, p12),
      np = tween(0.5, p12, p23);
    const f = eased(k * 1.4);
    const elbow = tween(f, tween(0.5, mp, np), [421, 385]);
    const shaft = [p0, tween(f, p01, [X + 62, 321]), tween(f, mp, [420, 325]), elbow];
    const arc = [elbow, tween(f, np, [423, 473]), tween(f, p23, [tipX + 56, 493]), p3];
    const top = [],
      belly = [],
      bottom = [],
      mid = [];
    for (let n = 0; n <= 42; n++) {
      const [A, B, C, D] = n < 21 ? shaft : arc;
      const a = n < 21 ? n / 21 : (n - 21) / 21,
        b = 1 - a;
      const val = i => b * b * b * A[i] + 3 * b * b * a * B[i] + 3 * b * a * a * C[i] + a * a * a * D[i];
      const delta = i => b * b * (B[i] - A[i]) + 2 * b * a * (C[i] - B[i]) + a * a * (D[i] - C[i]);
      const x = val(0),
        y = val(1),
        dx = delta(0),
        dy = delta(1);
      const len = Math.hypot(dx, dy) || 1,
        R = 5 + 16 * (1 - n / 42) ** 2 + 9 * k * sin((pi * n) / 42);
      const pt = v => [x + (R * v * dy) / len, y - (R * v * dx) / len];
      top.push(pt(1));
      belly.push(pt(-0.3));
      bottom.push(pt(-1));
      mid.push(pt(0.73));
    }
    const strip = offset => {
      const upper = top.slice(offset),
        lower = bottom.slice(offset),
        part = belly.slice(offset);
      poly(
        upper.concat(lower.slice().reverse()),
        shade(X, startY, tipX, tipY, '#b8643b', '#e49151', '#ffb562')
      );
      poly(part.concat(lower.slice().reverse()), '#e8cc98');
      poly(mid.slice(offset).concat(upper.slice().reverse()), '#ffd99a8a');
      [upper, lower, part].forEach((pts, i) =>
        line(`M${pts.map(pt => pt.join(' ')).join(' L')}`, i === 2 ? brown : ink, i === 2 ? 1.1 : 1.8)
      );
    };
    strip(0);
    if (sweep > 0.25) foreground = () => strip(20);
  }
  function frontTail() {
    foreground?.();
    fire(tipX, tipY, flare, -7 + 9 * osc(2) + 8 * roar - 24 * sweep);
  }

  // Grounded feet stay in stage space while the hips and shoulders turn.
  function leg(side) {
    const far = side === 1;
    const hip = position(side * 54, -14);
    const footX =
      (far ? 346 : 164) +
      (far ? 1 : -1) * crouch * 1.5 +
      (far ? 48 : 33) * breathe -
      (far ? 14 : 25) * leap +
      air * (far ? -7 : 22) +
      sweep * (far ? 23 : 31);
    const footY =
      (far ? 403 : 409) - air * (far ? 36 : 26) - (far ? 5 * leap : 10 * ready) - sweep * (far ? 4 : 12);
    group(footX, footY, 0, side, 1);
    const x = (hip[0] - footX) * side,
      y = hip[1] - footY;
    const knee = 3 + 4 * crouch + 6 * air + 6 * (far ? leap : -leap);
    const d = `M${x - 24 - 6 * air} ${y - 14} C${x - 8} ${y - 45} ${knee + 17} ${y * 0.8} ${knee + 25} ${y * 0.58} Q${knee + 31} ${y * 0.44} 22 ${y * 0.22} Q20 -7 24 -3 L21 11 Q10 20 -19 11 Q-22 6 -24 -9 Q-22 -21 ${x - 12 - 3 * air} ${y * 0.38} C${x - 26} ${y * 0.47} ${x - 33 - 12 * air} ${y * 0.94} ${x - 24 - 6 * air} ${y - 14}Z`;
    path(
      d,
      shade(-24, y, -3, 6, far ? '#c97d49' : '#f1a966', far ? '#e99554' : '#ed9d5e', '#b76740'),
      ink,
      1.9
    );
    inside(d, () => {
      path(
        `M${x - 27} ${y - 23} C${x - 31} ${y - 4} ${x - 4} ${y * 0.48} ${knee - 17} ${y * 0.42} Q${knee + 2} ${y * 0.25} 20 -30 L13 -22 L22 -27 Q12 -16 0 -17 L6 -14 Q-24 -16 -34 -4 L-139 10 L-142 ${y - 28}Z`,
        far ? '#994f3795' : '#ad5b3877'
      );
      path(
        `M${x + 5} ${y - 14} Q${knee + 28} ${y * 0.93} ${knee + 15} ${y * 0.49} L${knee + 12} ${y * 0.56} L${knee + 10} ${y * 0.48} Q${knee - 7} ${y * 0.87} ${x + 5} ${y - 14}`,
        far ? '#f6ab64' : '#ffbf79'
      );
      oval(knee + 12, y * 0.62, 4, 8, '#ffe7ae96', 0.35);
      path(`M${x - 20} ${y - 9} q-8 6 1 23 l-1 -7 7 9Z`, '#e896543b');
      line('M-19 -10 Q-9 -15 -3 -13', brown, 1.1);
    });
    group(0, 1, far ? 6 : -5);
    path(
      'M-21 -5 Q-29 4 -21 12 Q-16 18 -7 14 Q-1 23 10 17 Q18 19 26 14 Q33 10 21 -7',
      shade(-6, -8, -7, 17, '#d7894c', '#eda465', '#c77140'),
      ink,
      1.7
    );
    line('M-10 6 L-8 13 M10 7 L10 14', brown, 1.4);
    for (let i = -1; i < 2; i++) {
      group(i * 18, 11 - (i ? 1 : -3), -i * 14 + 9, 0.9, 0.87 - air * 0.18);
      path(
        'M-7 2 Q-3 -7 4 0 Q9 7 5 17 Q1 12 -7 8Z',
        shade(-6, 5, 5, 5, '#89949a', '#fbfaf2', '#fffefa'),
        ink,
        1.6
      );
      end();
    }
    end();
    end();
  }

  function trunk() {
    const hx = headX,
      hy = headY;
    const w = 1.6 * osc(2) + 5 * roar + 2 * ready;
    const d = `M${hx - 10} ${hy + 3} C${hx - 7} ${hy + 61} -20 -111 -36 -82 C-42 -68 ${-62 - w} -46 ${-67 - w} -12 Q-82 42 -39 49 Q-3 57 41 41 Q101 22 61 -52 C50 -80 18 -87 15 -114 Q${hx + 22} ${hy + 50} ${hx + 19} ${hy - 8}Z`;
    path(d, shade(-36, -145, 45, 22, '#f4ab6c', '#e99c5d', '#e3904e', '#cb7144'), ink, 1.9);
    inside(d, () => {
      path(
        `M${hx + 9} ${hy + 10} Q${hx + 4} -120 2 -96 Q0 -107 10 -110 Q16 -91 26 -81 L20 -82 L59 -48 L80 5 L99 -45 L9 -225Z`,
        '#aa513385'
      );
      path(`M${hx - 6} ${hy + 15} q0 28 12 43 l-1 -10 l7 10 l-9 -37Z`, '#ffc783');
      path(
        `M-36 -78 Q-15 -113 ${hx - 6} ${hy + 28} Q${hx + 5} -117 -14 -94 L-17 -94 L-22 -84 L-25 -89 L-31 -72Z`,
        '#ffd48e'
      );
      path('M30 -76 Q75 -11 27 4 Q8 38 -86 1 L-80 75 L98 86 L83 -70Z', '#a6523377');
      path(
        'M-24 -78 Q-10 -96 18 -83 Q39 -67 40 -20 Q46 13 26 38 Q-14 58 -60 44 C-73 28 -62 -46 -24 -78Z',
        shade(-40, -71, 25, 35, '#fff3c4', '#ffeaad', '#dcc692'),
        '#784730',
        1.4
      );
      path(
        'M-58 -11 Q-35 -65 -17 -77 Q-3 -80 6 -79 C4 -36 -3 -19 -19 -11 L-15 -21 L-28 -5 L-28 -13 Q-42 0 -58 -11',
        '#fff6c1'
      );
      path('M-59 12 Q-16 37 16 -4 L12 7 Q31 -9 38 -37 Q42 -23 41 -3 Q44 36 20 43 L-53 56Z', '#b79f755e');
      path('M-45 29 Q-34 35 -7 31 L-20 36 L-5 37 Q-32 45 -52 42Z', '#fff0b54a');
      path('M-36 -70 Q-30 -72 -28 -80 L-29 -65 L-36 -50 Q-41 -50 -36 -70Z', '#ffd59788');
      path('M-51 15 Q-21 37 1 15 L-1 21 L10 14 Q-19 48 -51 15Z', '#dba5644d');
      path('M-35 -73 Q-21 -91 -8 -86 Q-23 -81 -35 -64Z', light);
    });
  }

  function claw(x, y, theta, scale) {
    group(x, y, theta, scale);
    path(
      'M-17 -8 Q-27 -3 -31 11 L-33 16 Q-30 21 -24 18 Q-20 13 -14 10 Q-15 14 -14 22 Q-10 27 -5 23 Q-2 16 1 14 Q4 16 10 23 Q17 25 18 18 Q18 12 11 7 Q7 1 13 -9',
      shade(-9, -12, 1, 19, '#da894b', '#f8ac65', '#e8904e'),
      ink,
      1.7
    );
    path('M-21 -1 Q-17 -8 -10 -7 L-14 -4 L-7 -5 Q-20 1 -24 6Z', '#ffd59b');
    line('M-15 10 Q-12 6 -8 6 M1 14 Q2 10 5 10', brown, 1);
    for (const [x0, y0, ang] of [
      [-29, 14, 34],
      [-10, 21, 11],
      [14, 20, -23]
    ]) {
      group(x0, y0, ang);
      path('M-4 0 Q-5 -5 2 -3 Q6 1 3 11 Q-1 5 -4 0Z', shade(-3, 2, 3, 2, '#b6b5af', '#ffffee'), ink, 1.5);
      end();
    }
    end();
  }

  function arm(side) {
    const near = side === 1;
    const sx = side * 21,
      sy = -90;
    const raise = roar * 0.75 + air * 0.65 + leap * 0.84 + crouch * 0.32;
    const a0 = near
      ? 10 - 32 * roar + 12 * breathe - 22 * air - 60 * ready + 45 * sweep
      : -2 + 17 * roar + 24 * breathe + 14 * air + 13 * crouch + 17 * leap;
    const swing = near ? swipe : 0;
    const a = lerp(a0, -42 + 184 * slash, swing);
    group(sx, sy, a, side * (1 + 0.42 * swing), 1);
    const A = 40 + 3 * osc(2) + 8 * raise,
      B = -5 - 6 * raise,
      C = 68 + 11 * raise + 18 * swing,
      D = 26 - 15 * raise + 3 * osc(2, 0.35) + 6 * swing;
    const shape = `M-4 -7 Q4 -16 19 -12 Q28 -11 ${A} ${B - 9} Q${A + 8} ${B - 11} ${A + 16} ${B + 1} Q${C - 4} ${D - 15} ${C + 6} ${D - 6} L${C - 9} ${D + 5} Q${A + 5} ${B + 19} ${A - 4} ${B + 9} Q4 13 -5 5`;
    path(shape, shade(6, -10, 26, 9, near ? '#ffaf66' : '#e49251', '#e69753', '#cb7644'), ink, 1.8);
    inside(shape + 'Z', () => {
      line(`M-2 5 Q18 12 ${A - 2} ${B + 8} Q${A + 5} ${B + 15} ${C - 7} ${D + 4}`, '#ac5e3f', 5);
      path('M7 -11 Q15 -15 24 -8 L17 -8 L21 -6 L9 -7Z', '#ffca8d');
    });
    line(`M${A - 4} ${B + 7} l4 -6`, brown, 1.1);
    claw(C, D - 1, (near ? 3 : -3) - 70 * swing * slash, 0.92 + 0.47 * swing);
    end();
  }

  function head() {
    group(headX, headY, angle);
    // Far horn, open mouth, lower jaw.
    path(
      'M-26 -16 Q-12 -30 -3 -30 Q21 -37 36 -32 Q40 -30 35 -26 L11 -19 L8 -8Z',
      shade(0, -40, 0, -22, '#f7af71', '#bd6a40'),
      ink,
      1.8
    );
    const tip = rot(-49, -1, -jaw);
    if (jaw > 1) {
      const d = `M-60 -2 Q-37 -3 -12 -1 L-8 11 Q-12 ${tip[1] + 7} ${tip[0] - 10} ${tip[1] + 7}Z`;
      path(d, '#702837', ink, 1.65);
      inside(d, () =>
        path(
          `M-60 ${tip[1] + 1} Q-50 ${tip[1] - 10} -31 ${tip[1] - 10} Q-18 ${tip[1] - 10} -18 ${tip[1] + 4} L-64 ${tip[1] + 13}Z`,
          '#ee7880'
        )
      );
    }
    group(-11, 4, -jaw, 1, 0.73 + 0.27 * clamp(jaw / 17));
    path(
      'M-48 0 Q-56 -4 -54 4 C-52 15 -32 18 -15 16 Q-3 15 3 8 L8 1 Q-7 5 -25 2Z',
      shade(-27, 1, -29, 17, '#e89157', '#f2aa68', '#b8653d'),
      ink,
      1.75
    );
    path('M-47 5 Q-38 13 -16 11 L-3 8 Q-22 22 -43 11Z', '#ffc380');
    if (jaw > 6) path('M-45 1 L-43 -7 L-37 2Z', '#fff6e7', ink, 1.3);
    end();
    const face =
      'M-9 18 Q-19 14 -24 7 Q-38 3 -51 5 L-61 4 Q-72 0 -69 -12 Q-68 -15 -62 -12 L-52 -14 L-48 -18 Q-43 -18 -41 -14 L-30 -14 Q-20 -29 -6 -28 Q6 -28 15 -22 Q35 -24 50 -15 Q55 -11 50 -8 Q35 -10 17 -9 Q16 3 21 14';
    path(face, shade(-31, -29, -23, 16, '#ffb873', '#e99a58', '#e08d53'), ink, 1.9);
    path('M-14 13 L-25 8 L-14 8 Q0 7 5 -5 L2 3 L9 -1 Q6 12 16 23 L3 17 L5 24Z', '#bf693e8a');
    path('M12 -18 Q31 -22 50 -12 L40 -13 L42 -12 Q23 -14 13 -12Z', '#f8b571');
    path('M-52 -13 L-44 -16 L-31 -13 L-32 -10 L-54 -9 Q-62 -4 -66 -9 L-65 -11 L-58 -10Z', '#ffcf8b');
    path('M-16 -22 Q-5 -28 6 -22 L-1 -23 L6 -21 L-6 -21 L-2 -20Z', '#ffc584');
    // Brow, iris and highlights.
    group(-13, -13, 0, 1.02, blink * 1.07);
    const eye = 'M-15 -5 Q-5 -4 12 -9 Q8 -2 8 7 Q-5 6 -15 -5Z';
    path(eye, '#fffbe9', ink, 1.65);
    inside(eye, () => {
      oval(-4, -1, 5.3, 8, '#124152', -0.18);
      oval(-4, -1, 3.1, 6.5, '#131922', -0.14);
      oval(-3.5, 3, 2, 1.4, '#56b0bc');
      oval(-5.5, -3, 1.4, 1.5, 'white');
    });
    end();
    line('M-28 -18 Q-15 -16 1 -23', ink, 2.2);
    path('M-30 -15 Q-20 -20 0 -23 Q-15 -14 -22 -14Z', '#ae613b');
    line('M-28 -18 Q-14 -16 -2 -22', ink, 1.5);
    path('M-52 -9 l6 1 -1.5 3Z', ink);
    line('M-65 -9 l1 2 M-24 6 Q-12 6 -8 11', ink, 1.45);
    path('M-57 3 L-55 13 Q-50 11 -49 3Z', '#fffaed', ink, 1.5);
    path('M-34 4 L-32 11 L-29 5Z', '#fff6da', ink, 1.2);
    end();
  }

  function embers(amt, px, py, spread, size) {
    for (let i = 0; i < 16; i++) {
      const r = (t * 6 + i * 0.316) % 1;
      const a = (i % 2 ? -1 : 1) * (0.05 + (0.4 * (i % 5)) / 4);
      const p = px - r * spread;
      const q = py + sin(a) * r * size - 25 * r * r;
      if (p < 7 || q < 8) continue;
      const z = amt * (1 - r) * sin(r * pi);
      oval(p, q, 7 * z, 3 * z, i % 3 ? '#fff3a5' : '#ff8231', -a, i % 2 ? '#fd9e41' : '#f3612d', z);
    }
  }

  function plume() {
    const d = rot(-52, 22, angle);
    const [x, y] = position(headX + d[0], headY + d[1]);
    if (breath > 0.001) {
      const len = (x - 22 - 6 * osc(7)) * breath;
      group(x, y, 11 + 1.6 * osc(4), -len / 155, breath * (1 + 0.085 * osc(6)));
      const w = osc(10),
        h = osc(7, 0.8),
        r = osc(9, -0.5);
      function tongue(scale, col, inner) {
        group(0, 0, 0, scale);
        const outline = `M-6 -6 Q14 -19 46 ${-12 + w * 5} Q55 -12 58 -21 L56 -27 Q72 ${-20 + 6 * r} 78 -24 Q91 ${-29 + 2 * h} 93 -44 Q107 -42 106 -34 Q127 ${-52 + 7 * h} 140 ${-48 + w * 7} Q125 -36 121 -24 Q136 ${-32 - w * 8} 151 -19 Q144 -18 138 -8 Q151 -7 157 0 Q138 1 131 12 Q126 ${27 + 6 * w} 142 24 Q132 ${36 + 4 * r} 111 28 Q111 36 120 ${42 + w * 6} Q100 41 88 ${28 + h * 7} Q79 26 68 30 L74 21 Q58 ${11 + 7 * h} 40 17 Q29 18 33 12 Q21 16 -6 5Z`;
        path(outline, col, inner ? null : '#bb4431', 1.7);
        end();
      }
      tongue(1, '#f5632b', false);
      tongue(0.87, '#ffa229', true);
      path(
        'M0 -4 Q26 -6 47 -2 Q62 0 79 -14 L79 -7 Q92 -8 105 -23 Q108 -12 97 -6 Q117 -10 131 -5 L118 2 L134 12 Q119 7 112 12 L115 20 Q92 10 78 15 L76 10 Q56 4 27 6 L0 3Z',
        '#fff07a'
      );
      path('M-2 -3 Q41 -7 59 0 L82 -5 L73 0 L105 4 L69 7 L48 3 L0 3Z', '#fffdde');
      end();
      embers(breath, x - 5, y - 6, len, 161);
    }
    if (roar > 0.01) {
      group(x - 13, y - 13, -34, roar);
      for (let i = 0; i < 3; i++) {
        const h = (t * 5 + i / 3) % 1;
        const r = 32 + h * 72;
        c.globalAlpha = sin(pi * h) * roar * 0.85;
        path(
          `M${-r + 6} -39 Q${-r - 17} -3 ${-r + 2} 38 Q${-r - 28} 0 ${-r + 6} -39Z`,
          '#fffee3',
          '#f68d3c',
          1.2
        );
      }
      end();
    }
  }

  function streaks() {
    if (pose === 'claw' && t > 0.354 && t < 0.593) {
      const a = beat(0.354, 0.457, 0.497, 0.593);
      const k = eased((t - 0.354) / 0.239);
      group(257, 245, -21 + 24 * k);
      c.globalAlpha = a;
      for (let i = -1; i <= 1; i++) {
        group(i * 23, -i * 9, 4 * i);
        const x = -82 - 24 * k;
        const y = -122 + 86 * k;
        const endY = 106 + 38 * k;
        path(`M45 ${y} Q${x} 0 ${x - 53} ${endY} Q${x - 37} 34 45 ${y}`, '#ffc34a');
        path(`M35 ${y + 9} Q${x} 0 ${x - 50} ${endY - 10} Q${x - 19} 23 35 ${y + 9}`, '#fffde4');
        end();
      }
      end();
    }
    if (sweep > 0.35) {
      group(255, 315, 4);
      c.globalAlpha = (sweep - 0.35) * 1.17;
      path('M-188 -68 Q-172 177 96 139 Q-157 185 -188 -68', '#fff9c1');
      path('M-211 -23 Q-155 140 -63 138 Q-174 145 -211 -23', '#ffb74e');
      path('M-171 46 Q-98 164 46 152 Q-107 174 -171 46', '#fff9db');
      end();
    }
  }

  // Back-to-front paint order.
  tail();
  wing(-1);
  wing(1);
  leg(1);
  group(X, Y, pitch);
  arm(-1);
  trunk();
  end();
  leg(-1);
  group(X, Y, pitch);
  arm(1);
  head();
  end();
  frontTail();
  plume();
  streaks();
  c.restore();
}
