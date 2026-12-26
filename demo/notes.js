// 首頁的裝飾動畫，全部畫在鋪滿首頁的一張 canvas 上，只在首頁那一屏裡運作：
//   1. 平常：隨機冒出 tap / touch，slide 和 hold 從左上角或右上角斜切，同時最多兩顆
//   2. 放置：隨機播一段真實譜面（idle/*.json），note 從中間飛出
// 造型、尺寸、時間曲線取自 MaiMotionDemo 的盤面（noteShape / touch / disc / notes / DiscStage）。
// 螢幕更新幾次就畫幾次：位置只由 requestAnimationFrame 給的時間算出來，60 到 240 Hz 的快慢都一樣。
// 顏色只用 logo 那個 X 的粉紅和藍（--pink、--blue）。濃淡交給 CSS 的 opacity，這裡照不透明畫，重疊的 note 才不會越疊越濃。
// 用法：const m = maidxMotion({...}); m.setEnabled(false) 可以整個關掉
// radius 是剛好放進畫面的盤面半徑，平常的 note 照這個大小。board 是放置播放的盤面：x、y 是圓心在畫面的百分之幾；size 是圓的大小，100 剛好放進畫面，再大就會凸出去；note 是 note 的大小，100 和平常的一樣大
window.maidxMotion = ({canvas, radius, board = {x: 50, y: 50, size: 100, note: 100}, avoid, canIdle, pick, idleMs = 8000}) => {
  /* ---------- 可以調的數字（時間都是秒） ---------- */
  const MOST = 2;            // 平常的 note 同時最多幾顆，slide 和 hold 也算
  const FLY = .3;            // 從內圈飛到鍵位要多久：調大飛得慢，同時在畫面上的 note 也變多
  const TOUCH = .5;          // touch 從出現到合起來要多久：調大收得慢
  const FADE = .4;           // 打完之後多久淡完：調大殘影留得久
  const FOLLOW = .11;        // 捲動時 note 追上捲軸的快慢：調大更拖（.11 是 0.25 秒追到九成）
  const HEAD = .15;          // hold 的頭停在畫面邊緣時，中心離邊緣多遠（鍵位半徑的幾倍）：小於 .12 頭會被切掉
  const NEAR = [.22, .35];   // tap、touch 的深度：捲 100px 就往下移 22～35px，每顆隨機；調大跟得多
  const FAR = [.1, .18];     // slide、hold 的深度
  const CHART = .18;         // 放置播放時整個譜面的深度
  const VEIL = .2;           // 往下捲時畫布底部淡出的高度（幾成畫面高）：調大化開得早。沒有它，首頁比一屏長的設計會看到 note 在畫布邊緣被切平
  const STALL = .25;         // 兩格隔超過這麼久就當成卡住，回來從原本的位置接著播
  const SHRINK = [1, .75, .5]; // 掉格時畫布解析度降成幾倍，一次降一階

  const {PI, min, max, round, floor, ceil, sin, cos, sqrt, exp, hypot, atan2, random} = Math, TAU = PI * 2;
  const rand = (a, b) => a + random() * (b - a), clamp = v => v > 0 ? v < 1 ? v : 1 : 0, step = (t, a, b) => clamp((t - a) / (b - a));
  const out = t => 1 - (1 - t) ** 3, smooth = t => t * t * (3 - 2 * t);
  const tint = (name, white = 0) => { const n = parseInt(getComputedStyle(canvas).getPropertyValue(name).trim().slice(1), 16); return `rgb(${[n >> 16, n >> 8 & 255, n & 255].map(v => round(v + (255 - v) * white))})`; };
  const PINK = tint('--pink'), LIGHT = tint('--pink', .45), BLUE = tint('--blue');

  /* ---------- 造型：先畫成圖，播放時只貼圖 ---------- */
  // 座標一律用盤面單位：圓心 (0, 0)、鍵位半徑 1、y 向下。引擎的像素尺寸量自半徑 480 的盤面
  const PX = 1 / 480, RING = .0852, BAND = 20.4 * PX, HELD = 23.8 * PX, RIM = 3.4 * PX, FAN = .5 / 4.8;
  const c = canvas.getContext('2d');
  let W = 0, H = 0, R = 1, density = 0, art, unit = 1, zoom = 1, ox = 0, oy = 0, still = 0; // 盤面座標 × unit ＝ 畫布像素；(ox, oy) 是圓心，still 是還沒加上捲動的 oy；note 自己的尺寸另外乘 zoom

  const stroke = (g, w, color) => { g.lineWidth = w; g.strokeStyle = color; g.stroke(); };
  const fill = (g, color) => { g.fillStyle = color; g.fill('evenodd'); };
  const ring = (g, r, from = 0, to = TAU) => { g.beginPath(); g.arc(0, 0, r, from, to); };
  const loop = (g, pts) => { pts.forEach(([x, y], i) => i ? g.lineTo(x, y) : g.moveTo(x, y)); g.closePath(); };
  const shade = (g, [x1, y1], [x2, y2]) => { const s = g.createLinearGradient(x1, y1, x2, y2); s.addColorStop(0, PINK); s.addColorStop(.17, PINK); s.addColorStop(1, LIGHT); return s; };
  const dot = (g, r, color) => { ring(g, r); fill(g, color); };

  function tap(g) { // 環帶切成四段，每段順時針由深到淺
    for (let q = 0; q < 4; q++) {
      const a = q * PI / 2, b = a + PI / 2;
      ring(g, RING, a, b + .02); stroke(g, BAND, shade(g, [RING * cos(a), RING * sin(a)], [RING * cos(b), RING * sin(b)]));
    }
    for (const s of [1, -1]) { ring(g, RING + s * (BAND - RIM) / 2); stroke(g, RIM, '#fff'); }
    dot(g, .016, PINK);
  }
  function star(g) { // 大星挖掉小星，外緣和孔緣各露一圈白邊
    const band = (...sizes) => { g.beginPath(); for (const r of sizes) loop(g, Array.from({length: 10}, (_, k) => [cos(k * PI / 5) * r / (k % 2 + 1), sin(k * PI / 5) * r / (k % 2 + 1)])); };
    band(.122, .0586); fill(g, '#fff'); band(.106, .0746); fill(g, BLUE); dot(g, .013, BLUE);
  }
  function bar(g, band, len) { // 長六角形，頭朝 +x，len 是頭尾中心的距離
    const line = w => { const s = w / sqrt(3), h = len / 2; return [[h + 2 * s, 0], [h + s, w], [-h - s, w], [-h - 2 * s, 0], [-h - s, -w], [h + s, -w]]; }, pts = line(RING);
    g.beginPath(); loop(g, pts); stroke(g, band, LIGHT);
    pts.forEach((p, i) => { const q = pts[(i + 1) % 6]; g.beginPath(); g.moveTo(...p); g.lineTo(...q); stroke(g, band, shade(g, p, q)); });
    for (const s of [1, -1]) { g.beginPath(); loop(g, line(RING + s * (band - RIM) / 2)); stroke(g, RIM, '#fff'); }
  }
  const FAN_CORNERS = [[-.515, -.071, -.586, 0, -.515, .071], [.243, .829, .414, 1, .414, .759], [.414, -.759, .414, -1, .243, -.829]]; // 每個圓角：起點、頂點、終點
  function fan(g, white, blue) { // touch 的一片直角三角形，尖端朝 -x，原點是內心；倍率是對內心縮放，給兩個就是中間挖空
    for (const [sizes, color] of [[white, '#fff'], [blue, BLUE]]) {
      g.beginPath();
      for (const k of sizes) { FAN_CORNERS.forEach((p, i) => { const [x0, y0, vx, vy, x1, y1] = p.map(v => v * FAN * k); i ? g.lineTo(x0, y0) : g.moveTo(x0, y0); g.quadraticCurveTo(vx, vy, x1, y1); }); g.closePath(); }
      fill(g, color);
    }
  }
  const core = g => { dot(g, .026, '#fff'); dot(g, .0177, BLUE); };
  function chevron([ax, ay], [bx, by]) { // 軌道的「＞」，朝 +x；a、b 是兩翼中心，WiFi 的兩翼越來越開
    const p = new Path2D(), h = .023, tip = .015; loop(p, [[ax - h, ay], [ax + h, ay], [tip + h, 0], [bx + h, by], [bx - h, by], [tip - h, 0]]); return p;
  }
  const ARROW = chevron([-.015, -.064], [-.015, .064]), arrow = (g, p) => { g.fillStyle = BLUE; g.fill(p); };
  const gap = (g, p) => { g.lineJoin = 'round'; g.lineWidth = 6 * PX; for (const back of [0, -.012]) { g.translate(back, 0); g.fill(p); g.stroke(p); } }; // 箭頭外圍一圈，加上往後錯開的一份

  const bake = (w, h, draw) => { // 圖畫成兩倍大，貼的時候縮回來：note 停在半個像素的位置時邊緣才不會糊。盤面很大時不用到兩倍，省記憶體
    const img = document.createElement('canvas'), k = min(unit * 2, max(unit, 2400)); img.width = ceil(w * k) + 2; img.height = ceil(h * k) + 2;
    const g = img.getContext('2d'); g.setTransform(k, 0, 0, k, img.width / 2, img.height / 2); draw(g);
    return {img, x: -img.width / 2, y: -img.height / 2, k: unit / k};
  };
  // hold 的長度一直在變：切成頭、尾、中段三張，只拉長中段。切口 CUT 要比內圈白邊的轉角（.035）更靠裡面
  const LONG = .4, CUT = .03;
  const bakeBar = band => ({
    whole: bake(.27, .23, g => bar(g, band, 0)),
    body: bake(LONG + 2 * CUT, .23, g => bar(g, band, LONG)),
    end: bake(.27, .23, g => { g.rect(CUT - .008, -1, 1, 2); g.clip(); g.translate(-LONG / 2, 0); bar(g, band, LONG); }),
  });
  const bakeTouch = (turn, white, blue) => ({
    turn, piece: bake(.13, .21, g => fan(g, white, blue)), // 四片各自移動，合起來之後換成一整張，淡出時才不會互相透出來
    whole: bake(.3, .3, g => { for (let i = 0; i < 4; i++) { g.save(); g.rotate(turn + i * PI / 2); g.translate(FAN * .586, 0); fan(g, white, blue); g.restore(); } core(g); }),
  });
  const border = new Path2D(), LOOP = FAN * 9.553; // touchHold 的圓角菱形外框，從正上方順時針；LOOP 是一圈多長
  for (let i = 0; i < 5; i++) { const v = (i - 1) * PI / 2, r = FAN * .88 * sqrt(2); border.arc(cos(v) * r, sin(v) * r, FAN * .4, i ? v - PI / 4 : v, i < 4 ? v + PI / 4 : v + .1); }

  const veil = document.createElement('canvas'); veil.width = 1; veil.height = 64; // 由上到下越來越實的一條，拉寬之後拿來擦
  { const g = veil.getContext('2d'), s = g.createLinearGradient(0, 0, 0, 64); s.addColorStop(0, '#0000'); s.addColorStop(1, '#000'); g.fillStyle = s; g.fillRect(0, 0, 1, 64); }

  const bakeAll = size => { // note 的一種大小用一組圖
    unit = size;
    return {unit, zoom: 1, tap: bake(.22, .22, tap), star: bake(.25, .25, star), arrow: bake(.08, .13, g => arrow(g, ARROW)), gap: bake(.13, .15, g => gap(g, ARROW)),
      touch: bakeTouch(0, [1, .36], [.903, .457]), touchHold: bakeTouch(PI / 4, [1], [.903]), core: bake(.06, .06, core), hold: bakeBar(BAND), held: bakeBar(HELD), dot: bake(.04, .04, g => dot(g, .016, PINK))};
  };
  let stale = true, calm, stage; // calm 是平常的 note，stage 是放置播放的（要用才準備；note 一樣大時共用同一組圖）
  const ready = () => stage ??= {...board.note === 100 ? calm : bakeAll(R * density * board.note / 100), unit: R * density * (board.size / 100), zoom: board.note / board.size};
  const use = (set, x, y, z) => { art = set; ({unit, zoom} = set); ox = canvas.width * x; still = canvas.height * y; oy = still + drift * z * density; }; // 接下來用哪一組圖、圓心在畫面的幾成、深度多少
  function resize() { // 尺寸或解析度變了才重畫這些圖
    stale = false;
    const w = canvas.clientWidth, h = canvas.clientHeight, d = min(devicePixelRatio || 1, 2) * SHRINK[level];
    if (w === W && h === H && d === density) return;
    W = w; H = h; density = d; R = radius(W, H); canvas.width = round(W * d); canvas.height = round(H * d);
    calm = bakeAll(R * d); stage = null; settle();
  }

  /* ---------- 貼圖 ---------- */
  const put = (s, x, y, a, b, size = 1, wide = size) => { // (a, b) 是朝向的單位向量；wide 只拉長朝向那一邊
    c.setTransform(a * wide * s.k, b * wide * s.k, -b * size * s.k, a * size * s.k, ox + x * unit, oy + y * unit); c.drawImage(s.img, s.x, s.y);
  };
  const face = (x, y, a, b) => { const k = unit * zoom; c.setTransform(a * k, b * k, -b * k, a * k, ox + x * unit, oy + y * unit); };
  function putArrow(x, y, a, b, wifi) { // 先把箭頭外圍擦掉一圈再畫，軌道交叉時才分得出一個一個（引擎墊黑邊，這裡露出背景）。WiFi 的箭頭很大，畫成圖太佔記憶體，直接填色
    c.globalCompositeOperation = 'destination-out'; if (wifi) { face(x, y, a, b); gap(c, wifi); } else put(art.gap, x, y, a, b);
    c.globalCompositeOperation = 'source-over'; if (wifi) { face(x, y, a, b); arrow(c, wifi); } else put(art.arrow, x, y, a, b);
  }
  function putBar(kit, x, y, a, b, len, size) { // (x, y) 是整條的正中央
    if (len < .002) return put(kit.whole, x, y, a, b, size);
    const dx = a * len / 2, dy = b * len / 2;
    put(kit.body, x, y, a, b, 1, (len / zoom + 2 * CUT) / (LONG + 2 * CUT)); put(kit.end, x + dx, y + dy, a, b); put(kit.end, x - dx, y - dy, -a, -b);
  }
  function putTouch(kit, x, y, left) { // left 是離判定還有幾秒：四片一開始幾乎不動，快到時一下子合起來
    if (left <= 0) return put(kit.whole, x, y, 1, 0);
    const apart = min(.3, max(0, (.42 - exp(-3.44 * clamp(left / TOUCH / .8) - .85)) * .75)), r = FAN * (.586 + 2 * apart) * zoom;
    for (let i = 0; i < 4; i++) { const t = kit.turn + i * PI / 2, a = cos(t), b = sin(t); put(kit.piece, x + a * r, y + b * r, a, b); }
    put(art.core, x, y, 1, 0);
  }

  // 從 (x, y) 朝 (a, b) 走多遠，hold 的頭會碰到畫面邊緣。hold 都照遊戲那樣收尾：頭停住，尾巴繼續往前，身體越來越短
  const wall = (p, d, o, size) => (((d < 0 ? HEAD * zoom * unit : size - HEAD * zoom * unit) - o) / unit - p) / d;
  const room = (x, y, a, b) => min(wall(x, a, ox, canvas.width), wall(y, b, still, canvas.height));

  /* ---------- 平常的 note：t 是出現後幾秒 ---------- */
  const AMBIENT = {
    tap(o, t) { const k = out(step(t, 0, .3)); c.globalAlpha = min(k, clamp((o.life - t) / FADE)); put(art.tap, o.x, o.y, o.a, o.b, k); },
    touch(o, t) { c.globalAlpha = min(step(t, 0, .25), clamp((o.life - t) / FADE)); putTouch(art.touch, o.x, o.y, o.life - FADE - t); },
    slide(o, t) { // 箭頭軌道先出現，星星再沿路滑過，走過的箭頭消失
      const n = max(1, round(o.len / .088)), e = smooth(step(t, .9, o.life - .1));
      for (let k = floor(e * n + .5); k < n; k++) { const u = (k + .5) / n, s = u * o.len; c.globalAlpha = step(t, u * .35, u * .35 + .3); putArrow(o.x0 + o.a * s, o.y0 + o.b * s, o.a, o.b); }
      c.globalAlpha = step(t, 0, .3); put(art.star, o.x0 + o.a * e * o.len, o.y0 + o.b * e * o.len, o.a, o.b);
    },
    hold(o, t) { // 整條切進來，頭碰到畫面邊緣就停住；尾巴也到了才淡掉
      const s = t * o.speed, head = min(s, o.stop), tail = min(s - o.size, o.stop), mid = (head + tail) / 2; c.globalAlpha = clamp((o.life - t) / FADE);
      putBar(s >= o.stop && tail < o.stop ? art.held : art.hold, o.x0 + o.a * mid, o.y0 + o.b * mid, o.a, o.b, head - tail);
      put(art.dot, o.x0 + o.a * head, o.y0 + o.b * head, 1, 0); if (tail < head) put(art.dot, o.x0 + o.a * tail, o.y0 + o.b * tail, 1, 0);
    },
  };
  let items = [], drift = 0, side = 1, nextTap = 0, nextCut = 0;
  function spawnTap(at) { // 避開文字和按鈕，也不和別的 note 疊在一起
    const base = canvas.getBoundingClientRect(), boxes = avoid().map(e => e.getBoundingClientRect()), pad = R * .18;
    for (let n = 0; n < 14; n++) {
      const px = rand(pad, W - pad), py = rand(pad, H - pad), z = rand(...NEAR), X = px + base.left, Y = py + base.top;
      if (boxes.some(b => X > b.left - pad && X < b.right + pad && Y > b.top - pad && Y < b.bottom + pad)) continue;
      const x = (px - W / 2) / R, y = (py - H / 2 - drift * z) / R, d = hypot(x, y) || 1; // 扣掉已經捲動的量，出生時才會剛好在選好的位置
      if (items.some(o => hypot(o.x - x, o.y - y) < .4)) continue;
      items.push({k: random() < .3 ? 'touch' : 'tap', at, life: rand(1.6, 2.4), z, x, y, a: x / d, b: y / d}); return;
    }
  }
  function spawnCut(at) { // 斜切左上角或右上角，左右輪流
    side = -side;
    const w = W / R / 2, h = H / R / 2, along = (H > W ? rand(.45, .62) : rand(.2, .33)) * 2 * w, drop = min(w, h) * 2 * rand(.38, .56);
    const ends = [[side * (w + .16), drop - h], [side * (w - along), -h - .16]]; if (random() < .5) ends.reverse();
    const [[x0, y0], [x1, y1]] = ends, len = hypot(x1 - x0, y1 - y0), a = (x1 - x0) / len, b = (y1 - y0) / len, z = rand(...FAR);
    if (random() < .55) { items.push({k: 'slide', at, life: 2.7, z, x0, y0, a, b, len}); return; }
    use(calm, .5, .5, z);
    const size = rand(.35, .7), stop = room(x0, y0, a, b), speed = (len + size + .3) / 2.4;
    items.push({k: 'hold', at, life: (stop + size) / speed + FADE, z, x0, y0, a, b, size, stop, speed});
  }
  function spawn() { // 照時間順序補 note。滿了就等最早消失的那顆走掉，那時輪到 slide / hold 的話讓它們先
    for (let at; (at = min(nextTap, nextCut)) <= clock;) {
      const ends = items.map(o => o.at + o.life).filter(t => t > at);
      if (ends.length >= MOST) { const free = min(...ends); nextCut = max(nextCut, free); nextTap = max(nextTap, free + rand(.1, .5)); }
      else if (nextCut <= nextTap) { spawnCut(at); nextCut += rand(2.6, 4.4); }
      else { spawnTap(at); nextTap += rand(.42, .95) * (W < 700 ? 1.6 : 1); }
    }
  }

  /* ---------- 放置播放 ---------- */
  // 照遊戲的出現方式：先在內圈原地放大（GROW 秒），再等速飛出去（FLY 秒）；slide 的軌道在判定前 LEAD 秒開始淡入
  const INNER = 1.225 / 4.8, GROW = FLY / .265 / 3.575, LEAD = FLY * 3.926913 / 3.575;
  const reach = left => INNER + (1 - INNER) * clamp(1 - left / FLY); // 離抵達還有 left 秒時，在幾倍半徑的地方
  const fade = (n, time) => time > n.e ? clamp(1 - (time - n.e) / FADE) : 1;
  let song = null, playing = false, zero = 0, lx = 0, ly = 0;
  const locate = (line, u) => { // 折線上進度 u 的位置，放進 lx、ly（每格都要算，不產生新物件）
    const last = line.length / 2 - 1, f = clamp(u) * last, i = min(floor(f), last - 1) * 2, k = f - i / 2;
    lx = line[i] + (line[i + 2] - line[i]) * k; ly = line[i + 1] + (line[i + 3] - line[i + 1]) * k;
  };
  const heading = (line, u, d) => { locate(line, u - d); const x = lx, y = ly; locate(line, u + d); return atan2(ly - y, lx - x); };

  function marks([mid, ...sides]) { // 沿路徑等距排箭頭
    let total = 0; for (let i = 2; i < mid.length; i += 2) total += hypot(mid[i] - mid[i - 2], mid[i + 1] - mid[i - 1]);
    const n = max(1, round(total / (sides.length ? .15 : .088) / zoom));
    return Array.from({length: n}, (_, i) => {
      const u = (i + .5) / n, t = heading(mid, u, .75 / n), a = cos(t), b = sin(t); locate(mid, u); const m = {x: lx, y: ly, a, b};
      if (sides.length) m.wifi = chevron(...sides.map(line => { locate(line, u); const dx = lx - m.x, dy = ly - m.y, k = 1 / zoom + .064 / hypot(dx, dy); return [(dx * a + dy * b) * k - .015, (dy * a - dx * b) * k]; }));
      return m;
    });
  }
  function prepare({notes, paths}) {
    let prev = null;
    for (const n of notes) {
      const touch = n.x !== undefined, bare = n.k === 'slide' && !n.h;
      n.e = max(n.t, n.e ?? n.b ?? 0); n.from = n.t - (touch ? TOUCH : bare ? LEAD : GROW + FLY); n.to = n.e + FADE;
      if (n.k === 'slide') n.lines = [...paths[n.p].slice(1), paths[n.p][0]];
      if (touch) continue;
      n.turn = (n.n - 2.5) * PI / 4; n.x = cos(n.turn); n.y = sin(n.turn);
      if (bare) continue;
      if (prev?.t === n.t && prev.n !== n.n) { const k = (n.n - prev.n + 8) % 8, from = k < 4 ? prev.turn : n.turn; n.arc = [from, from + min(k, 8 - k) * PI / 4]; } // 同時的兩顆，沿比較短的那一側連一段弧
      prev = n;
    }
    song = {notes, paths, slides: notes.filter(n => n.k === 'slide'), pairs: notes.filter(n => n.arc), end: max(...notes.map(n => n.to))};
  }

  const dash = [0, LOOP], SOLID = [];
  const NOTE = {
    tap(n, time) { const r = reach(n.t - time); put(art.tap, n.x * r, n.y * r, n.x, n.y, clamp((time - n.from) / GROW)); },
    hold(n, time) { // 頭尾各自飛；按住的時候粗一點。鍵位在畫面外的，頭停在畫面邊緣，所以按住和淡出都提早，now 就是提早後的時間
      const stop = clamp(max(INNER, room(0, 0, n.x, n.y))), now = time + (1 - stop) / (1 - INNER) * FLY;
      const head = min(stop, reach(n.t - time)), tail = min(stop, reach(n.e - time)), r = (head + tail) / 2; c.globalAlpha = fade(n, now);
      putBar(now >= n.t && now <= n.e ? art.held : art.hold, n.x * r, n.y * r, n.x, n.y, head - tail, clamp((time - n.from) / GROW));
      if (tail > INNER) put(art.dot, n.x * tail, n.y * tail, 1, 0);
    },
    slide(n, time) { // 起點星星邊飛邊轉；判定後停在起點，再沿軌道滑
      if (time < n.t) {
        if (!n.h) return;
        const r = reach(n.t - time), t = n.turn + PI * (time - n.t) / max(n.b - n.a, .15); return put(art.star, n.x * r, n.y * r, cos(t), sin(t), clamp((time - n.from) / GROW));
      }
      const u = step(time, n.a, n.b);
      for (const line of n.lines) { const t = heading(line, u, .02); locate(line, u); put(art.star, lx, ly, cos(t), sin(t)); }
    },
    touch(n, time) { putTouch(art.touch, n.x, n.y, n.t - time); },
    touchHold(n, time) { // 按住之後外框從正上方順時針亮起來
      if (time >= n.t) {
        face(n.x, n.y, 1, 0); c.lineWidth = FAN * .54; c.strokeStyle = BLUE;
        dash[0] = step(time, n.t, n.e) * LOOP; c.setLineDash(dash); c.stroke(border); c.setLineDash(SOLID);
      }
      putTouch(art.touchHold, n.x, n.y, n.t - time);
    },
  };
  function play(time) { // 由下往上：軌道、同時兩顆的連線、note
    const tracks = song.tracks ??= song.paths.map(marks), span = LEAD - .05, rise = min(.2, span / 2), ramp = min(.18, span / 2);
    for (const n of song.slides) {
      const t = time - n.t + LEAD; if (t < 0 || time > n.to) continue;
      c.globalAlpha = time < n.t ? (smooth(step(t, 0, rise)) + smooth(step(t, span - ramp, span))) / 2 : fade(n, time); // 先半透明，快到判定才亮滿
      const row = tracks[n.p];
      for (let i = floor(step(time, n.a, n.b) * row.length + .5); i < row.length; i++) { const m = row[i]; putArrow(m.x, m.y, m.a, m.b, m.wifi); }
    }
    c.setTransform(1, 0, 0, 1, 0, 0); c.lineWidth = 4 * PX * unit * zoom; c.strokeStyle = PINK;
    for (const n of song.pairs) if (time >= n.from && time < n.t) { c.globalAlpha = clamp((time - n.from) / GROW); c.beginPath(); c.arc(ox, oy, reach(n.t - time) * unit, n.arc[0], n.arc[1]); c.stroke(); }
    for (const n of song.notes) {
      if (time < n.from || time > n.to) continue;
      c.globalAlpha = n.turn === undefined && time < n.t ? clamp((time - n.from) / TOUCH / .2) : fade(n, time); NOTE[n.k](n, time);
    }
  }

  /* ---------- 時間 ---------- */
  let raf = 0, last = 0, lost = 0, clock = 0, quiet = 0, retry = 0, nonstop = false; // clock 是扣掉卡住的時間之後的秒數；quiet 是最後一次有人動的時候
  function frame(now) {
    raf = requestAnimationFrame(frame);
    const dt = now / 1000 - last; last += dt;
    if (dt > STALL) lost += dt - 1 / 60;
    clock = last - lost;
    if (dt > STALL || document.readyState !== 'complete') settle();
    if (stale) resize();
    pace(dt);
    drift = items.length || playing ? drift + (scrollY - drift) * (1 - exp(-dt / FOLLOW)) : scrollY; // 畫面上沒東西時不用追，直接對齊
    c.setTransform(1, 0, 0, 1, 0, 0); c.clearRect(0, 0, canvas.width, canvas.height);
    if (!playing && !nonstop) spawn();
    for (let i = 0; i < items.length; i++) {
      const o = items[i], t = clock - o.at; if (t > o.life) { items.splice(i--, 1); continue; }
      use(calm, .5, .5, o.z); AMBIENT[o.k](o, t);
    }
    const left = nonstop ? 0 : quiet + idleMs / 1000 - clock; // 再放置幾秒就播
    if (playing) { use(ready(), board.x / 100, board.y / 100, CHART); play(clock - zero); if (clock - zero > song.end) finish(); }
    else if (song && left <= 0 && canIdle()) start();
    else if (left < 5) load();
    const h = min(drift, H * VEIL) * density; // 沒往下捲時畫布邊緣就是畫面邊緣，不用擦
    if (h > 0) { c.setTransform(1, 0, 0, 1, 0, 0); c.globalAlpha = 1; c.globalCompositeOperation = 'destination-out'; c.drawImage(veil, 0, canvas.height - h, canvas.width, h); c.globalCompositeOperation = 'source-over'; }
  }
  function load() { // 開播前 5 秒先載好譜面；載不到就過 10 秒再試
    if (song || clock < retry || !canIdle()) return;
    retry = clock + 10;
    fetch(pick()).then(r => r.json()).then(d => song || prepare(d)).catch(() => {});
  }
  function start() {
    playing = true; zero = clock + GROW + FLY; // 提早到最早那顆 note 出現之前，從空畫面開始
  }
  function restart(ran = 0) { quiet = retry = clock; nextTap = clock + .3 - ran; nextCut = clock + .9 - ran; } // ran 是當作已經跑了幾秒
  function finish() { playing = false; song = null; restart(); }

  // 掉格就降解析度，不降更新率。每秒結算一次，連續三秒都有兩成以上的格子遲到才降一階，降了就不再升回去
  const gaps = new Float32Array(500);
  let level = 0, beat = 1, count = 0, span = 0, bad = 0, trust = 0; // beat 是這個螢幕一格多久
  function settle() { trust = clock + 1; count = span = bad = 0; } // 剛載入、剛回來、剛改尺寸的那一秒不算
  function pace(dt) {
    if (clock < trust) return;
    gaps[count++] = dt; span += dt; if (span < 1 && count < gaps.length) return;
    const list = gaps.subarray(0, count).sort(); beat = min(beat, list[count >> 2]);
    bad = list[floor(count * .8)] > beat * 1.5 ? bad + 1 : 0; count = span = 0;
    if (bad === 3 && level < SHRINK.length - 1) { level++; beat = 1; stale = true; } // 重新量一格多久：降了也沒變快就代表不是解析度的問題，不會再往下降
  }

  /* ---------- 什麼時候跑 ---------- */
  let enabled = true, shown = false;
  function sync() {
    const run = enabled && shown && !document.hidden; if (run === raf > 0) return;
    if (run) { restart(2.4); raf = requestAnimationFrame(frame); return; } // 捲回首頁時馬上就有 note，不用等它們一顆一顆冒出來
    cancelAnimationFrame(raf); raf = 0; items = []; c.setTransform(1, 0, 0, 1, 0, 0); c.clearRect(0, 0, canvas.width, canvas.height);
    if (playing) finish();
  }
  let mx = -1, my = -1;
  const wake = () => { quiet = clock; }; // 播放中不受影響：這個時間只在平常用得到
  addEventListener('pointermove', e => { if (hypot(e.clientX - mx, e.clientY - my) < 4) return; mx = e.clientX; my = e.clientY; wake(); }, {passive: true});
  for (const n of ['pointerdown', 'keydown', 'wheel', 'touchstart', 'scroll']) addEventListener(n, wake, {passive: true});
  document.addEventListener('visibilitychange', sync);
  new ResizeObserver(() => { stale = true; }).observe(canvas);

  // 畫布露出來才跑。最上面被固定導覽列蓋住的那一條不算（高度就是頁面的 scroll-padding-top）；再縮 1px，因為邊緣剛好貼齊也會被當成看得到
  const cover = parseFloat(getComputedStyle(document.documentElement).scrollPaddingTop) || 0;
  new IntersectionObserver(es => { shown = es.at(-1).isIntersecting; sync(); }, {rootMargin: `${-cover - 1}px 0px 0px`}).observe(canvas);
  return {
    setEnabled(v) { enabled = v; sync(); },
    setNonstop(v) { nonstop = v; }, // 不等放置，主題一段接一段播，平常的 note 先不出現
    place(v = {}) { // 改放置播放的盤面，播放中也會馬上跟著變。回傳現在的值
      const {size, note} = board; board = {...board, ...v};
      if (size !== board.size || note !== board.note) { stage = null; if (song) song.tracks = null; settle(); }
      return board;
    },
    get disc() { if (stale) resize(); return {x: W * board.x / 100, y: H * board.y / 100 + drift * CHART, r: R * board.size / 100}; }, // 盤面現在在畫面上的哪裡（px）
    get playing() { return playing; },
  };
};
