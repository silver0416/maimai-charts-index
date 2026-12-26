// 頁首的選單：捲到哪裡，方塊就填到哪裡，星星走在最前面。長相在 index.html 的「頁首」那一段，這裡只管怎麼動。
// ・一次只有一種顏色：讀「五個指標」時整條是主色，捲到「專案介紹」換成粉色。換段時舊的方塊先收乾淨，底色和星星才換，新的才掃出來。
//   手機版的大卡兩色輪流，換到輔色那張時選單也照這個方式跟著換（DETAIL.lane() 的 tone）。它的大卡是滿版的，選單就一路維持滿版，不用換寬度（keep）
// ・寬度跟著底下那一塊內容（DETAIL.lane()，沒有的話就是網頁的內容寬）：大卡打開時和大卡一樣寬，大卡捲走後換成「專案介紹」的寬
// ・一捲動就往上貼齊畫面最上緣，和底下的卡片之間隔著一條頁面底色
// ・手機窄，比電腦少一點東西：底色只有一種，方塊只有左右兩道階梯，名稱一直整個在實色上
{
const {calm} = DETAIL, page = document.documentElement, header = document.getElementById('bar'), $ = s => header.querySelector(s);
const metrics = document.getElementById('metrics'), about = document.getElementById('about'), column = about.querySelector('.in');
const slab = $('.slab'), ring = $('.ring'), nav = $('nav'), star = $('.star'), disc = $('.disc'), links = [$('.one'), $('.two')], names = links.map(a => a.querySelector('b'));
const phone = matchMedia('(max-width:719.9px)'), mouse = matchMedia('(hover:hover)');
const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)), lerp = (a, b, t) => a + (b - a) * t;

/* ---------- 方塊 ---------- */
// 盤面四列，一格 U 像素。每一格記著自己現在多大（0～1），輪到它就跳出來；下面的列快一點，看起來才像一片一片翻過去
const ROWS = 4, COLS = 300, SEAM = 6; // SEAM：選單和卡片之間那條縫
let ph, U, R, A = 0, X = 0, gut, high, air, wide = [0, 0]; // 手機的排法、一格多大、星星的半徑、第一段從第幾欄開始、第 0 欄從哪裡開始、方塊和名稱隔多遠、選單的高、離畫面上緣多遠、兩個名稱的寬
function sheet(el) {
  const size = new Float32Array(ROWS * COLS); let d = '', drawn = false;
  const box = (x, y, w, h) => `M${(X + x * U).toFixed(1)} ${(y * U).toFixed(1)}h${(w * U).toFixed(1)}v${(h * U).toFixed(1)}h${(-w * U).toFixed(1)}z`;
  // on(欄, 列) 說哪些格子要有。回傳還有沒有格子正在變大或變小
  const paint = (on, dt, width) => {
    const end = Math.min(COLS - 1, Math.ceil(width / U)); let path = '', busy = false;
    for (let r = 0; r < ROWS; r++) for (let c = 0, from = -1; c <= end; c++) {
      const n = r * COLS + c, to = c < end && c > A - 6 && on(c, r) ? 1 : 0; let v = size[n];
      if (v !== to) { v = size[n] = drawn && !calm.matches ? clamp(v + (to > v ? 1 : -1) * dt * (8 + r)) : to; if (v !== to) busy = true; }
      if (v === 1) { if (from < 0) from = c; continue; } // 長滿的格子，同一列接成一條
      if (from >= 0) { path += box(from, r, c - from, 1); from = -1; }
      if (v) path += box(c + (1 - v) / 2, r + (1 - v) / 2, v, v);
    }
    drawn = true; if (path !== d) el.setAttribute('d', d = path);
    return busy;
  };
  paint.clear = () => { size.fill(0); drawn = false; };
  return paint;
}
const rest = sheet($('.rest')), read = sheet($('.read')), lit = sheet($('.lit')); // 還沒讀到的、讀過的、滑鼠指到的
// 讀到的地方：45 度的階梯，最少到第 least 格。電腦上外面零散跟著一兩塊，前進一格就換一種排法，數字是離階梯幾格，0 是沒有。手機的星星就走在階梯上，不放零散的方塊
const LOOSE = ['0110', '0011', '0100', '0021'], HOLE = ['0000', '0000', '0010', '0000'];
const front = (x, least) => { const e = Math.max(least, Math.ceil((x - X) / U + (ROWS - 1) / 2 - .5)), n = (e % 4 + 4) % 4, loose = LOOSE[n], hole = HOLE[n];
  return (c, r) => { const d = c + r - e; return ph ? d < 0 : d < 0 ? !(+hole[r] && -1 - d === +hole[r]) : +loose[r] > 0 && d === +loose[r]; }; };
// 兩段的交界：固定不動的斜邊，最上面一列到第 e 格，往下每列退一格。電腦上外面跟著兩塊，手機只有階梯
const slant = e => (c, r) => { const d = c + r - e; return d < 0 || !ph && d === 1 && (r === 1 || r === 2); };
// 名稱從 x 開始時，交界在第幾欄：離名稱最近的那塊，和名稱之間至少隔 gut。正在讀的那一段，整片方塊會左右挪一點（X），隔的剛好就是 gut
const seam = x => Math.floor((x - X - gut) / U + .01) + (ph ? 1 : -1);

/* ---------- 位置 ---------- */
const left = el => { let x = 0; for (; el && el !== nav; el = el.offsetParent) x += el.offsetLeft; return x; }; // 在選單裡的位置，不受放大和位移影響
const near = (v, to, rate, dt) => v === undefined || calm.matches || Math.abs(to - v) < .004 ? to : v + (to - v) * (1 - Math.exp(-rate * dt));
// 星星（0）和換段時會換位置的「專案介紹」（1）：平常完全跟著捲動，目標一次跳很遠時，差的那一段用彈簧補
let was = [], at = -1; const lag = [0, 0], speed = [0, 0];
function glide(n, to, dt, s) {
  if (n in was && s !== at && Math.abs(to - was[n]) > 24 && !calm.matches) lag[n] += was[n] - to;
  was[n] = to; speed[n] += (-170 * lag[n] - 21 * speed[n]) * dt; lag[n] += speed[n] * dt;
  if (calm.matches || Math.abs(lag[n]) < .3 && Math.abs(speed[n]) < 6) lag[n] = speed[n] = 0;
  return to + lag[n];
}

let seg = 0, shown = -1, since = 0;               // 捲到哪一段；選單該是哪一種（0、1 是「五個指標」的主色、輔色，2 是「專案介紹」），什麼時候換的
let tone = -1, flood = 0, gone = 0, left_ = false; // 現在是哪一段的顏色；新的掃到哪、舊的收到哪；還有沒有方塊在動
let out = 0, spread = 0, turn = 0, box, slip = [0, 0]; // 卡片捲走了沒、寬度換過去多少、上次換方向的位置；上一格的寬度、還差多少
let full, lid, card, pop = 1, bounce = 0, hot = -1, glow = 0, aim = [0, 0], L = [0, 0], stop = 0, W = 0, dirty = true;
function step(dt) {
  if (!header.offsetHeight) return false; // 設計「手機版」橫拿時不用頁首
  if (!U) fit();
  // 位置每一格都用量的：開合卡片、換設計、字體載入完、改視窗大小，都不用另外處理
  const m = metrics.getBoundingClientRect(), col = column.getBoundingClientRect(), lane = DETAIL.lane?.(), cards = lane?.cards, to = lane?.box.width ? lane.box : col, rim = lane?.keep ? to : col;
  const s = air + high + SEAM - m.top; // 從「五個指標」停好的位置往下捲了多少
  // 什麼時候算「專案介紹」：前一段的卡片整個捲到選單後面，畫面上只剩一種顏色的時候（右邊還有一欄卡片露在外面時，等它也捲走）。#about 的最小高度保證捲得到那裡，後面的上限只是以防萬一
  const foot = cards ? cards.at(-1).bottom : m.bottom, end = Math.max(2, s + page.scrollHeight - innerHeight - scrollY), line = clamp(s + foot - (lane?.beside ? 0 : high + SEAM), 1, Math.max(1, end - 40));
  seg = s > line ? 1 : s < line - 16 ? 0 : seg; // 往回捲超過 16px 才換回第一段，停在交界上時才不會換來換去
  // 換過一次之後，至少隔半秒才再換：在交界附近快速來回捲時，整條選單才不會一直閃（一秒閃超過 3 次，對光敏感的人有危險）
  const want = seg ? 2 : lane?.tone ? 1 : 0;
  if (shown < 0 || want !== shown && (calm.matches || last - since > 500)) {
    shown = want; since = last; dirty = true; nav.classList.toggle('late', want > 1);
    links.forEach((l, n) => n === want >> 1 ? l.setAttribute('aria-current', 'true') : l.removeAttribute('aria-current'));
  }
  const i = shown >> 1, p = i ? clamp((s - line) / (end - line)) : clamp(s / line), up = clamp(s, 0, air), flat = air ? up / air : 1; // 有的設計把選單直接貼在最上緣（air 是 0）

  // 寬度：卡片整個捲走以後，一口氣換成「專案介紹」的寬；往回捲、卡片快回來之前先換好，最後 4px 直接跟著捲動，才不會蓋到右邊那一欄。
  // 換方向要捲超過 24px 才算，停在交界附近時不會一直伸縮。開合卡片、換設計時，差的那一段自己補過去；改視窗大小就直接跟上
  const past = -foot, view = page.clientWidth;
  if (out) { turn = Math.max(turn, s); if (past < 4 || past < 68 && s < turn - 24) { out = 0; turn = s; } }
  else { turn = Math.min(turn, s); if (past >= 4 && (past > 68 || s > turn + 24)) { out = 1; turn = s; } }
  if (box && box.view === view && !calm.matches) slip = [(box.left - to.left) * (1 - spread), (box.width - to.width) * (1 - spread)].map((v, n) => { v = (v + slip[n]) * Math.exp(-14 * dt); return Math.abs(v) < .4 ? 0 : v; }); else slip = [0, 0];
  box = {view, left: to.left, width: to.width}; spread = Math.min(near(spread, out, out ? 14 : 30, dt), clamp(past / 4));
  let width = lerp(to.width, rim.width, spread) + slip[1], x0 = lerp(to.left, rim.left, spread) + slip[0];
  if (ph) { const l = Math.floor(x0 + .02); width = Math.ceil(x0 + width - .02) - l; x0 = l; } // 手機的卡片寬常常不是整數，選單往外取整，底下的卡片才不會從旁邊露出一條邊
  if (Math.abs(width - W) > .04 || dirty) { W = width; slab.style.width = W.toFixed(2) + 'px'; dirty = true; }
  slab.style.left = x0.toFixed(2) + 'px'; if (ph) header.style.setProperty('--full', clamp(1 - x0 / 16).toFixed(2)); // 滿版時是 1：左右的留白多一點，和卡片裡的字對齊
  if (dirty) { L = names.map(left); stop = left(disc); dirty = false; }

  // 顏色：換段時，舊的跟著名稱滑動的方向收走，收乾淨才換底色，新的再從名稱（或 logo）旁邊掃出來。鮮豔的藍和粉同時出現，看久了眼睛會不舒服
  const cap = W / U + 8, recolor = () => { tone = shown; nav.classList.toggle('sub', tone === 1); nav.classList.toggle('pink', tone > 1); };
  if (tone < 0 || calm.matches) { if (tone !== shown) recolor(); flood = cap; gone = 0; }
  else if (tone !== shown) { gone = Math.min(1, gone + dt / .12); if (gone === 1 && !left_) { recolor(); flood = gone = 0; } }
  else { flood = gone ? cap : Math.min(flood + dt * W / U / .26, cap); gone = 0; }
  if (tone >> 1 === i) X = (L[i] - gut) % U; // 整片方塊挪到剛好離名稱 gut。換段時等舊的收乾淨才挪，看不出來
  A = seam(L[0]);

  // 星星：從名稱右邊出發，和名稱同一行，走到下一個名稱（或 Discord）前面。電腦上後面拖著階梯，手機上走在階梯上。full：捲到底，顏色流到最右邊，整條填滿就是讀完
  const f = i && p > .99 ? 1 : 0; full = near(full, f, f ? 7 : 26, dt);
  const back = ph ? 12 : 2 * U + R + 2, from = L[i] + wide[i] + (ph ? clamp(W * .1 - 32, 4, 10) + R : 12 + 3 * U + back);
  const goal = (i ? stop - (ph ? 1 : 6) : ph ? L[1] - 4 : X + (seam(L[1]) - 3) * U + 4) - R;
  const x1 = glide(1, L[1], dt, s), x = glide(0, lerp(from, Math.max(from, goal), p), dt, s); at = s;
  links[1].style.translate = (x1 - L[1]).toFixed(1) + 'px';

  // 方塊：哪些格子要有
  const B = seam(x1), mine = slant(A), mid = i || !glow ? slant(B) : (c, r) => c + r < B, done = front(lerp(x - back, W + 4 * U, i ? full : 0), ph ? Math.ceil(((i ? x1 : L[0]) + wide[i] + 2 - X) / U) + 2 : 0);
  const late = tone > 1, far = late ? lerp(B, W / U + 4, gone) : Math.min(A + flood, lerp(B + 4, A, gone)), here = late ? (c, r) => !mid(c, r) && c + r < B + flood && c + r >= far : (c, r) => !mine(c, r) && (ph || mid(c, r)) && c + r < far;
  left_ = !ph && rest(here, dt, W); left_ = read((c, r) => here(c, r) && done(c, r), dt, W) || left_;
  let busy = left_ || tone !== shown || flood < cap;
  // 滑鼠指到另一段：那一塊一格一格翻成白色
  if (!ph) {
    const on = hot >= 0 && hot !== i && (mouse.matches && links[hot].matches(':hover') || links[hot].matches(':focus-visible'));
    if (on) { const l = L[hot] + (hot ? x1 - L[1] : 0) - X; aim = [Math.round((l - 9) / U + 1.5), Math.round((l + wide[hot] * .75 + 9) / U + 1.5)]; }
    glow = calm.matches ? +on : clamp(glow + (on ? 5 : -9) * dt); const lead = aim[0] + (aim[1] - aim[0] + .5) * glow;
    busy = lit((c, r) => c + r >= aim[0] && c + r < Math.min(aim[1], lead), dt, W) || glow !== +on || busy;
  }
  // 換段時星星先縮掉，等名稱滑過去、顏色也換好了，再用新的顏色彈出來
  const show = Math.abs(lag[1]) > (ph ? 40 : 120) || tone !== shown ? 0 : 1;
  if (calm.matches) pop = 1;
  else if (!show) { pop *= Math.exp(-45 * dt); bounce = 0; if (pop < .02) pop = 0; }
  else { bounce += ((1 - pop) * 420 - bounce * 24) * dt; pop += bounce * dt; if (Math.abs(1 - pop) < .004 && Math.abs(bounce) < .05) { pop = 1; bounce = 0; } }
  star.style.transform = `translate(${x.toFixed(2)}px,${(ph ? 0 : 3 * flat).toFixed(1)}px) rotate(${(calm.matches ? -.2 : (x - from) / R - .2).toFixed(4)}rad) scale(${pop.toFixed(3)})`;

  // 往上貼齊畫面最上緣，上面兩個角跟著收平，像一張頂到最上面的卡片
  slab.style.transform = `translateY(${-up}px)`; nav.style.setProperty('--rt', (16 * (1 - flat)).toFixed(1) + 'px');
  // 那條縫：有卡片從底下經過才露出來。卡片和選單一樣寬時（ring），縫的下緣反過來挖成圓角，底下看起來就是另一張卡片；
  // 其他設計（.round）是選單外圍一圈底色。淺藍底的「專案介紹」不用，字直接從底下過
  let shut = lid; ring.classList.toggle('round', !cards);
  if (cards) {
    const r = Math.min(clamp((high + 40 - cards[0].top) / 12), clamp((cards.at(-1).bottom - high + 12) / 12)); // 開合卡片後會停在選單下面 20 多 px，這時就要露出來，標題才不會從選單的圓角旁邊露出一點
    // 每張卡片快捲完、剩不到 32px 時，底色一口氣往下蓋到它的下緣，才不會剩一條細細的邊，像第二條進度條。多蓋 7px，因為滑鼠指到時卡片會往下長 6px
    const n = cards.findIndex(c => c.bottom - high - SEAM > -1), left = n < 0 ? -1 : cards[n].bottom - high - SEAM; shut = left < 32 ? 1 : 0;
    lid = near(n === card ? lid : undefined, shut, 26, dt); card = n;
    ring.style.cssText = `visibility:${r ? 'visible' : 'hidden'};transform:translateY(${((r - 1) * 24 + clamp(left + 7, 0, lid * 39)).toFixed(1)}px)`;
  } else ring.style.cssText = `inset:${(-SEAM * Math.min(clamp((high + 20 - m.top) / 12), clamp((m.bottom - high - 24) / 12))).toFixed(1)}px`;
  return !!(want !== shown || busy || lag[0] || lag[1] || spread !== out || slip[0] || slip[1] || full !== f || pop !== show || lid !== shut);
}

let run = 0, last = 0;
const tick = t => { const dt = clamp((t - last) / 1000, .001, .034); last = t; run = 0; if (step(dt)) go(); };
const go = () => { if (run) return; if (!last || performance.now() - last > 60) last = performance.now() - 16; run = requestAnimationFrame(tick); };
function fit() {
  if (!header.offsetHeight) return;
  if (ph !== phone.matches) { ph = phone.matches; for (const s of [rest, read, lit]) s.clear(); tone = shown = -1; was = []; lag.fill(0); speed.fill(0); } // 換了排法：直接畫成新的樣子
  high = nav.offsetHeight; U = high / ROWS; air = header.offsetHeight - high - SEAM; R = parseFloat(getComputedStyle(star).width) * .565; wide = names.map(b => b.offsetWidth);
  gut = parseFloat(getComputedStyle(nav).getPropertyValue('--in')); dirty = true; go();
}
const size = new ResizeObserver(fit); [header, document.body, disc, ...names].forEach(e => size.observe(e)); // disc：字體晚到時它會變寬，「專案介紹」跟著移動
addEventListener('scroll', go, {passive: true}); addEventListener('resize', go); calm.addEventListener('change', go);
DETAIL.onchange = go; // 開合卡片、換設計：高度不一定會變，由 detail.js 通知
links.forEach((l, n) => { for (const e of ['pointerenter', 'focus']) l.addEventListener(e, () => { hot = n; go(); }); for (const e of ['pointerleave', 'blur']) l.addEventListener(e, () => { hot = -1; go(); }); });
}
