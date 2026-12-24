// 設計「五角轉盤」：五邊圖本身就是選單。選哪個角，整個盤子就轉過去，讓那個角正對文字；
// 譜面的圓環有 8 個鍵、盤子有 5 個角，兩個像齒輪一樣咬著：盤子轉一格，圓環反方向轉一個鍵
{
const u = n => `calc(var(--u) * ${n})`, t = (n, min) => `max(${min}px,calc(var(--t) * ${n}))`; // 圖形用 --u、文字用 --t 縮放，大螢幕才不會縮在中間
const STACK = '(max-aspect-ratio:1/1)', LOW = '(max-height:560px) and (min-aspect-ratio:1/1)'; // 直的畫面角朝下；橫放的手機只有轉盤留在畫面上，文字自己捲
const MS = 300;
// 阻尼彈簧：0.3 秒停下，過衝一點點。x 是離目標多遠、v 是當下的速度，所以轉到一半再按會接著轉
const W = 28.5, Z = .72, D = W * Math.sqrt(1 - Z * Z);
const spring = (x, v, t) => t < MS ? Math.exp(-Z * W * t / 1000) * (x * Math.cos(D * t / 1000) + (v + Z * W * x) / D * Math.sin(D * t / 1000)) : 0;
// 寫成緩動函式，動畫只要頭尾兩格。舊版 Safari 不認得 linear()，退回形狀最接近的曲線
const LINEAR = CSS.supports('transition-timing-function', 'linear(0,1)');
const ease = (x, v, k) => LINEAR ? `linear(${[...Array(61)].map((_, n) => +(1 - spring(x, v, n / 60 * MS) / k).toFixed(4)).join()})` : 'cubic-bezier(.39,.97,.04,1.1)';

DETAIL.add({
  id: 'dial', name: '五角轉盤', bg: 'var(--ink)',
  css: `
.d-dial{--u:min((100vw - 80px) / 1330,(100svh - 98px - var(--roof)) / 767);--R:${u(250)};--b:max(22px,${u(44)});--orbit:calc(var(--R) + var(--b) + ${u(8)});--lit:1.45;--t:var(--u);--stroke:max(3px,${u(4)});
  --plate:#292B30;--dim:#C3D2E4;--edge:#8FA3BC;
  overflow-x:clip;color:var(--tint);padding:20px 0 84px}
.d-dial :focus-visible{outline-color:#fff}
.d-dial .stage{display:grid;grid-template-columns:${u(698)} ${u(632)};justify-content:center}
.d-dial .pill{position:absolute;z-index:1;left:0;top:0;margin:0;background:var(--tint);color:var(--ink);font-size:${t(25, 20)};padding:.3em 1em}

/* 轉盤：圓心是 .hub，所有東西都從圓心量 */
.d-dial .dial{position:relative;z-index:1;height:${u(767)}}
.d-dial .hub{position:absolute;left:${u(288)};top:${u(402)};isolation:isolate;touch-action:pan-y;-webkit-user-select:none;user-select:none}
.d-dial .disc{position:absolute}
.d-dial .plate{position:absolute;left:calc(var(--R) * -1.25);top:calc(var(--R) * -1.25);width:calc(var(--R) * 2.5);height:calc(var(--R) * 2.5);max-width:none;overflow:visible;pointer-events:none}
.d-dial .plate *{vector-effect:non-scaling-stroke;stroke-linejoin:round;stroke-linecap:round;fill:none}
.d-dial .plate .body{fill:var(--plate);pointer-events:auto;cursor:grab}
.d-dial .plate .face{fill:var(--ink);stroke:var(--tint);stroke-width:var(--stroke)}
.d-dial .plate .axis{stroke:#4C5563;stroke-width:calc(var(--stroke) / 2)}
.d-dial .plate .shape{fill:var(--main-deep);stroke:var(--main);stroke-width:calc(var(--stroke) + 1px)}
.d-dial .plate .avg{stroke:var(--dim);stroke-width:calc(var(--stroke) / 2);stroke-dasharray:calc(var(--stroke) * 1.8)}
.d-dial .plate .beam{stroke:#fff;stroke-width:var(--stroke);stroke-linecap:butt}
/* 指針不跟著轉，永遠指著文字 */
.d-dial .hand{position:absolute;left:calc(var(--stroke) / -2);top:calc(var(--stroke) / -2);width:calc(var(--R) + var(--stroke));height:var(--stroke);border-radius:9px;background:#fff;transform-origin:calc(var(--stroke) / 2) 50%;pointer-events:none}
.d-dial .tab{position:absolute;left:calc(var(--b) * -1);top:calc(var(--b) * -1);width:calc(var(--b) * 2);height:calc(var(--b) * 2);padding:0;border:0;border-radius:50%;background:none;color:var(--dim);font:var(--bold) ${t(19, 16)}/1.2 var(--head);cursor:pointer}
.d-dial .tab i{position:absolute;inset:0;border:max(2px,${u(2)}) solid var(--edge);border-radius:50%;background:var(--ink);overflow:hidden}
.d-dial .tab .art{width:100%;height:100%}
.d-dial .tab span{position:absolute;z-index:-1;left:50%;top:50%;display:flex;gap:.4em;align-items:baseline;white-space:nowrap}
.d-dial .tab b{font:var(--numw) 1.2em/1 var(--num);color:#fff}
/* 轉到位時從按鈕外緣擴出去的一圈 */
.d-dial .tab::before{content:"";box-sizing:border-box;position:absolute;left:0;top:calc(var(--b) * -.45);width:calc(var(--b) * 2 * var(--lit));height:calc(var(--b) * 2 * var(--lit));border:4px solid var(--main);border-radius:50%;opacity:0;pointer-events:none}
.d-dial .drag,.d-dial .drag *{cursor:grabbing!important}
@media(hover:hover){.d-dial .tab:hover{color:#fff}.d-dial .tab:hover i{border-color:#fff}.d-dial .tab:hover:not([aria-selected=true]) i{scale:1.12}}
.d-dial .tab:focus-visible{outline:none}
.d-dial .tab:focus-visible i{outline:3px solid #fff;outline-offset:4px}
.d-dial .tab[aria-selected=true]{z-index:1}
.d-dial .tab[aria-selected=true] i{scale:var(--lit);translate:calc(var(--b) * (var(--lit) - 1)) 0;background:var(--main);border-color:#fff;--n1:#fff;--n2:#fff;--rim:var(--main-ink)}
.d-dial .tab[aria-selected=true] span{opacity:0} /* 被選的名稱和分數放大寫在文字欄 */

/* 文字欄 */
.d-dial .panel{display:grid;grid-template-columns:${u(248)} minmax(0,1fr);grid-template-rows:minmax(${u(374)},auto) auto 1fr;isolation:isolate}
.d-dial .say{grid-area:2/1/3/3;display:grid;grid-template-columns:auto minmax(0,1fr);align-items:center}
.d-dial .say>:nth-child(n+3){grid-column:1/-1}
.d-dial .name{font:var(--bold) ${t(36, 24)}/${u(56)} var(--head);color:#fff;white-space:nowrap}
.d-dial .name b{margin-left:.3em;font:var(--numw) 1.28em/1 var(--num);color:var(--main)}
.d-dial .key{justify-content:flex-start;margin-left:${u(28)};font:var(--w) ${t(16, 14)}/1.4 var(--read);color:var(--dim)}
.d-dial .key::before{border-color:var(--dim)}
.d-dial h3{margin-top:${u(8)};font-size:${t(46, 28)};color:#fff}
.d-dial .def{margin-top:${u(14)};font-size:${t(20, 17)}}
.d-dial .high{font-size:${t(18, 16)};color:var(--dim)}
.d-dial details{grid-area:3/1/4/3;margin-top:${u(8)};font-size:${t(18, 16)}}
.d-dial summary{width:fit-content;font-size:${t(18, 17)};color:var(--sub)}
.d-dial summary::before{font-size:1.4em}

/* 影片的底是純黑，用「取比較亮的」疊在底色上，黑底就不見了，只剩 note 浮在頁面上。白環佔影片的 81%。
   底色往外多鋪 2px：影片邊緣落在半個像素上時，才不會有一條疊不到底色的黑邊 */
.d-dial .screen{--ring:${u(344)};z-index:-1;background:var(--ink);box-shadow:0 0 0 2px var(--ink);grid-area:1/1;width:calc(var(--ring) / .81);height:calc(var(--ring) / .81);margin:${u(-30)} 0 ${u(-20)} ${u(-168)};pointer-events:none}
.d-dial .screen video,.d-dial .screen canvas{position:absolute;inset:0;width:100%;height:100%;padding:0;border:0;border-radius:50%;background:none;mix-blend-mode:lighten}
.d-dial .screen canvas{opacity:0}
.d-dial .side{grid-area:1/2;align-self:center;display:grid;gap:14px;justify-items:start}
.d-dial .side .btn{min-height:${t(44, 44)};font-size:${t(16, 16)};background:var(--ink);color:#fff;border-color:var(--edge)}
.d-dial .side .btn:hover{background:#3A3F47}
.d-dial .songs{width:100%}
.d-dial .songs button{grid-template-columns:minmax(${t(56, 54)},auto) minmax(0,1fr);gap:0 ${t(14, 12)};min-height:${t(64, 60)};padding:6px 12px 6px 8px;border-color:#5F7188;background:var(--ink);color:var(--tint);font-size:${t(17, 16)}}
.d-dial .songs span{text-wrap:balance}
.d-dial .songs button:hover{border-color:#fff}
.d-dial .songs i{grid-row:1/3;background:#3A3F47;color:#fff;font-size:${t(20, 19)};line-height:2}
.d-dial .songs small{color:var(--dim);font-size:${t(15, 14)}}
.d-dial .songs [aria-pressed=true]{border-color:var(--tint);background:var(--tint);color:var(--ink)}
.d-dial .songs [aria-pressed=true] i{background:var(--ink)}
.d-dial .songs [aria-pressed=true] small{color:var(--soft)}

@media ${STACK}{
  .d-dial{--u:min(100vw / 390,100svh / 800);--R:${u(112)};--b:max(22px,${u(32)});--orbit:calc(var(--R) + var(--b) + ${u(4)});--stroke:max(3px,${u(3)});--t:.9px;--y:calc(var(--t) * 88 + var(--b) + var(--orbit) * .81)}
  .d-dial .stage{grid-template-columns:minmax(0,1fr);width:min(100% - 32px,${u(480)});margin-inline:auto}
  .d-dial .pill{position:relative;margin-inline:auto}
  .d-dial .dial{height:calc(var(--y) + var(--orbit) + var(--b) * 1.9 + 4px)}
  .d-dial .hub{left:50%;top:var(--y)}
  .d-dial .hand{rotate:90deg}
  .d-dial .tab[aria-selected=true] i{translate:0 calc(var(--b) * (var(--lit) - 1))}
  .d-dial .tab::before{left:calc(var(--b) * -.45);top:0}
  .d-dial .panel{grid-template-columns:minmax(0,1fr);grid-template-rows:none}
  .d-dial .panel>*{grid-area:auto}
  .d-dial .say{grid-template-columns:minmax(0,1fr);justify-items:center;text-align:center}
  .d-dial .say>*{text-wrap:balance}
  .d-dial .name{font-size:${u(28)};line-height:1.4}
  .d-dial h3{font-size:max(26px,${u(27)})}
  .d-dial .key{order:1;margin:${u(8)} 0 0}
  .d-dial .screen{--ring:min(300px,76vw);justify-self:center;margin:8px -99px 0}
  .d-dial .side{gap:10px}
  .d-dial .side .btn{order:-1;place-self:start end;margin-top:-62px}
}
@media ${STACK} and (min-width:700px){
  .d-dial{--t:1.1px}
  .d-dial .panel{grid-template-columns:auto minmax(0,1fr);column-gap:8px}
  .d-dial .say,.d-dial details{grid-column:1/-1}
  .d-dial .screen{--ring:${u(196)};margin:0 0 0 -28px}
  .d-dial .side .btn{order:0;place-self:start;margin:0}
}
@media ${LOW}{
  .d-dial{--u:calc((100svh - 8px - var(--roof)) / 304);--b:max(22px,${u(24)});--R:calc((100svh - 8px - var(--roof)) * .526 - var(--b) * 2.05 - 32px);--orbit:calc(var(--R) + var(--b) + ${u(4)});--stroke:3px;--t:.9px;padding-top:8px}
  .d-dial .stage{grid-template-columns:${u(302)} minmax(0,1fr);width:calc(100% - 32px);margin-inline:auto}
  .d-dial .pill{display:none}
  .d-dial .dial{height:${u(304)};position:sticky;top:calc(var(--eave) + 8px)}
  .d-dial .hub{left:${u(126)};top:50%}
  .d-dial .panel{grid-template-rows:none;grid-template-columns:auto minmax(0,1fr);column-gap:8px}
  .d-dial .panel>*{grid-area:auto}
  .d-dial .say,.d-dial details{grid-column:1/-1}
  .d-dial .name{font-size:26px;line-height:44px}
  .d-dial h3{font-size:28px}
  .d-dial .screen{--ring:190px;margin:12px 0 0 -22px}
  .d-dial .side{margin-top:20px}
}
@media(prefers-reduced-motion:no-preference){
  .d-dial{--spring:${ease(1, 0, 1)}}
  .d-dial .disc{transform:perspective(calc(var(--R) * 5)) rotateX(calc(var(--ty,0) * 10deg)) rotateY(calc(var(--tx,0) * -10deg));transition:transform .25s cubic-bezier(.2,.8,.2,1)}
  .d-dial .plate .shape{transition:d ${MS}ms var(--spring)}
  .d-dial .plate .beam{transition:d .2s cubic-bezier(.2,.8,.2,1)}
  .d-dial .tab i{transition:scale ${MS}ms var(--spring),translate ${MS}ms var(--spring),background-color .15s,border-color .15s}
  .d-dial .tab span{transition:opacity .15s,translate .25s cubic-bezier(.4,0,.2,1)}
  .d-dial .drag .tab span{transition:opacity .15s}
  .d-dial .tab[aria-selected=true]::before{animation:dial-hit ${MS}ms}
  .d-dial .tab:active i{scale:.94}
  .d-dial .tab:active[aria-selected=true] i{scale:1.36}
}
@keyframes dial-hit{0%,30%{opacity:0;scale:1}31%{opacity:1}100%{opacity:0;scale:1.22}}`,
  mount(root, {metrics, art, html, player, go, corner, shape, calm, esc}) {
    const ring = k => metrics.map((_, i) => corner(i, k).join()).join(' '), line = (i, r) => `M0 0L${corner(i, r).join(' ')}`;
    root.innerHTML = `<div class="stage">
      <div class="dial"><h2 class="pill">五個指標</h2><div class="hub">
        <div class="disc"><svg class="plate" viewBox="-125 -125 250 250" aria-hidden="true"><polygon class="body" points="${ring(121)}"/><polygon class="face" points="${ring(100)}"/>${metrics.map((_, i) => `<path class="axis" d="${line(i, 98)}"/>`).join('')}<path class="shape"/><polygon class="avg" points="${ring(50)}"/>${metrics.map((_, i) => `<path class="beam" d="${line(i, 0)}"/>`).join('')}</svg>
        <div class="hand"></div></div>
        <div role="tablist" aria-label="五個指標">${metrics.map((m, i) => `<button class="tab note-host" type="button" role="tab" id="tab-${m.slug}" aria-controls="panel"><i>${art(i, 'square')}</i><span>${m.name}<b></b></span></button>`).join('')}</div>
      </div></div>
      <div class="panel" id="panel" role="tabpanel">
        <div class="say"><p class="name"><span></span><b></b></p>${html.average}<h3></h3><p class="def"></p><p class="high"></p></div>
        <div class="screen"><video width="720" height="720" muted loop playsinline preload="none"></video><canvas width="720" height="720"></canvas></div>
        <div class="side"><div class="songs" role="group" aria-label="示範曲"></div><button class="btn alt sm" type="button">暫停</button></div>
        <details><summary>這個指標想解決什麼</summary><div class="story"></div></details>
      </div></div>`;
    const q = s => root.querySelector(s), hub = q('.hub'), disc = q('.disc'), plate = q('.plate'), video = q('video'), list = q('.songs');
    const tabs = [...root.querySelectorAll('.tab')], tags = tabs.map(t => t.lastChild), beams = [...root.querySelectorAll('.beam')];
    const last = q('canvas'); // 上一首的最後一格，換歌時疊著淡出
    const clip = player(video, q('.side .btn')), tall = matchMedia(STACK);
    const phrase = s => s.match(/[^，：]+[，：]?/g).map(t => `<span class="ph">${esc(t)}</span>`).join(''); // 換行只在標點後面
    const cap = (n, m) => Math.max(-m, Math.min(m, n));
    let cur = 0;

    /* ---------- 轉動 ---------- */
    // 角度是唯一的變數，盤子、按鈕、圓環都由它算出位置。按鈕繞著圓心走、自己不轉，圖和字永遠是正的
    const parts = [plate, ...tabs, video, last];
    let to = 0, run = null, x0 = 0, v0 = 0, held = null; // held 是手上正拖著的 [角度, 速度]
    const gear = a => ({rotate: ((to - a) * 45 / 72).toFixed(2) + 'deg'});
    const pose = a => [{rotate: a + 'deg'}, ...tabs.map((_, j) => ({transform: `rotate(${a + 72 * j}deg) translateY(calc(var(--orbit) * -1)) rotate(${-a - 72 * j}deg)`})), gear(a), gear(a)];
    // 停著的時候按鈕只用位移，字才不會糊；名稱在按鈕的上面或下面，換邊時從按鈕背後穿過去
    const put = a => {
      plate.style.rotate = a.toFixed(2) + 'deg'; for (const el of [video, last]) el.style.rotate = gear(a).rotate;
      tabs.forEach((t, j) => {
        const r = (a - 90 + 72 * j) * Math.PI / 180, y = Math.sin(r), side = cap(y / .3, 1).toFixed(3);
        t.style.transform = `translate(calc(var(--orbit) * ${Math.cos(r).toFixed(4)}),calc(var(--orbit) * ${y.toFixed(4)}))`;
        tags[j].style.translate = `-50% calc(${side * 50 - 50}% + (var(--b) + 7px) * ${side})`;
      });
    };
    const home = i => (tall.matches ? 180 : 90) - 72 * i;
    const near = (goal, a) => goal + 360 * Math.round((a - goal) / 360);
    // 目前的角度和速度，轉到一半也算得出來
    const live = () => { const t = run ? run[0].currentTime ?? MS : MS; return [to + spring(x0, v0, t), t < MS ? (spring(x0, v0, t + 1) - spring(x0, v0, t)) * 1000 : 0]; };
    const stop = () => { run?.forEach(r => r.cancel()); run = null; };
    function turn(i, [a, v] = live()) {
      stop(); to = near(home(i), a); x0 = a - to; v0 = LINEAR ? v : 0; put(to);
      if (calm.matches || Math.abs(x0) + Math.abs(v0) < .1) return;
      const from = pose(LINEAR ? to + 72 : a), end = pose(to), easing = ease(x0, v0, 72);
      run = parts.map((el, n) => el.animate([from[n], end[n]], {duration: MS, easing}));
    }
    const flip = () => { stop(); to = home(cur); put(to); };
    const fade = () => { const g = last.getContext('2d'); g.clearRect(0, 0, 720, 720); g.drawImage(video, 0, 0, 720, 720); return last.animate([{opacity: 1}, {opacity: 0}], 250); };
    tall.addEventListener('change', flip);

    /* ---------- 游標 ---------- */
    // 盤面朝游標所在的角傾過去，那條軸亮起來；按鈕不跟著動，才不會想點的時候跑掉
    const lean = j => {
      const t = (to - 90 + 72 * j) * Math.PI / 180;
      disc.style.setProperty('--tx', j < 0 ? 0 : Math.cos(t).toFixed(3)); disc.style.setProperty('--ty', j < 0 ? 0 : Math.sin(t).toFixed(3));
      beams.forEach((b, n) => b.setAttribute('d', line(n, n === j ? 100 : 0))); // 用 d 伸長，不用 scale(0)：放在有透視的盤面裡，Chrome 會整頁卡住
    };
    const over = e => { if (e.pointerType === 'mouse') lean(e.type === 'pointerout' ? -1 : tabs.indexOf(e.target.closest('.tab'))); };
    hub.addEventListener('pointerover', over); hub.addEventListener('pointerout', over);

    /* ---------- 拖著轉 ---------- */
    // 按住盤子拖，角度跟著手走；放開時帶著手的速度吸到最近的角。手機上垂直滑動仍然是捲頁面（touch-action）
    let grab = null;
    const deg = (x, y) => Math.atan2(y, x) * 180 / Math.PI, wrap = d => d - 360 * Math.round(d / 360);
    const nearest = a => metrics.reduce((n, _, i) => Math.abs(wrap(a - home(i))) < Math.abs(wrap(a - home(n))) ? i : n, 0);
    hub.addEventListener('pointerdown', e => {
      if (e.button || !e.isPrimary) return;
      const c = hub.getBoundingClientRect(); let x = e.clientX - c.x, y = e.clientY - c.y;
      const far = q('.hand').offsetWidth; if (Math.hypot(x, y) < far * .4) [x, y] = tall.matches ? [0, far] : [far, 0]; // 從中間拖，就當作抓著正對文字的那個角
      grab = {id: e.pointerId, x, y, px: e.clientX, py: e.clientY, v: 0, t: e.timeStamp};
    });
    const drag = e => {
      const g = grab; if (e.pointerId !== g?.id) return;
      const dx = e.clientX - g.px, dy = e.clientY - g.py;
      if (!held) { if (Math.hypot(dx, dy) < 6) return; awake(); held = live(); stop(); lean(-1); hub.setPointerCapture(g.id); hub.classList.add('drag'); }
      const d = wrap(deg(g.x + dx, g.y + dy) - deg(g.x, g.y)), dt = e.timeStamp - g.t;
      g.x += dx; g.y += dy; g.px = e.clientX; g.py = e.clientY; g.t = e.timeStamp;
      if (dt > 0) g.v += (d / dt * 1000 - g.v) * .4;
      held[0] += d; const i = nearest(held[0]);
      if (i !== cur) { go({i}, {to: g.moved ? 'replace' : 'push', fade: false}); g.moved = true; } // 拖過好幾個角，上一頁只記一次
      put(held[0]);
    };
    const drop = e => {
      const g = grab; if (e.pointerId !== g?.id) return; grab = null; if (!held) return;
      hub.classList.remove('drag');
      const v = e.type === 'pointerup' && e.timeStamp - g.t < 60 ? cap(g.v, 1200) : 0, now = [held[0], v], i = nearest(now[0] + v * .06); // 再用力甩也只多轉一格
      if (i !== cur) go({i}, {to: g.moved ? 'replace' : 'push', fade: false});
      held = null; turn(i, now);
    };
    hub.addEventListener('pointermove', drag); hub.addEventListener('pointerup', drop); hub.addEventListener('pointercancel', drop);

    const pick = i => go({i}, {fade: false});
    hub.addEventListener('click', e => { const i = tabs.indexOf(e.target.closest('.tab')); if (i >= 0) pick(i); });
    hub.addEventListener('keydown', async e => { const i = {ArrowRight: (cur + 1) % 5, ArrowLeft: (cur + 4) % 5, Home: 0, End: 4}[e.key]; if (i === undefined) return; e.preventDefault(); await pick(i); tabs[i].focus({preventScroll: true}); });
    list.addEventListener('click', async e => { const b = e.target.closest('button'); if (!b) return; const k = +b.dataset.k; await go({k}, {fade: false}); list.children[k].focus({preventScroll: true}); });

    // 第一次捲到時輕輕晃一下，讓人知道盤子會轉。等影片有畫面才晃，圓環才會一起轉。
    // 先用看不出來的幅度跑一次：顯示卡第一次畫這種疊圖要準備 0.1 秒以上，不先跑，晃動和第一次切換都會掉格
    let fresh = true; // 還沒自己動手轉過
    const sway = async () => { if (!fresh || calm.matches) return; turn(cur, [to, -20]); await fade().finished; if (fresh) turn(cur, [to, -1100]); };
    const seen = new IntersectionObserver(es => { if (!es.at(-1).isIntersecting) return; seen.disconnect(); video.readyState > 1 ? sway() : video.addEventListener('loadeddata', sway, {once: true}); }, {threshold: .5}); seen.observe(q('.dial'));
    const awake = () => { fresh = false; seen.disconnect(); };

    return {
      show(state, was) {
        const i = cur = Math.max(0, state.i), m = metrics[i], s = m.songs[state.k], same = was && i === Math.max(0, was.i);
        if (same && state.k === was.k) return;
        if (was) { awake(); document.activeViewTransition?.skipTransition(); } // 瀏覽器上一頁走的是整頁過場，會蓋住轉動
        tabs.forEach((t, j) => { t.setAttribute('aria-selected', j === i); t.tabIndex = j === i ? 0 : -1; t.querySelector('b').textContent = s.v[j].toFixed(1); });
        q('.panel').setAttribute('aria-labelledby', tabs[i].id);
        q('.name span').textContent = m.name; q('.name b').textContent = s.v[i].toFixed(1);
        q('h3').innerHTML = html.q(i); q('.def').innerHTML = phrase(m.def); q('.high').innerHTML = phrase(m.high); q('.story').innerHTML = html.story(i);
        list.innerHTML = html.songs(i, state.k);
        q('.shape').setAttribute('d', shape(s.v));
        if (!was) { clip.set(s); return flip(); }
        if (!calm.matches) {
          fade();
          if (same) for (const el of [video, last]) el.animate([{rotate: state.k > was.k ? '45deg' : '-45deg'}, {rotate: '0deg'}], {duration: MS, easing: ease(1, 0, 1)}); // 只換歌：盤子不動，圓環自己轉一個鍵
        }
        clip.set(s); if (same) return;
        if (held) to = near(home(i), held[0]); else { lean(-1); turn(i); }
      },
      unmount() { tall.removeEventListener('change', flip); awake(); clip.destroy(); },
    };
  },
});
}
