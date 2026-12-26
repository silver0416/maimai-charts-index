// 用 note 的排列代表五個指標（照使用者的手繪稿），游標移上去時照各自的打法動起來。
// 用法：noteArt(0–4, 'wide' | 'tall' | 'square') 回傳 SVG 字串。放進有 note-host class 的元素裡，
// 移上去、手指點、鍵盤聚焦都會自己動；要主動播一次用 noteArt.play(host)。
window.noteArt = (() => {
// 造型比例和首頁飄的 note 相同；顏色由外面的 --n1（tap）、--n2（滑星）、--rim（邊）決定。
// data-p 是會動的那一層：座標原點在 note 中心，單位和 viewBox 相同
let uid = 0;
const f = n => +n.toFixed(2);
const part = (name, [x, y], r, body) => `<g transform="translate(${f(x)} ${f(y)})"><g data-p="${name}"><g transform="scale(${f(r)})">${body}</g></g></g>`;
const RING = '<circle r="1" fill="none" stroke="var(--n1)" stroke-width=".5"/><circle r="1.21" fill="none" stroke="var(--rim)" stroke-width=".1"/><circle r=".79" fill="none" stroke="var(--rim)" stroke-width=".1"/>';
const TAP = RING + '<circle r=".2" fill="var(--n1)"/>';
const spike = (r, turn) => [...Array(10)].map((_, k) => { const q = k % 2 ? r * .5 : r, a = turn + k * Math.PI / 5; return f(q * Math.sin(a)) + ' ' + f(-q * Math.cos(a)); }).join('L');
const star = turn => `<path fill-rule="evenodd" fill="var(--rim)" d="M${spike(1.5, turn)}ZM${spike(.62, turn)}Z"/><path fill-rule="evenodd" fill="var(--n2)" d="M${spike(1.3, turn)}ZM${spike(.84, turn)}Z"/><circle r=".16" fill="var(--n2)"/>`;
// 範圍只留到圈圈飛出去的最遠處；太大的話瀏覽器每次過場都要先畫一大片，會晚幾十毫秒才開始
const mask = (id, body) => { const box = 'x="-150" y="-150" width="400" height="450"'; return `<mask id="${id}" maskUnits="userSpaceOnUse" ${box}><rect ${box} fill="#fff"/>${body}</mask>`; };

// 二次曲線上依弧長等距取點（shift：整排往前挪幾格），回傳 [x, y, 角度]
function walk([x0, y0], [cx, cy], [x1, y1], n, shift = 0) {
  const at = t => [(1 - t) ** 2 * x0 + 2 * t * (1 - t) * cx + t * t * x1, (1 - t) ** 2 * y0 + 2 * t * (1 - t) * cy + t * t * y1];
  const pts = [...Array(121)].map((_, i) => at(i / 120)), len = [0];
  for (let i = 1; i < pts.length; i++) len.push(len[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]));
  const out = [...Array(n)].map((_, k) => { const want = Math.min(1, (k + .5 + shift) / n) * len.at(-1), i = Math.max(1, len.findIndex(l => l >= want)), [ax, ay] = pts[i - 1], [bx, by] = pts[i]; return [bx, by, Math.atan2(by - ay, bx - ax) * 180 / Math.PI]; });
  return Object.assign(out, {len: len.at(-1)});
}
const count = (line, r) => Math.max(1, Math.round(walk(...line, 1).len / (r * 1.04)));
// 滑星的箭頭帶，每個箭頭有自己的邊。over 是從上面壓過去的另一條：會碰到的箭頭整個不畫（切一半會留碎片），
// 整排往前挪一點，挑兩邊缺口最小也最平均的排法。每種形狀只算一次
const EDGE = [[-.45, -.75], [.09, -.75], [.45, 0], [.09, .75], [-.45, .75], [-.09, 0]], cuts = {};
const cut = (line, r, over, n) => cuts[[line, r]] ??= (() => {
  const top = walk(...over, 60), gap = ([x, y, a]) => { const c = Math.cos(a * Math.PI / 180) * r, s = Math.sin(a * Math.PI / 180) * r;
    return Math.min(...EDGE.flatMap(([ex, ey]) => top.map(q => Math.hypot(x + ex * c - ey * s - q[0], y + ex * s + ey * c - q[1])))); };
  return [...Array(16)].map((_, i) => { const shift = i / 16 - .5, d = walk(...line, n, shift).map(gap), mid = d.indexOf(Math.min(...d)), keep = d.map(g => g > r * .95);
    const side = list => list.filter(g => g > r * .95)[0] ?? 0; return {shift, keep, worst: Math.max(side(d.slice(0, mid).reverse()), side(d.slice(mid + 1)))}; }).sort((a, b) => a.worst - b.worst)[0];
})();
const track = (name, line, r, from = 0, over = null) => {
  const n = count(line, r), {shift, keep} = over ? cut(line, r, over, n) : {shift: 0};
  return `<g fill="var(--n2)" stroke="var(--rim)" stroke-width=".16" stroke-linejoin="round" paint-order="stroke">${walk(...line, n, shift).map(([x, y, a], k) => k / n < from || keep && !keep[k] ? '' : `<path data-p="${name}" data-u="${f((k + .5 + shift) / n)}" transform="translate(${f(x)} ${f(y)}) rotate(${f(a)}) scale(${f(r)})" d="M-.45-.75H.09L.45 0 .09.75H-.45L-.09 0Z"/>`).join('')}</g>`;
};

const IN = 'cubic-bezier(.5,0,.9,.4)', OUT = 'cubic-bezier(.1,.7,.3,1)', SWING = 'cubic-bezier(.65,0,.25,1)';
const move = (x, y, rest = '') => `translate(${f(x)}px,${f(y)}px) ${rest}`;

// 每個指標：draw 畫靜止的樣子，play 回傳一輪要多久、每一層怎麼動。每輪的頭尾都是靜止的樣子，所以隨時收得回來。
// 座標 p(u, v) 是 0–1 的比例，直的卡、橫的條、圓形共用同一套排列；超出邊界的部分由外框切掉
const ART = [
  { // 擊速：一顆 tap 拖著兩道殘影；動的時候衝出去，再從後面衝回來，殘影慢半拍
    at(p, r) { const q = r * 1.25, [x, y] = p(.3, .66); return {q, pos: [0, 1, 2].map(k => [x + q * .82 * k, y - q * .74 * k])}; },
    draw(p, r) {
      const {q, pos} = this.at(p, r), id = `art${uid++}`, hole = k => `<g transform="translate(${f(pos[k][0])} ${f(pos[k][1])})"><circle data-p="e${k}" r="${f(q * 1.4)}"/></g>`;
      return mask(id + 1, hole(0)) + mask(id + 2, hole(1)) + [2, 1].map(k => `<g mask="url(#${id}${k})">${part('e' + k, pos[k], q, RING)}</g>`).join('') + part('e0', pos[0], q, TAP);
    },
    play(p, r) {
      const {q} = this.at(p, r), go = k => move(q * .82 * k, -q * .74 * k);
      return {ms: 760, parts: Object.fromEntries([0, 1, 2].map(k => { const d = k * .045; return ['e' + k, [
        {offset: 0, transform: go(0), easing: OUT}, {offset: .12 + d, transform: go(.4), easing: IN}, {offset: .32 + d, transform: go(-4.4), easing: 'steps(1,end)'},
        {offset: .33 + d, transform: go(5), easing: OUT}, {offset: .6 + d, transform: go(-.35), easing: 'ease-in-out'}, {offset: .8 + d, transform: go(0)}, {offset: 1, transform: go(0)}]]; }))};
    },
  },
  { // 爆發：tap 接 tap，再炸出一顆星
    draw: (p, r) => [...Array(8)].map((_, k) => part('x' + k, p(.78, .14), r, `<path transform="rotate(${45 * k + 20})" d="M0-.62L.24.4H-.24Z" fill="var(--n${1 + k % 2})" stroke="var(--rim)" stroke-width=".14" stroke-linejoin="round" paint-order="stroke"/>`)).join('').replaceAll('<g data-p="x', '<g opacity="0" data-p="x')
      + part('a', p(.14, 1), r, TAP) + part('b', p(.42, .52), r, TAP) + part('s', p(.78, .14), r * 1.12, star(.2)),
    play(p, r) {
      const [sx, sy] = p(.78, .14), away = ([x, y]) => { const d = Math.hypot(x - sx, y - sy); return move((x - sx) / d * r * .7, (y - sy) / d * r * .7); };
      const hit = (t, pos) => [{offset: 0, transform: move(0, 0, 'scale(1)')}, {offset: t, transform: move(0, 0, 'scale(1)'), easing: OUT}, {offset: t + .06, transform: move(0, 0, 'scale(1.32)')}, {offset: t + .15, transform: move(0, 0, 'scale(1)')},
        {offset: .4, transform: move(0, 0, 'scale(1)'), easing: OUT}, {offset: .5, transform: away(pos) + 'scale(.9)', easing: SWING}, {offset: .72, transform: move(0, 0, 'scale(1)')}, {offset: 1, transform: move(0, 0, 'scale(1)')}];
      const parts = {a: hit(.02, p(.14, 1)), b: hit(.14, p(.42, .52)), s: [{offset: 0, transform: 'rotate(0deg) scale(1)'}, {offset: .16, transform: 'rotate(0deg) scale(1)', easing: SWING}, {offset: .36, transform: 'rotate(-30deg) scale(.62)', easing: OUT},
        {offset: .48, transform: 'rotate(100deg) scale(1.75)', easing: SWING}, {offset: .72, transform: 'rotate(144deg) scale(1)'}, {offset: 1, transform: 'rotate(144deg) scale(1)'}]};
      for (let k = 0; k < 8; k++) { const a = (45 * k + 20) * Math.PI / 180, fly = d => move(Math.sin(a) * d * r, -Math.cos(a) * d * r);
        parts['x' + k] = [{offset: 0, opacity: 0, transform: fly(1) + 'scale(.4)'}, {offset: .37, opacity: 0, transform: fly(1) + 'scale(.4)', easing: 'linear'}, {offset: .4, opacity: 1, transform: fly(2.2) + 'scale(1.15)', easing: OUT}, {offset: .58, opacity: 1, transform: fly(4.8) + 'scale(1)', easing: IN}, {offset: .74, opacity: 1, transform: fly(6) + 'scale(0)'}, {offset: 1, opacity: 0, transform: fly(6) + 'scale(0)'}]; }
      return {ms: 1150, parts};
    },
  },
  { // 位移：兩顆隔很遠，中間是手要走的路。動的時候是線在跑：收到 a 旁邊、射向 b、頂一下，再伸回原樣；兩顆只在原地被頂得彈一下
    at(p, r) { // 線的兩頭多留一段藏在圈圈底下，頂到時才碰得到；lo、hi 是靜止時露出來的範圍（0–1）
      const a = p(.18, .94), b = p(1, .08), d = Math.hypot(b[0] - a[0], b[1] - a[1]), u = [(b[0] - a[0]) / d, (b[1] - a[1]) / d], from = r * 1.2, len = d - r * 3;
      return {a, b, u, from, len, lo: r * .55 / len, hi: 1 - r * .5 / len};
    },
    cut: (r, s, e, w = 1) => ({strokeDasharray: `${(e - s).toFixed(3)} 2`, strokeDashoffset: (-s).toFixed(3), strokeWidth: f(r * .36 * w)}), // 只畫 s 到 e 這一段
    draw(p, r) {
      const {a, b, u, from, len, lo, hi} = this.at(p, r), on = s => `${f(a[0] + u[0] * s)} ${f(a[1] + u[1] * s)}`, {strokeDasharray, strokeDashoffset, strokeWidth} = this.cut(r, lo, hi);
      return `<path data-p="line" d="M${on(from)}L${on(from + len)}" pathLength="1" stroke="var(--n2)" stroke-width="${strokeWidth}" stroke-dasharray="${strokeDasharray}" stroke-dashoffset="${strokeDashoffset}" stroke-linecap="round" fill="none"/>` + part('a', a, r, TAP) + part('b', b, r * 1.5, TAP);
    },
    play(p, r) {
      const {u, lo, hi} = this.at(p, r), deg = f(Math.atan2(u[1], u[0]) * 180 / Math.PI), cut = (...x) => this.cut(r, ...x);
      const squash = k => ({transform: `rotate(${deg}deg) scale(${k},${f(1 / k)}) rotate(${-deg}deg)`}); // 順著線的方向壓扁或拉長，中心不動
      return {ms: 1050, parts: {
        line: [{offset: 0, ...cut(lo, hi), easing: OUT}, {offset: .15, ...cut(0, .13, 1.35), easing: IN}, {offset: .25, ...cut(.14, .72, .8), easing: 'linear'}, {offset: .31, ...cut(.5, 1, .9), easing: OUT}, {offset: .39, ...cut(.87, 1, 1.35), easing: SWING}, {offset: .57, ...cut(0, .97, .8), easing: OUT}, {offset: .74, ...cut(lo * 1.5, hi), easing: 'ease-in-out'}, {offset: .86, ...cut(lo, hi)}, {offset: 1, ...cut(lo, hi)}],
        a: [{offset: 0, ...squash(1), easing: OUT}, {offset: .15, ...squash(.84), easing: SWING}, {offset: .29, ...squash(1.16), easing: 'ease-in-out'}, {offset: .42, ...squash(1)}, {offset: .54, ...squash(1), easing: OUT}, {offset: .62, ...squash(.86), easing: SWING}, {offset: .76, ...squash(1.08), easing: 'ease-in-out'}, {offset: .9, ...squash(1)}, {offset: 1, ...squash(1)}],
        b: [{offset: 0, ...squash(1)}, {offset: .29, ...squash(1), easing: OUT}, {offset: .39, ...squash(.82), easing: SWING}, {offset: .55, ...squash(1.14), easing: 'ease-in-out'}, {offset: .68, ...squash(.96), easing: 'ease-in-out'}, {offset: .8, ...squash(1)}, {offset: 1, ...squash(1)}],
      }};
    },
  },
  { // 讀星：兩條滑星交叉，下面那條在交叉的地方斷開；動的時候兩顆星前後滑過去，經過的箭頭跟著消失
    lines: p => [[p(.1, -.12), p(.34, .6), p(1.12, .98)], [p(.1, .92), p(.55, .62), p(1.04, -.08)]],
    draw(p, r) {
      const q = r * .92, [one, two] = this.lines(p);
      return track('t1', one, q, 0, two) + track('t2', two, q, .2)
        + part('s1', [0, 0], r, star(.75)).replace('<g data-p', '<g opacity="0" data-p') + part('s2', two[0], r, star(.75));
    },
    play(p, r) {
      const [one, two] = this.lines(p), N = 12;
      const slide = (line, [ox, oy], t0, t1) => walk(...line, N).map(([x, y, a], k, all) => ({offset: f(t0 + (t1 - t0) * k / (N - 1)), opacity: 1, transform: move(x - ox, y - oy, `rotate(${f(a - all[0][2])}deg)`)}));
      const eaten = (t0, t1) => u => { const gone = f(t0 + (t1 - t0) * u), back = f(.56 + .24 * u); return [{offset: 0, opacity: 1}, {offset: gone - .01, opacity: 1}, {offset: gone + .01, opacity: 0}, {offset: back - .03, opacity: 0}, {offset: back + .03, opacity: 1}, {offset: 1, opacity: 1}]; };
      const s1 = slide(one, [0, 0], .16, .6), s2 = slide(two, two[0], .06, .5);
      return {ms: 1400, parts: {t1: eaten(.16, .6), t2: eaten(.06, .5),
        s1: [{offset: 0, opacity: 0, transform: s1[0].transform}, {offset: .1, opacity: 0, transform: s1[0].transform}, ...s1, {offset: .62, opacity: 0, transform: s1.at(-1).transform}, {offset: 1, opacity: 0, transform: s1.at(-1).transform}],
        s2: [{offset: 0, opacity: 1, transform: move(0, 0, 'rotate(0deg)')}, ...s2, {offset: .51, opacity: 0, transform: s2.at(-1).transform, easing: 'steps(1,end)'}, {offset: .52, opacity: 0, transform: move(0, 0, 'rotate(-120deg) scale(.2)'), easing: OUT}, {offset: .66, opacity: 1, transform: move(0, 0, 'rotate(0deg) scale(1.15)')}, {offset: .76, opacity: 1, transform: move(0, 0, 'rotate(0deg)')}, {offset: 1, opacity: 1, transform: move(0, 0, 'rotate(0deg)')}]}};
    },
  },
  { // 刷鍵：連成一條斜線，越往外越大；動的時候一顆接一顆往外刷
    row: [[-.14, 1.34, .5], [.12, 1.02, .66], [.42, .66, .84], [.8, .24, 1.06], [1.28, -.28, 1.32]],
    draw(p, r) { return [0, 1, 2, 3].map(k => part('n' + k, p(...this.row[k]), r * this.row[k][2], TAP)).join(''); },
    play(p) { return {ms: 230, parts: Object.fromEntries([0, 1, 2, 3].map(k => { const [x, y] = p(...this.row[k]), [a, b] = p(...this.row[k + 1]); return ['n' + k, [{transform: move(0, 0, 'scale(1)')}, {transform: move(a - x, b - y, `scale(${f(this.row[k + 1][2] / this.row[k][2])})`)}]]; }))}; },
  },
];

const SIZE = {wide: [100, 80, 15, 0], tall: [100, 150, 19, 0], square: [100, 100, 15, 13]}; // 寬、高、tap 半徑、往內收多少（圓形的角落會被切掉）
const place = form => { const [w, h, r, m] = SIZE[form]; return [(u, v) => [m + u * (w - 2 * m), m + v * (h - 2 * m)], r]; };
function art(i, form = 'wide') {
  const [w, h] = SIZE[form];
  return `<svg class="art ${form}" data-i="${i}" data-form="${form}" viewBox="0 0 ${w} ${h}" width="${w}" height="${h}" aria-hidden="true">${ART[i].draw(...place(form))}</svg>`;
}

/* ---------- 動起來 ---------- */
const calm = matchMedia('(prefers-reduced-motion: reduce)'), live = new WeakMap();
// 播到第幾輪就停；離開時不硬切，把手上這一輪播完，回到靜止的樣子
const until = (run, loops) => run.list.forEach(a => a.effect.updateTiming({iterations: loops}));
const done = run => Math.floor((run.list[0].currentTime || 0) / run.ms) + 1;
function play(host, keep = false) {
  const svg = host.querySelector('.art'); if (!svg || calm.matches) return;
  const old = live.get(svg); if (old) return until(old, keep ? Infinity : done(old));
  const {ms, parts} = ART[svg.dataset.i].play(...place(svg.dataset.form));
  const list = [...svg.querySelectorAll('[data-p]')].map(el => { const k = parts[el.dataset.p]; return el.animate(typeof k === 'function' ? k(+el.dataset.u) : k, {duration: ms, iterations: keep ? Infinity : Math.ceil(700 / ms)}); });
  const run = {ms, list}; live.set(svg, run);
  list[0].finished.catch(() => {}).then(() => { if (live.get(svg) === run) live.delete(svg); });
}
const rest = host => { const run = live.get(host.querySelector('.art')); if (run) until(run, done(run)); };
const host = e => e.target.closest?.('.note-host');
addEventListener('pointerover', e => { const h = host(e); if (h && !h.contains(e.relatedTarget)) play(h, e.pointerType === 'mouse'); }); // 手指沒有「移上去」，點到時播一輪
addEventListener('pointerout', e => { const h = host(e); if (h && !h.contains(e.relatedTarget)) rest(h); });
addEventListener('focusin', e => { const h = host(e); if (h?.contains(document.activeElement) && document.activeElement.matches(':focus-visible')) play(h); });

/* ---------- 換排法 ---------- */
// 卡片展開、收成按鈕的速度和回彈，設計 1 和 8 共用
const MS = 280, LINEAR = 'linear(0,.064,.207,.374,.535,.674,.786,.869,.929,.968,.993,1.007,1.013,1.015,1.014,1.012,1.01,1.007,1)';
const SPRING = CSS.supports('transition-timing-function', LINEAR) ? LINEAR : 'cubic-bezier(.3,1.2,.4,1)'; // 看不懂 linear() 的瀏覽器（Safari 17.1 以前）用相近的曲線
// 直卡和橫條的 note 排法不同：讓每一顆從舊圖（a）的位置滑到新圖（b）的位置，圓的一路是圓的
const css = t => t.replace(/e\((\S+) (\S+)\)/, 'e($1px,$2px)').replace(/(rotate\([^)]+)/, '$1deg');
function glide(a, b) {
  const k = SIZE[a.dataset.form][2] / SIZE[b.dataset.form][2], t = {id: 'glide', duration: MS, easing: SPRING}, all = (svg, s) => [...svg.querySelectorAll(s)], at = e => e.getAttribute('transform');
  const line = e => ({d: `path("${e.getAttribute('d')}")`});
  for (const s of new Set(['mask path', ...all(b, '[data-p]').map(e => `[data-p="${e.dataset.p}"]`)])) {
    const from = all(a, s), to = all(b, s), n = Math.max(from.length, to.length), used = new Set();
    for (let j = 0; j < n; j++) {
      const [o, e] = [from, to].map(l => l[Math.round(j * (l.length - 1) / Math.max(1, n - 1))]), twin = used.has(e) && e.cloneNode();
      used.add(e);
      // 直的圖箭頭比較多：多出來的用替身滑到同一個位置疊起來，才不會第一格就少幾個
      if (twin) { twin.removeAttribute('data-p'); e.before(twin); twin.animate({transform: [css(at(o)), css(at(e))]}, t).finished.catch(() => {}).then(() => twin.remove()); }
      else if (at(e)) e.animate({transform: [css(at(o)), css(at(e))]}, t);
      else if (e.hasAttribute('d')) e.animate([{...line(o), strokeWidth: o.getAttribute('stroke-width')}, line(e)], t); // 結尾不寫粗細，才會接回正在播的動作
      else e.parentNode.animate({transform: [css(at(o.parentNode)) + `scale(${k})`, css(at(e.parentNode)) + 'scale(1)']}, t);
    }
  }
}

return Object.assign(art, {play: h => play(h), rest, glide, MS, SPRING});
})();
