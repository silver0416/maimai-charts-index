// 手機版：上面看、下面按。上方是一張滿版的大卡（藍、粉輪流），由上到下是名稱、問句、五邊圖、影片，接著是換歌；拇指碰得到的地方全是操作。
// 選單貼在最上緣，和大卡之間隔一條縫，顏色跟著大卡換。外圈、按鈕、五邊圖和電腦版的「左右對照」是同一套：白底、2px 黑框。
// 切換的那一下：分頁列上的 note 飛上去變成主視覺，影片的圓盤滾進來，順路把新的顏色刷過去。
{
const PHONE = matchMedia('(max-width:820px),(max-height:500px)'); // 其他尺寸改成展示手機外框
const FRAME = new URLSearchParams(location.search).has('frame'), OUTER = FRAME && parent !== window && parent; // 自己就在外框裡
const MS = 320, ROLL = 'cubic-bezier(.3,1.18,.5,1)', FAST = 'cubic-bezier(.15,.75,.35,1)', LATE = 'cubic-bezier(.5,.05,.4,1.12)';

function phone(root, api, move) {
  const {metrics, art, html, esc, calm, corner, shape, player} = api;
  const ring = r => [0, 1, 2, 3, 4].map(j => corner(j, r).join()).join(' ');
  root.innerHTML = `
    <div class="tabs" role="tablist" aria-label="五個指標">${metrics.map((m, i) => `<button class="tab note-host" type="button" role="tab" id="pocket-${m.slug}" aria-controls="pocket-panel"><i class="slot"><i class="orb">${art(i, 'square')}</i><i class="fly">${art(i, 'square')}</i></i><span>${m.name}</span></button>`).join('')}</div>
    <div class="panel" role="tabpanel" id="pocket-panel">
      <div class="stage"><i class="wipe"></i><div class="fit">
        <div class="top"><h2></h2><h3></h3></div>
        <div class="big">${metrics.map((m, i) => `<i hidden>${art(i, 'square')}</i>`).join('')}</div>
        <div class="duo">
          <div class="plot"><svg viewBox="-98 -103 196 187" role="img">
            <polygon class="rim" points="${ring(100)}"/>
            ${[0, 1, 2, 3, 4].map(j => `<path class="spoke" d="M0 0L${corner(j).join(' ')}"/>`).join('')}
            <path class="shape"/><polygon class="avg" points="${ring(50)}"/>
          </svg>${metrics.map(m => `<p aria-hidden="true">${m.name}<b></b></p>`).join('')}</div>
          ${html.average}
          <div class="disc ghost" aria-hidden="true">${html.pads}<canvas width="400" height="400"></canvas></div>
          <div class="disc">${html.pads}<video width="720" height="720" muted loop playsinline preload="none"></video></div>
          <button class="pause" type="button"></button>
        </div></div>
      </div>
      <div class="sheet">
        <button class="grip" type="button" aria-label="說明"></button>
        <div class="song"><p></p><div class="chips" role="group" aria-label="示範曲">${'<button type="button"></button>'.repeat(3)}</div></div>
        <div class="words">${metrics.map(m => `<p>${esc(m.tell)}</p>`).join('')}</div>
      </div>
    </div>`;
  const q = s => root.querySelector(s), kids = s => [...q(s).children], box = el => el.getBoundingClientRect();
  const bar = q('.tabs'), panel = q('.panel'), stage = q('.stage'), sheet = q('.sheet'), big = q('.big'), wipe = q('.wipe'), disc = q('.disc:not(.ghost)'), ghost = q('.ghost'), video = q('video'), pause = q('.pause');
  const tabs = kids('.tabs'), [orbs, flies] = ['.orb', '.fly'].map(s => [...root.querySelectorAll(s)]), bigs = kids('.big'), chips = kids('.chips'), words = kids('.words'), marks = [...root.querySelectorAll('.plot p')];
  const clip = player(video, pause), pen = q('canvas').getContext('2d'), name = q('.song p');
  const posters = {}, poster = s => posters[s.clip] ??= Object.assign(new Image(), {src: `posters/${s.clip}.jpg`});
  let at = {i: -1, k: 0}, held = 0, turn = 0, rolling = null, drawn = null, raf = 0, W, H, D, roof, fits;
  // 盤面寬、高、圓盤直徑、選單佔掉的高度、歌名那一格一行放得下幾個字。先量完再改畫面：改到一半才量，瀏覽器會當場重排整頁，慢的手機每一下都會頓
  const measure = () => { W = stage.clientWidth; H = stage.clientHeight; D = disc.offsetWidth; roof = parseFloat(getComputedStyle(document.documentElement).scrollPaddingTop) || 0; fits = name.clientWidth / parseFloat(getComputedStyle(name).fontSize); };
  const song = () => metrics[at.i].songs[at.k];
  // 計算方式那五段掛上同一組 note，離開這個設計時還原
  const terms = [...document.querySelectorAll('#calc dt')], hero = document.getElementById('hero');
  terms.forEach((t, i) => { t.insertAdjacentHTML('afterbegin', `<i>${art(i, 'square')}</i>`); t.parentNode.classList.add('note-host'); });

  /* ---------- 圓盤：滾出去、滾進來，新舊顏色的交界跟著它走 ---------- */
  const spot = x => `translateX(${x.toFixed(1)}px) rotate(${(x / D * 2).toFixed(3)}rad)`;
  // 圓盤離原位 x 時，交界是一條斜線。dir 1 往下一個（東西往左走）、-1 往上一個；now 是新顏色那一側，不然是舊的
  function side(x, dir, now) {
    const k = H * .09, b = (dir > 0 ? W + k : -k) + x * (W + 2 * k) / W, far = dir > 0 === now ? 3 * W : -2 * W;
    return `polygon(${far}px 0,${(b + k).toFixed(1)}px 0,${(b - k).toFixed(1)}px 100%,${far}px 100%)`;
  }
  const offset = () => { const p = rolling?.a.effect.getComputedTiming().progress; return p == null ? held : rolling.from * (1 - p); };
  const paint = src => { pen.fillRect(0, 0, 400, 400); if (src === video || src.naturalWidth) pen.drawImage(src, 0, 0, 400, 400); };
  const come = from => { rolling = {from, a: disc.animate({transform: [spot(from), spot(0)]}, {duration: MS, easing: ROLL})}; };
  function slide(from, a, b, clips) {
    const opt = {duration: MS, easing: ROLL}, visibility = ['visible', 'visible'];
    come(from); ghost.animate({transform: [spot(a), spot(b)], visibility}, opt); wipe.animate({clipPath: clips, visibility}, opt);
  }
  const roll = (dir, x) => slide(x + dir * W, x, -dir * W, [side(x, dir, false), side(-dir * W, dir, false)]);

  /* ---------- note 在分頁列和主視覺之間飛：飛的是複本，分頁上的那顆不動 ---------- */
  const beats = el => [...el.querySelectorAll('[data-p]')].flatMap(p => p.getAnimations());
  // 三個元素接手時看不出來：from 已經動到一半的話，把後來才開始的對到同一個時間（還沒起跑的不用對，會一起起跑）
  const follow = (from, to) => { for (const el of to) { art.play(el); beats(el).forEach((b, n) => { if (from[n]?.startTime != null) b.startTime = from[n].startTime; }); } };
  // 先量好路線，改完畫面再呼叫回傳的函式起飛
  function route(i, up) {
    const el = flies[i], old = el.getAnimations(), now = getComputedStyle(el), a = box(el.parentNode), b = box(big);
    const far = {translate: `${b.x + b.width / 2 - a.x - a.width / 2}px 0px`, transform: `translateY(${b.y + b.height / 2 - a.y - a.height / 2}px) scale(${b.width / a.width})`}, near = {translate: '0px 0px', transform: 'translateY(0px) scale(1)'};
    const from = old.length ? {translate: now.translate, transform: now.transform} : up ? near : far, to = up ? far : near;
    return () => {
      old.forEach(x => x.cancel());
      // 橫的先走、直的後走，飛出一條弧線，不經過左上角的字；回來時反過來。位移和縮放分開寫，才能交給合成器跑
      el.animate({translate: [from.translate, to.translate]}, {duration: MS, easing: up ? FAST : LATE});
      el.animate({transform: [from.transform, to.transform]}, {duration: MS, easing: up ? LATE : FAST});
      el.animate({visibility: ['visible', 'visible'], zIndex: [5, 5], boxShadow: Array(2).fill('0 0 0 1px #1C1D20')}, MS);
    };
  }

  /* ---------- 五邊圖 ---------- */
  function morph(v) { // Safari 不支援 CSS 的 d 過渡，自己算中間的形狀
    const from = drawn, t0 = performance.now(); cancelAnimationFrame(raf);
    const step = t => { const p = from && !calm.matches ? Math.min(1, Math.max(0, t - t0) / MS) : 1, e = 1 - (1 - p) ** 3; drawn = v.map((n, j) => p < 1 ? from[j] + (n - from[j]) * e : n); q('.shape').setAttribute('d', shape(drawn)); if (p < 1) raf = requestAnimationFrame(step); };
    step(t0);
  }

  /* ---------- 點 ---------- */
  // 只捲自己這一頁：用 scrollIntoView 的話，放在外框裡時會連外面那一頁一起捲走
  const glide = top => scrollTo({top: scrollY + top, behavior: calm.matches ? 'instant' : 'smooth'});
  const gap = () => box(root).top - roof, pulled = () => gap() < -40; // 離停好的位置（選單正下方）還有多遠；說明拉上來了
  bar.addEventListener('click', e => { const i = tabs.indexOf(e.target.closest('.tab')); if (i < 0) return; if (i !== at.i) return move({i}); art.play(bigs[i]); if (pulled()) glide(gap()); });
  bar.addEventListener('keydown', e => { const to = {ArrowRight: (at.i + 1) % 5, ArrowDown: (at.i + 1) % 5, ArrowLeft: (at.i + 4) % 5, ArrowUp: (at.i + 4) % 5, Home: 0, End: 4}[e.key]; if (to === undefined) return; e.preventDefault(); move({i: to}, 'replace'); tabs[to].focus({preventScroll: true}); });
  q('.chips').addEventListener('click', e => { const k = chips.indexOf(e.target.closest('button')); if (k >= 0) move({k}); });
  pause.addEventListener('focus', () => { if (pause.matches(':focus-visible') && box(sheet).top < box(pause).bottom) glide(gap()); }); // 鍵盤移到暫停鈕，它卻被說明蓋住
  for (const s of ['.grip', '.song p']) q(s).addEventListener('click', () => { const up = Math.min(box(sheet).top - roof, box(root).bottom - innerHeight); glide(pulled() || up < 2 ? gap() : up); }); // 拉不上去了就放回去

  /* ---------- 左右滑：圓盤跟著手指滾 ---------- */
  let drag = null;
  const loose = () => { for (const el of [disc, ghost, wipe]) el.removeAttribute('style'); held = 0; };
  panel.addEventListener('pointerdown', e => {
    // 兩側留給系統的上一頁手勢；滑鼠在說明文字上拖曳是要選字
    if (!e.isPrimary || e.button || e.clientX < 28 || e.clientX > innerWidth - 28 || e.pointerType === 'mouse' && sheet.contains(e.target)) return;
    drag = {id: e.pointerId, x0: e.clientX, y0: e.clientY, x: e.clientX, t: e.timeStamp, v: 0, dir: 0};
  });
  panel.addEventListener('pointermove', e => {
    if (e.pointerId !== drag?.id) return;
    let x = e.clientX - drag.x0;
    if (!drag.dir) {
      if (Math.hypot(x, e.clientY - drag.y0) < 8) return;
      if (Math.abs(e.clientY - drag.y0) > Math.abs(x)) { drag = null; return; }
      panel.setPointerCapture(e.pointerId); measure(); for (const el of [disc, ghost, wipe]) el.getAnimations().forEach(a => a.finish());
    }
    if (e.timeStamp > drag.t) { drag.v = .7 * (e.clientX - drag.x) / (e.timeStamp - drag.t) + .3 * drag.v; drag.x = e.clientX; drag.t = e.timeStamp; }
    const dir = x < 0 ? 1 : -1, to = metrics[at.i + dir];
    if (dir !== drag.dir) { drag.dir = dir; drag.to = to && at.i + dir; if (to) { paint(poster(to.songs[0])); wipe.dataset.tone = drag.to % 2; } }
    if (!to) x *= .25; // 頭尾沒有下一個了，拉得動但很緊
    held = x; disc.style.transform = spot(x);
    ghost.style.cssText = to ? `visibility:visible;transform:${spot(x + dir * W)}` : ''; wipe.style.cssText = to ? `visibility:visible;clip-path:${side(x, dir, true)}` : '';
  });
  const drop = e => {
    if (e.pointerId !== drag?.id) return;
    const {dir, to, v} = drag, x = held; drag = null; if (!dir) return;
    if (e.type === 'pointerup' && to !== undefined && (Math.abs(x) > W * .28 || v * dir < -.35)) { turn = dir; move({i: to}); turn = 0; return loose(); }
    loose(); if (!calm.matches) slide(x, x + dir * W, dir * W, to === undefined ? Array(2).fill(side(0, dir, true)) : [side(x, dir, true), side(0, dir, true)]);
  };
  for (const t of ['pointerup', 'pointercancel']) panel.addEventListener(t, drop);

  /* ---------- 分頁列：手指橫掃過去，經過哪顆就換哪顆（刷鍵的手勢） ---------- */
  let brush = null;
  const press = i => tabs.forEach((t, j) => t.classList.toggle('hit', j === i));
  const under = (x, y) => { const d = tabs.map(t => { const r = box(t); return Math.hypot(r.x + r.width / 2 - x, r.y + r.height / 2 - y); }), m = Math.min(...d); return m < 110 ? d.indexOf(m) : -1; };
  bar.addEventListener('pointerdown', e => { if (!e.isPrimary || e.button) return; press(tabs.indexOf(e.target.closest('.tab'))); brush = {x: e.clientX, y: e.clientY, to: 'push'}; });
  bar.addEventListener('pointermove', e => {
    if (!brush || !e.isPrimary) return;
    if (!brush.on) {
      const x = Math.abs(e.clientX - brush.x), y = Math.abs(e.clientY - brush.y); if (Math.hypot(x, y) < 14) return;
      if (y > x) { press(-1); brush = null; return; } // 直的是要捲動頁面
      brush.on = true; bar.setPointerCapture(e.pointerId);
    }
    const i = under(e.clientX, e.clientY);
    if (i >= 0 && i !== at.i) { press(i); move({i}, brush.to); brush.to = 'replace'; }
  });
  for (const t of ['pointerup', 'pointercancel']) bar.addEventListener(t, () => { press(-1); brush = null; });
  // 橫的手勢由這裡接手。不說一聲的話，Chrome 會當成還在水平慣性捲動，滑完馬上點的第一下會被吃掉
  root.addEventListener('touchmove', e => { if ((drag?.dir || brush?.on) && e.cancelable) e.preventDefault(); }, {passive: false});

  /* ---------- 進場 ---------- */
  // 第一次看到盤面時，圓盤滾進來、五邊圖從平均值長出來。左右滑會露出旁邊那顆圓盤，它們的封面這時才載入
  const enter = new IntersectionObserver(es => { if (!es.at(-1).isIntersecting) return; enter.disconnect(); measure(); disc.removeAttribute('style'); come(W); morph(song().v); metrics.forEach(m => poster(m.songs[0])); }, {threshold: .45});

  return {
    lane() { const b = box(root), {left, right, width, bottom} = b, top = box(stage).top; return {box: b, keep: true, beside: false, tone: at.i % 2, cards: [{left, right, width, top, bottom, height: bottom - top}]}; },
    show(state, was) {
      const i = Math.max(0, state.i), k = state.k, last = at; if (i === last.i && k === last.k) return;
      const m = metrics[i], s = m.songs[k], live = was && !calm.matches, dir = turn || Math.sign(i - last.i || k - last.k), x = offset();
      measure();
      const b = box(big).bottom, soar = live && i !== last.i && b > roof + 20 && box(sheet).top > b; // 主視覺被說明蓋住時不飛，免得從字上面掃過去
      const trips = soar ? [route(i, true), route(last.i, false)] : [], coming = soar && beats(orbs[i]), going = soar && beats(bigs[last.i]);
      if (live) paint(video.readyState > 1 ? video : poster(song()));
      at = {i, k};
      root.dataset.tone = i % 2; wipe.dataset.tone = last.i % 2; hero.style.setProperty('--next', i % 2 ? 'var(--sub)' : 'var(--main)');
      tabs.forEach((t, j) => { t.setAttribute('aria-selected', j === i); t.tabIndex = j === i ? 0 : -1; });
      bigs.forEach((b, j) => { b.hidden = j !== i; b.classList.toggle('note-host', j === i); }); words.forEach((w, j) => { w.hidden = j !== i; });
      panel.setAttribute('aria-labelledby', tabs[i].id);
      q('h2').textContent = m.name; q('h3').innerHTML = html.q(i, 'ask');
      name.innerHTML = `${esc(s.name.slice(0, -2))}<span>${esc(s.name.slice(-2))}</span> <small>${s.type} ${s.diff}</small>`; // 最後兩個字綁在一起，不會只剩一個字掉到下一行
      name.classList.toggle('long', [...s.name].reduce((n, c) => n + (c > '\u2e80' ? 1 : .6), 0) > fits); // 歌名自己就要兩行時，類別接在第二行後面，不會變成三行
      chips.forEach((c, j) => { const y = m.songs[j]; c.textContent = y.lv; c.setAttribute('aria-label', `${y.lv} ${y.name} ${y.type} ${y.diff}`); c.setAttribute('aria-pressed', j === k); });
      marks.forEach((p, j) => { p.classList.toggle('on', j === i); p.lastChild.textContent = s.v[j].toFixed(1); });
      q('.plot svg').setAttribute('aria-label', metrics.map((y, j) => y.name + ' ' + s.v[j]).join('、'));
      clip.set(s);
      if (!was && !calm.matches) { morph([5, 5, 5, 5, 5]); disc.style.transform = spot(W); return enter.observe(stage); }
      morph(s.v);
      if (!live) return;
      roll(dir, x);
      if (i === last.i) return;
      for (const el of [q('h2'), q('h3'), words[i]]) el.animate({transform: [`translateX(${dir * 22}px)`, 'none']}, {duration: 240, easing: FAST});
      if (!soar) return;
      trips.forEach(start => start()); bigs[i].animate({opacity: [0, 0]}, MS);
      follow(coming, [flies[i], bigs[i], ...coming.length ? [] : [orbs[i]]]); if (going.length) follow(going, [flies[last.i], orbs[last.i]]);
    },
    unmount() {
      cancelAnimationFrame(raf); clip.destroy(); enter.disconnect();
      hero.style.removeProperty('--next'); terms.forEach(t => { t.firstChild.remove(); t.parentNode.classList.remove('note-host'); });
    },
  };
}

// 電腦上看這個提案：兩支手機裡都是真的這一頁，按哪一支都會一起動
function booth(root, api) {
  const font = document.getElementById('demoFont'), page = document.documentElement, pink = () => page.dataset.main === 'pink', src = `?design=pocket&frame=1&font=${font.value}${pink() ? '&color=pink' : ''}#${api.metrics[Math.max(0, api.state.i)].slug}`;
  const [tall, wide] = [['tall', '直拿'], ['wide', '橫拿']].map(([c, t]) => `<div class="case ${c}"><iframe title="手機版，${t}" src="${src}" loading="lazy"></iframe></div>`);
  root.innerHTML = `<div class="booth">${tall}<div class="say"><h2>手機版</h2><p>上面看、下面按，一隻拇指就能換完五個指標。</p></div>${wide}</div>`;
  const pages = [...root.querySelectorAll('iframe')];
  const tell = f => f.contentWindow.DETAIL?.go({i: api.state.i, k: api.state.k}, {to: '', fade: false});
  const dress = () => pages.forEach(f => { const s = f.contentDocument.getElementById('demoFont'); if (s) { s.value = font.value; s.dispatchEvent(new Event('change')); } });
  const dye = () => pages.forEach(f => { f.contentDocument.documentElement.dataset.main = page.dataset.main || ''; }), tone = new MutationObserver(dye);
  pages.forEach(f => f.addEventListener('load', () => { dye(); tell(f); })); font.addEventListener('change', dress); tone.observe(page, {attributeFilter: ['data-main']});
  return {show: () => pages.forEach(tell), unmount: () => { font.removeEventListener('change', dress); tone.disconnect(); }};
}

const PAGE = ':root:has(.d-pocket)', UP = '@media(max-width:820px) and (orientation:portrait)', SIDE = '@media(max-height:500px) and (orientation:landscape)';
DETAIL.add({
  id: 'pocket', name: '手機版', bg: '#fff',
  css: `
/* --clear 是底部要讓開多少：demo 的切換列佔 66px，正式站設成 0 就貼底 */
${PAGE}{--clear:66px;--under:max(var(--clear),env(safe-area-inset-bottom,0px))}
${PAGE}:has(.d-pocket.framed){--clear:0px}
.d-pocket{--bar:78px;--slot:48px;--row:74px;--text:152px;position:relative;display:flex;flex-direction:column;overflow-x:clip;background:var(--white)}
@media(max-width:379.9px){.d-pocket{--text:178px}}
/* 兩色輪流。不用會繼承的變數：那樣每換一次，底下幾百個 note 的零件都要跟著重算 */
.d-pocket :is(.stage,.slot,.wipe){background:var(--main)}
.d-pocket[data-tone="1"] :is(.stage,.slot),.d-pocket .wipe[data-tone="1"]{background:var(--sub)}
.d-pocket[data-tone="1"] .wipe[data-tone="0"]{background:var(--main)}
.d-pocket button{-webkit-tap-highlight-color:transparent;scroll-margin:0}
.d-pocket :focus-visible{outline-color:var(--ink)}
.d-pocket i{font-style:normal}
.d-pocket .art{width:100%;height:100%}

/* 看的部分：貼著選單的一張大卡，上面兩個圓角是選單下面那條縫挖出來的（topbar.js）。高度用 svh：工具列收起來時盤面不動，多出來的高度露出下面的說明。
   手勢列也一樣：Safari 收起工具列才會露出它，那時高度夠用；App 裡的瀏覽器沒有工具列（lvh 等於 svh），它一直都在，才要扣掉。
   --a 是下面還放得下整段說明（--text）時的高度；比盤面需要的 --m 還矮，就整段收到下面，不要切在一半。--row 是換歌那一列 */
.d-pocket .stage{--a:min(150vw,100svh - var(--eave) - max(var(--clear),env(safe-area-inset-bottom,0px) - 100lvh + 100svh) - var(--bar) - var(--row) - var(--text));--m:min(104vw,500px);position:sticky;top:var(--eave);height:calc(24px + max(250px,var(--a),min(var(--a) + var(--text),(var(--m) - var(--a)) * 999)));padding-bottom:24px;overflow:hidden;overflow:clip;touch-action:pan-y pinch-zoom;user-select:none;-webkit-user-select:none}
.d-pocket .wipe{position:absolute;inset:0;visibility:hidden}
.d-pocket .fit{position:relative;height:100%;container:fit/size;display:grid;grid-template-rows:auto minmax(0,1fr)}
.d-pocket .top{padding:3.4cqh 4.3cqw 1.8cqh}
.d-pocket h2{font-size:min(23cqw,16.5cqh);line-height:1}
.d-pocket h3{margin-top:2.2cqh;font-size:min(5.6cqw,5cqh);line-height:1.28;text-wrap:wrap}
.d-pocket h3 .ph{display:block}
.d-pocket .big{position:absolute;right:-3cqw;top:-2.4cqh;width:min(37cqw,34cqh);aspect-ratio:1;border:2px solid var(--ink);border-radius:50%}
.d-pocket .big i{display:block;width:100%;height:100%;border-radius:50%;background:var(--white);overflow:hidden}
.d-pocket .big i[hidden]{display:none}
.d-pocket .duo{position:relative;container-type:size}
/* 五邊圖靠左、圓盤靠右下，錯開來放，兩個才能都比並排時大；說明虛線的那一行在五邊圖下面。
   --f 是角上的字；--w 五邊圖的寬，--tall 是照高度最多能多寬，比 --wide 還寬的部分只長三成，剩下的高度把五邊圖往上抬，躲開圓盤；--d 是圓盤連外圈的直徑 */
.d-pocket .duo>*{--f:max(14px,min(15px,4cqw),2.5cqw);--wide:47cqw;--tall:calc((100cqh - 4.1*var(--f) - 30px)/.954);--w:min(var(--tall),var(--wide) + (var(--tall) - var(--wide))*.3);--d:min(50cqw,100cqh - 32px)}
.d-pocket .plot{--x:max(1.8cqw,(98.4cqw - var(--d) - var(--w))/2);position:absolute;z-index:1;left:var(--x);bottom:calc(2.05*var(--f) + 30px + (var(--tall) - var(--w))*.954);width:var(--w)}
.d-pocket .plot svg{overflow:visible}
.d-pocket .plot svg *{vector-effect:non-scaling-stroke;stroke-linejoin:round}
.d-pocket .rim{fill:var(--white);stroke:var(--ink);stroke-width:2}
.d-pocket .spoke{stroke:var(--line);stroke-width:1.5}
.d-pocket .shape{fill:var(--main-soft);stroke:var(--main-line);stroke-width:4}
.d-pocket[data-tone="1"] .shape{fill:var(--sub-soft);stroke:var(--sub-line)}
.d-pocket .avg{fill:none;stroke:var(--ink);stroke-width:2;stroke-dasharray:6 5}
/* 角上只寫名稱，分數只放現在這個指標的 */
.d-pocket .plot p{position:absolute;display:flex;align-items:center;gap:0 .3em;width:max-content;translate:-50% -100%;padding:.12em .5em;border-radius:.8em;font:var(--bold) var(--f)/1.25 var(--head);white-space:nowrap}
.d-pocket .plot b{display:none;font:var(--numw) 1.45em/1.15 var(--num)}
.d-pocket .plot .on{background:var(--ink);color:#fff}
.d-pocket .plot .on b{display:block}
.d-pocket .plot p:nth-of-type(1){left:50%;top:0}
/* 圖小的時候，五個標籤往外推開（em 那一項），才不會互相蓋到 */
.d-pocket .plot p:nth-of-type(2){left:max(87%,50% + 3.5em);top:max(20%,1.7em);flex-direction:column}
.d-pocket .plot p:nth-of-type(5){left:max(min(max(13%,1.9em),50% - 3.5em),1.95em - var(--x));top:max(20%,1.7em);flex-direction:column}
.d-pocket .plot p:nth-of-type(3){left:max(78%,50% + 2.1em);top:100%;translate:-50% 0}
.d-pocket .plot p:nth-of-type(4){left:min(22%,50% - 2.1em);top:100%;translate:-50% 0}
.d-pocket .plot p:nth-of-type(3).on{left:min(max(78%,22% + 4.7em),98.4cqw - var(--d) - var(--x) - 3.2em - 8px)} /* 後面那項：離圓盤至少 8px */
.d-pocket .plot p:nth-of-type(4).on{left:max(min(max(22%,3.2em),78% - 4.7em),3.3em - var(--x))}
.d-pocket .key{position:absolute;z-index:1;left:4.3cqw;bottom:6px;gap:6px;font-size:14px;line-height:20px;color:var(--ink);white-space:nowrap}
.d-pocket .key::before{width:26px;border-top-width:2px;border-color:var(--ink)}
.d-pocket .disc{position:absolute;right:1.6cqw;bottom:28px;width:var(--d);height:var(--d)}
.d-pocket .disc>*{position:absolute;inset:4.13%;width:91.74%;height:91.74%;border-radius:50%} /* 盤面是連外圈直徑的 1/1.09 */
.d-pocket .disc :is(video,canvas){padding:2.4%;background:var(--ink);object-fit:cover}
.d-pocket .ghost{visibility:hidden}
.d-pocket .pause{position:absolute;z-index:1;right:1.6cqw;bottom:16px;width:44px;height:44px;border:2px solid var(--ink);border-radius:50%;background:var(--white);cursor:pointer}

/* 高度很少的時候（小手機、工具列又都在），問句排成一行，把高度留給圖 */
@container fit (max-height:335px) and (max-width:500px){.d-pocket h3{font-size:min(17px,4.7cqw)}.d-pocket h3 .ph{display:inline}.d-pocket .big{width:26cqh}}

/* 按的部分 */
.d-pocket .sheet{position:relative;z-index:1;margin-top:-24px;padding:0 16px 28px;border-radius:var(--r) var(--r) 0 0;background:var(--white);touch-action:pan-y pinch-zoom}
/* 把手整塊有 44px 高，墊在歌名那一列底下 */
.d-pocket .grip{position:relative;display:block;width:100%;height:44px;margin-bottom:-32px;padding:0;border:0;border-radius:14px;background:none;cursor:pointer}
.d-pocket .grip::before{content:"";position:absolute;left:calc(50% - 18px);top:6px;width:36px;border-top:4px solid var(--line);border-radius:4px}
.d-pocket .grip:focus-visible{outline:0}
.d-pocket .grip:focus-visible::before{border-color:var(--ink);outline:3px solid var(--ink);outline-offset:3px}
.d-pocket :is(.song,.words){position:relative;pointer-events:none}
.d-pocket :is(.song p,.chips,.words p){pointer-events:auto}
.d-pocket .song{display:grid;grid-template-columns:minmax(0,1fr) auto;gap:12px;align-items:center;height:calc(var(--row) - 12px)}
.d-pocket .song p{font-family:var(--font);font-weight:var(--bold);font-size:16px;line-height:1.25;line-break:strict}
.d-pocket .song :is(span,small){white-space:nowrap}
.d-pocket .song small{font-weight:var(--w);font-size:14px;color:var(--soft)}
.d-pocket .song p:not(.long) small{display:block}
@media(max-width:359.9px){.d-pocket .song p{font-size:14px;line-height:1.2}.d-pocket .song small{font-size:13px}} /* 歌名要三行時也放得下 */
.d-pocket .chips{display:flex;gap:6px}
.d-pocket .chips button{flex:none;width:clamp(46px,13.4vw,54px);height:44px;padding:0;border:2px solid var(--ink);border-radius:99px;background:var(--white);color:var(--ink);font:var(--numw) 19px/1 var(--num);cursor:pointer}
.d-pocket .chips [aria-pressed=true]{background:var(--ink);color:#fff}
.d-pocket .chips button:active{transform:scale(.92)}
.d-pocket .words{display:grid}
.d-pocket .words p{grid-area:1/1;padding-top:6px;font-size:16px;line-height:1.7;text-wrap:pretty}
.d-pocket .words [hidden]{display:block;visibility:hidden} /* 五段疊在同一格，換指標時長度不變，分頁列才不會跳 */

.d-pocket .tabs{order:1;position:sticky;bottom:0;z-index:3;display:grid;grid-template-columns:repeat(5,minmax(0,1fr));height:calc(var(--bar) + var(--under));padding:0 4px;border-top:2px solid var(--line);background:var(--white);touch-action:pan-y}
.d-pocket .tab{display:grid;justify-items:center;align-content:center;gap:4px;height:calc(var(--bar) - 2px);padding:0;border:0;border-radius:14px;background:none;color:var(--ink);font:var(--bold) 15px/1.3 var(--head);cursor:pointer}
.d-pocket .tab:focus-visible{outline-offset:-4px}
.d-pocket .tab{scroll-margin:88px 0 -88px} /* 分頁列一直黏在底部，用鍵盤移到它時頁面不用捲 */
.d-pocket .slot{position:relative;width:var(--slot);height:var(--slot);border:2px solid var(--ink);border-radius:50%}
.d-pocket :is(.orb,.fly){position:absolute;inset:0;border-radius:50%;background:var(--white);overflow:hidden}
.d-pocket .fly{visibility:hidden;pointer-events:none} /* 飛過別顆分頁時不能擋到手指，不然連點會算到上一顆頭上 */
.d-pocket .orb{@media(prefers-reduced-motion:no-preference){transition:transform .12s}}
.d-pocket .hit .orb{transform:scale(.78)} /* 按下去的當下先縮進去，露出底下的顏色 */
.d-pocket [aria-selected=true] .slot{box-shadow:0 0 0 2px var(--ink)}
.d-pocket .tab span{padding:0 10px;border-radius:99px}
.d-pocket [aria-selected=true] span{background:var(--ink);color:#fff}
@media(hover:hover){.d-pocket .tab:not(.hit):hover .orb{transform:translateY(-8px) scale(1.16);@media(prefers-reduced-motion:reduce){transform:none}}.d-pocket :is(.pause,.chips button:not([aria-pressed=true])):hover{background:var(--tint-2)}}

/* 矮的手機：分頁列和換歌那一列收緊一點，按鈕還是有 44px 高 */
@media(max-width:599.9px) and (max-height:620px) and (orientation:portrait){.d-pocket{--bar:66px;--slot:38px;--row:64px}.d-pocket .tab{gap:2px;font-size:14px}}

/* 直立的平板：整組放大，說明文字不拉到整個螢幕寬 */
@media(min-width:600px) and (min-height:501px){
  .d-pocket{--bar:112px;--slot:72px;--row:84px;--text:110px}
  .d-pocket .tab{gap:5px;font-size:19px}
  .d-pocket .pause{width:56px;height:56px}
  .d-pocket .key{font-size:16px}
  .d-pocket .sheet{padding-inline:max(24px,50% - 340px)}
  .d-pocket .chips{gap:10px}.d-pocket .chips button{width:84px;height:52px;font-size:22px}
  .d-pocket .song p{font-size:19px}.d-pocket .song small{font-size:16px}
  .d-pocket .words p{font-size:18px}
}

/* 橫拿：分頁列改成右手邊直的一排，選歌在左手拇指的位置，五邊圖和圓盤在中間 */
${SIDE}{
  .d-pocket{--slot:min(46px,11.6svh);flex-direction:row;align-items:flex-start}
  .d-pocket .panel{flex:1}
  .d-pocket .tabs{top:0;width:calc(88px + env(safe-area-inset-right,0px));height:100svh;grid-template:repeat(5,minmax(0,1fr))/minmax(0,1fr);padding:4px env(safe-area-inset-right,0px) 4px 0;border:0;border-left:2px solid var(--line)}
  .d-pocket .tab{height:auto;scroll-margin:0}
  .d-pocket .stage{position:relative;top:0;height:100svh;padding:0 0 28px env(safe-area-inset-left,0px)}
  .d-pocket .fit{grid-template:minmax(0,1fr)/31% minmax(0,1fr)}
  .d-pocket .top{padding:5cqh 0 0 2.6cqw}
  .d-pocket h2{font-size:min(13.6cqw,27cqh)}
  .d-pocket h3{margin-top:3cqh;font-size:min(2.8cqw,6.4cqh)}
  .d-pocket .big{right:auto;left:45%;translate:-50% 0;top:-11cqh;width:32cqh}
  .d-pocket .duo>*{--f:max(14.5px,4.2cqh);--d:min(59cqw,100cqh - max(var(--clear) - 28px,0px) - 18px);--w:min(35cqw,(65cqh - 2.05*var(--f) - 26px - min(var(--clear),44px))/.954)}
  .d-pocket .plot{--x:calc(20.3cqw - var(--w)/2 + 8px);left:calc(var(--x) - 8px);bottom:calc(2.05*var(--f) + 32px + min(var(--clear),44px))}
  .d-pocket .plot p:nth-of-type(3).on{left:max(78%,22% + 4.7em)}
  .d-pocket .key{left:max(-6px,20.3cqw - 115px);bottom:calc(8px + min(var(--clear),44px))}
  .d-pocket .duo>*{--y:calc((100cqh - max(var(--clear) - 28px,0px) - var(--d))/2)}
  .d-pocket .disc{right:1cqw;top:var(--y);bottom:auto}
  .d-pocket .pause{right:1cqw;bottom:auto;top:calc(var(--y) + var(--d) - 42px)}
  .d-pocket .sheet{margin-top:-28px;padding:0 16px 28px calc(16px + env(safe-area-inset-left,0px))}
  .d-pocket .song{position:absolute;left:calc(2vw + env(safe-area-inset-left,0px));bottom:calc(100% + 12px + min(var(--clear),36px));display:block;width:calc(31% - 2vw - 4px - env(safe-area-inset-left,0px)*.31);height:auto}
  .d-pocket .song p small{display:inline;color:var(--ink)}
  .d-pocket .chips{margin-top:8px}.d-pocket .chips button{width:48px}
  .d-pocket .words{max-width:40em;margin:10px auto 0}
}

${SIDE} and (max-width:759.9px){.d-pocket .song p{font-size:14px}.d-pocket .song small{font-size:13px}.d-pocket .chips{gap:5px}.d-pocket .chips button{width:46px}}

/* 手機上的整頁：選單直接貼在最上緣，不留空隙，高度還給內容。大卡是滿版的，選單左右的留白跟著大卡裡的字對齊 */
@media(max-width:820px),(max-height:500px){
  ${PAGE}{--roof:62px;--eave:62px;scroll-padding:var(--roof) 0 calc(84px + var(--under))}
  ${PAGE} .demo{bottom:8px}
  ${PAGE} .hero{--more:38svh;--fade:46svh}
  ${PAGE} #calc div{display:block;min-height:88px;padding:16px 0 16px 68px;position:relative}
  ${PAGE} #calc dt{font-family:var(--head);font-weight:var(--bold);line-height:1.4}
  ${PAGE} #calc i{position:absolute;left:0;top:18px;width:52px;height:52px;border:2px solid var(--ink);border-radius:50%;background:var(--white);overflow:hidden}
  ${PAGE} #calc .art{width:100%;height:100%}
}
@media(max-width:719.9px){${PAGE}{--roof:58px;--eave:58px}}
${SIDE}{
  ${PAGE}{--roof:0px;--eave:0px;scroll-padding:0} /* 橫拿時高度很珍貴，不放選單 */
  ${PAGE} header{display:none}
  ${PAGE} .demo{left:calc(50vw - 44px)} /* 對著盤面置中，不要蓋到右手邊的分頁列 */
  ${PAGE} :is(#about,.join){padding-inline:env(safe-area-inset-left,0px) env(safe-area-inset-right,0px)}
}
${UP}{
  /* 首頁：標誌和標語留在上面，兩顆按鈕搬到拇指的位置，吉祥物從按鈕後面探頭 */
  ${PAGE} .hero{--screen:max(100svh,480px);isolation:isolate;grid-template-rows:calc(var(--screen) - 240px)} /* 螢幕很矮的手機也要一眼看完，最底下的「暫停動畫」才不會被切掉 */
  @media(max-height:519.9px){${PAGE} .core p{display:none}}
  ${PAGE} .deco{z-index:-1}
  ${PAGE} .core{position:static}
  ${PAGE} .cta{position:absolute;z-index:1;inset:auto max(20px,50% - 240px) calc(var(--more) + 72px);display:grid;justify-content:stretch;gap:10px;margin:0}
  ${PAGE} :is(.cta,.join) .btn{min-height:56px;font-size:18px}
  ${PAGE} .down{display:none}
  ${PAGE} .bot{--b:clamp(96px,100svh - 424px,124px);right:max(36px,50% - 220px);bottom:calc(var(--more) + 150px)}
  ${PAGE} .tools{left:50%;bottom:calc(var(--more) + 16px);width:max-content;translate:-50% 0}
  /* 專案介紹：兩張對照圖放在文字旁邊，讀到「這兩張」時就看得到 */
  @media(max-width:599px){
    ${PAGE} .why{grid-template-columns:minmax(0,11fr) minmax(0,9fr);grid-template-rows:auto auto 1fr;gap:0 18px;align-items:start}
    ${PAGE} .why>:first-child{display:contents}
    ${PAGE} .why h3{grid-column:1/-1}
    ${PAGE} .why .ph{display:inline}
    ${PAGE} .duel{grid-area:2/2/4;grid-template-columns:minmax(0,1fr);gap:18px;margin-top:10px}
  }
  ${PAGE} .links .btn{flex:1 1 100%;min-height:56px}
  /* 收尾：和首頁同一個動作，按鈕在拇指的位置，吉祥物從後面探頭 */
  ${PAGE} .join .in{position:relative;z-index:0;display:block;padding-block:52px calc(28px + var(--under))}
  ${PAGE} .join svg{position:absolute;z-index:-1;right:28px;bottom:calc(50px + var(--under));width:124px}
  ${PAGE} .join .btn{display:flex;margin-top:132px}
}

/* 電腦上的展示：兩支手機一樣大，站在同一條線上，高度剛好放在頁首和 demo 切換列中間 */
.d-pocket .booth{--s:min(1.3,tan(atan2(100svh - 116px - var(--roof),868px)),tan(atan2(100vw - 80px,1360px)));display:grid;grid-template:1fr auto/auto auto;justify-content:center;column-gap:calc(76px*var(--s));padding:20px 0 28px}
.d-pocket .say{align-self:end;padding-bottom:calc(34px*var(--s))}
.d-pocket .say h2{font-size:calc(120px*var(--s));line-height:1.1}
.d-pocket .say p{margin-top:calc(10px*var(--s));font-size:max(17px,26px*var(--s))}
.d-pocket .case{width:calc(414px*var(--s));height:calc(868px*var(--s))}
.d-pocket iframe{box-sizing:content-box;display:block;width:390px;height:844px;border:12px solid var(--ink);border-radius:46px;background:var(--ink);transform:scale(var(--s));transform-origin:0 0}
.d-pocket .tall{grid-row:1/3}
.d-pocket .wide{grid-column:2;width:calc(868px*var(--s));height:calc(414px*var(--s))}
.d-pocket .wide iframe{width:844px;height:390px}
`,
  mount(root, api) {
    const {metrics, go} = api, meta = document.querySelector('meta[name=viewport]'), plain = meta.content;
    let view = null, width = innerWidth, docked = false;
    // 放在外框裡時，上一頁由外面那一頁記，裡面只換畫面
    const move = (next, to = 'push') => { go(next, {to: OUTER ? '' : to, fade: false}); if (OUTER) OUTER.DETAIL.go(next, {to, fade: false}); };
    // 上一頁也走自己的過場：比共用的監聽早一步換好，它看到狀態一樣，就不會再疊一層整頁淡入
    const back = () => { const {hash} = location, i = metrics.findIndex(m => '#' + m.slug === hash); if (i >= 0 || !hash || hash === '#metrics') move({i}, ''); };
    const build = () => { view?.unmount(); view = (PHONE.matches ? phone : booth)(root, api, move); };
    // 轉方向、拉視窗後各段高度全變了：原本停在這一區，就繼續停在這一區（要扣掉上面的選單）
    const top = () => root.getBoundingClientRect().top - parseFloat(getComputedStyle(document.documentElement).scrollPaddingTop);
    const dock = () => { docked = Math.abs(top()) < 40; };
    const stay = () => { if (docked) scrollTo({top: scrollY + top(), behavior: 'instant'}); };
    const turn = () => { if (innerWidth !== width) { width = innerWidth; stay(); } };
    const swap = () => { build(); view.show(api.state, null); stay(); };
    root.classList.toggle('framed', FRAME); meta.content = plain + ',viewport-fit=cover'; // 少了 cover，env(safe-area-inset-*) 永遠是 0
    build(); PHONE.addEventListener('change', swap); addEventListener('scroll', dock, {passive: true}); addEventListener('resize', turn); addEventListener('popstate', back, true);
    return {
      show: (state, was) => view.show(state, was), lane: () => view.lane?.(),
      unmount() { view.unmount(); meta.content = plain; PHONE.removeEventListener('change', swap); removeEventListener('scroll', dock); removeEventListener('resize', turn); removeEventListener('popstate', back, true); },
      ...OUTER && {reveal: () => scrollTo({top: scrollY + top(), behavior: 'instant'})}, // scrollIntoView 會連外面那一頁一起捲
    };
  },
});
}
