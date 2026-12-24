// 手機版提案：上面看、下面按。上方一整面顏色（粉紅、藍輪流）放名稱、影片和五邊圖，拇指碰得到的下方三分之一全是操作。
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
          <canvas class="ghost" width="400" height="400" aria-hidden="true"></canvas>
          <div class="disc"><video width="720" height="720" muted loop playsinline preload="none"></video></div>
          <button class="pause" type="button"></button>${html.average}
          <div class="plot"><svg viewBox="-98 -103 196 187" role="img">
            <polygon points="${ring(100)}" fill="#fff" stroke="var(--ink)" stroke-width="3.5" stroke-linejoin="round"/>
            ${[0, 1, 2, 3, 4].map(j => `<path d="M0 0L${corner(j).join(' ')}" stroke="var(--line)" stroke-width="1.5"/>`).join('')}
            <path class="shape" fill="var(--main-soft)" stroke="var(--main-line)" stroke-width="4" stroke-linejoin="round"/>
            <polygon points="${ring(50)}" fill="none" stroke="var(--soft)" stroke-width="2.5" stroke-dasharray="6 5"/>
          </svg>${metrics.map(m => `<p aria-hidden="true">${m.name} <b></b></p>`).join('')}</div>
        </div></div>
      </div>
      <div class="sheet">
        <button class="grip" type="button" aria-label="說明"></button>
        <div class="song"><p></p><div class="chips" role="group" aria-label="示範曲">${'<button type="button"></button>'.repeat(3)}</div></div>
        <div class="words">${metrics.map((m, i) => `<div><div class="gist"><p class="def">${m.def}</p><p>${m.high}</p></div><div class="story">${html.story(i)}</div></div>`).join('')}</div>
      </div>
    </div>`;
  const q = s => root.querySelector(s), kids = s => [...q(s).children], box = el => el.getBoundingClientRect();
  const bar = q('.tabs'), panel = q('.panel'), stage = q('.stage'), sheet = q('.sheet'), big = q('.big'), wipe = q('.wipe'), disc = q('.disc'), ghost = q('.ghost'), video = q('video'), pause = q('.pause');
  const tabs = kids('.tabs'), [orbs, flies] = ['.orb', '.fly'].map(s => [...root.querySelectorAll(s)]), bigs = kids('.big'), chips = kids('.chips'), words = kids('.words'), marks = [...root.querySelectorAll('.plot p')];
  const clip = player(video, pause), pen = ghost.getContext('2d');
  const posters = {}, poster = s => posters[s.clip] ??= Object.assign(new Image(), {src: `posters/${s.clip}.jpg`});
  let at = {i: -1, k: 0}, held = 0, turn = 0, rolling = null, drawn = null, raf = 0, W, H, D;
  // 盤面寬、高和圓盤直徑。先量完再改畫面：改到一半才量，瀏覽器會當場重排整頁，慢的手機每一下都會頓
  const measure = () => { W = stage.clientWidth; H = stage.clientHeight; D = disc.offsetWidth; };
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
  const pulled = () => box(root).top < -40; // 說明拉上來了
  const face = () => pause.classList.toggle('off', pause.textContent === '播放');
  bar.addEventListener('click', e => { const i = tabs.indexOf(e.target.closest('.tab')); if (i < 0) return; if (i !== at.i) return move({i}); art.play(bigs[i]); if (pulled()) glide(box(root).top); });
  bar.addEventListener('keydown', e => { const to = {ArrowRight: (at.i + 1) % 5, ArrowDown: (at.i + 1) % 5, ArrowLeft: (at.i + 4) % 5, ArrowUp: (at.i + 4) % 5, Home: 0, End: 4}[e.key]; if (to === undefined) return; e.preventDefault(); move({i: to}, 'replace'); tabs[to].focus({preventScroll: true}); });
  q('.chips').addEventListener('click', e => { const k = chips.indexOf(e.target.closest('button')); if (k >= 0) move({k}); });
  pause.addEventListener('focus', () => { if (pause.matches(':focus-visible') && box(sheet).top < box(pause).bottom) glide(box(root).top); }); // 鍵盤移到暫停鈕，它卻被說明蓋住
  const label = new MutationObserver(face); label.observe(pause, {childList: true}); face(); // 省電模式不准自動播時，共用的 player 會自己把字改成「播放」
  for (const s of ['.grip', '.song p']) q(s).addEventListener('click', () => glide(pulled() ? box(root).top : Math.min(box(sheet).top, box(root).bottom - innerHeight)));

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
    show(state, was) {
      const i = Math.max(0, state.i), k = state.k, last = at; if (i === last.i && k === last.k) return;
      const m = metrics[i], s = m.songs[k], live = was && !calm.matches, dir = turn || Math.sign(i - last.i || k - last.k), x = offset();
      measure();
      const b = box(big).bottom, soar = live && i !== last.i && b > 20 && box(sheet).top > b; // 主視覺被說明蓋住時不飛，免得從字上面掃過去
      const trips = soar ? [route(i, true), route(last.i, false)] : [], coming = soar && beats(orbs[i]), going = soar && beats(bigs[last.i]);
      if (live) paint(video.readyState > 1 ? video : poster(song()));
      at = {i, k};
      root.dataset.tone = i % 2; wipe.dataset.tone = last.i % 2; hero.style.setProperty('--next', i % 2 ? 'var(--sub)' : 'var(--main)');
      tabs.forEach((t, j) => { t.setAttribute('aria-selected', j === i); t.tabIndex = j === i ? 0 : -1; });
      bigs.forEach((b, j) => { b.hidden = j !== i; b.classList.toggle('note-host', j === i); }); words.forEach((w, j) => { w.hidden = j !== i; });
      panel.setAttribute('aria-labelledby', tabs[i].id);
      q('h2').textContent = m.name; q('h3').innerHTML = html.q(i);
      q('.song p').innerHTML = `${esc(s.name.slice(0, -2))}<span>${esc(s.name.slice(-2))}</span> <small>${s.type} ${s.diff}</small>`; // 最後兩個字綁在一起，不會只剩一個字掉到下一行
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
      cancelAnimationFrame(raf); clip.destroy(); enter.disconnect(); label.disconnect();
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
/* --clear 是底部要讓開多少：demo 的切換列佔 76px，正式站設成 0 就貼底 */
${PAGE}{--clear:76px;--under:max(var(--clear),env(safe-area-inset-bottom,0px))}
${PAGE}:has(.d-pocket.framed){--clear:0px}
.d-pocket{--bar:80px;--slot:50px;--text:100px;position:relative;display:flex;flex-direction:column;overflow-x:clip;background:var(--white)}
/* 兩色輪流。不用會繼承的變數：那樣每換一次，底下幾百個 note 的零件都要跟著重算 */
.d-pocket :is(.stage,.slot,.wipe){background:var(--main)}
.d-pocket[data-tone="1"] :is(.stage,.slot),.d-pocket .wipe[data-tone="1"]{background:var(--sub)}
.d-pocket[data-tone="1"] .wipe[data-tone="0"]{background:var(--main)}
.d-pocket button{-webkit-tap-highlight-color:transparent;scroll-margin:0}
.d-pocket :focus-visible{outline-color:var(--ink)}
.d-pocket i{font-style:normal}
.d-pocket .art{width:100%;height:100%}

/* 看的部分。高度用 svh：工具列收起來時盤面不動，多出來的高度露出下面的說明。
   手勢列也一樣：Safari 收起工具列才會露出它，那時高度夠用；App 裡的瀏覽器沒有工具列（lvh 等於 svh），它一直都在，才要扣掉。
   --a 是下面還放得下定義和「分數高」（--text）時的高度；比盤面需要的 --m 還矮，就整段收到下面，不要切在一半 */
.d-pocket .stage{--a:min(150vw,100svh - max(var(--clear),env(safe-area-inset-bottom,0px) - 100lvh + 100svh) - var(--bar) - 76px - var(--text));--m:min(102vw,480px);position:sticky;top:0;height:calc(24px + max(var(--a),min(var(--a) + var(--text),(var(--m) - var(--a)) * 999)));padding-bottom:24px;overflow:hidden;overflow:clip;touch-action:pan-y pinch-zoom;user-select:none;-webkit-user-select:none}
.d-pocket .wipe{position:absolute;inset:0;visibility:hidden}
.d-pocket .fit{position:relative;height:100%;container:fit/size;display:grid;grid-template-rows:auto minmax(0,1fr)}
.d-pocket .top{padding:3.6cqh 4.3cqw 2cqh}
.d-pocket h2{font-size:min(24.5cqw,19.4cqh);line-height:1}
.d-pocket h3{margin-top:2.4cqh;font-size:min(6.2cqw,5.6cqh);line-height:1.28;text-wrap:wrap}
.d-pocket h3 .ph{display:block}
.d-pocket h3 .ph:only-child{max-width:7.3em} /* 沒有逗號的三句，在第七個字後面斷都剛好是詞的邊界 */
.d-pocket .big{position:absolute;right:-4cqw;top:-2.4cqh;width:min(42cqw,37cqh);aspect-ratio:1;border:3px solid var(--ink);border-radius:50%}
.d-pocket .big i{display:block;width:100%;height:100%;border-radius:50%;background:var(--white);overflow:hidden}
.d-pocket .big i[hidden]{display:none}
.d-pocket .duo{position:relative;container-type:size}
/* 圓盤靠左上、五邊圖靠右下，錯開來放，兩個才能都比並排時大。
   第三項是不碰到「刷鍵」標籤的上限：標籤和圓盤中心一樣高時最緊，盤面再高一點，標籤往下錯開，圓盤就能再大 */
.d-pocket .duo>*{--d:min(42cqw + 15cqh,100cqh - 46px,max(58.9cqw - 31px,39cqw + 26cqh - 34px))}
.d-pocket .disc,.d-pocket .ghost{position:absolute;left:1.6cqw;top:0;width:var(--d);height:var(--d);border:6px solid var(--ink);border-radius:50%;background:var(--ink);overflow:hidden}
.d-pocket .ghost{visibility:hidden}
.d-pocket .disc video{width:100%;height:100%;border-radius:50%;object-fit:cover}
.d-pocket .pause{position:absolute;left:2cqw;top:calc(var(--d) - 38px);width:44px;height:44px;padding:0;border:2px solid var(--ink);border-radius:50%;background:var(--white);font-size:14px;color:transparent;cursor:pointer}
.d-pocket .pause::before{content:"";position:absolute;inset:0;margin:auto;width:13px;height:15px;border:solid var(--ink);border-width:0 4px}
.d-pocket .pause.off::before{left:3px;width:15px;height:18px;border:0;background:var(--ink);clip-path:polygon(0 0,100% 50%,0 100%)}
.d-pocket .key{position:absolute;left:calc(2cqw + 45px);bottom:8px;display:block;width:9em;font-size:max(14px,2.2cqw);line-height:1.32;color:var(--ink)}
.d-pocket .key::before{display:inline-block;width:1.85em;margin-right:.45em;vertical-align:.28em;border-color:var(--ink)}
.d-pocket .plot{position:absolute;right:2cqw;bottom:max(28px,4.8cqw);width:min(max(43.6cqw,20cqw + 26cqh),100cqh - 62px)}
.d-pocket .plot p{position:absolute;width:max-content;translate:-50% -100%;display:grid;justify-items:center;padding:.2em .42em;border-radius:10px;font:var(--bold) max(14.5px,2.4cqw)/1.15 var(--head);white-space:nowrap}
.d-pocket .plot b{font:var(--numw) 1.24em/1 var(--num)}
.d-pocket .plot .on{background:var(--ink);color:#fff}
.d-pocket .plot p:nth-of-type(1){left:50%;top:1%}
.d-pocket .plot p:nth-of-type(2){left:86%;top:21%}
.d-pocket .plot p:nth-of-type(5){left:14%;top:21%}
.d-pocket .plot p:nth-of-type(3),.d-pocket .plot p:nth-of-type(4){top:100%;translate:-50% 0;grid-auto-flow:column;gap:4px;align-items:baseline}
.d-pocket .plot p:nth-of-type(3){left:77%}
.d-pocket .plot p:nth-of-type(4){left:min(23%,77% - 76px)} /* 圖很小時兩個標籤至少隔 76px */

/* 按的部分 */
.d-pocket .sheet{position:relative;z-index:1;margin-top:-24px;padding:0 16px 28px;border-top:2px solid var(--ink);border-radius:24px 24px 0 0;background:var(--white);touch-action:pan-y pinch-zoom}
/* 把手整塊有 44px 高，墊在歌名那一列底下 */
.d-pocket .grip{position:relative;display:block;width:100%;height:44px;margin-bottom:-32px;padding:0;border:0;border-radius:14px;background:none;cursor:pointer}
.d-pocket .grip::before{content:"";position:absolute;left:calc(50% - 18px);top:3px;width:36px;border-top:4px solid var(--line);border-radius:4px}
.d-pocket .grip:focus-visible{outline:0}
.d-pocket .grip:focus-visible::before{border-color:var(--ink);outline:3px solid var(--ink);outline-offset:3px}
.d-pocket :is(.song,.words){position:relative;pointer-events:none}
.d-pocket :is(.song p,.chips,.words p){pointer-events:auto}
.d-pocket .song{display:grid;grid-template-columns:minmax(0,1fr) auto;gap:12px;align-items:center;height:62px}
.d-pocket .song p{font-family:var(--font);font-weight:var(--bold);font-size:16px;line-height:1.2;line-break:strict}
.d-pocket .song :is(span,small){white-space:nowrap}
.d-pocket .song small{display:block;font-weight:var(--w);font-size:14px;line-height:1.3;color:var(--soft)}
.d-pocket .chips{display:flex;gap:6px}
.d-pocket .chips button{flex:none;width:clamp(44px,13.4vw,52px);height:48px;padding:0;border:0;border-radius:12px;background:var(--tint-2);color:var(--ink);font:var(--numw) 19px/1 var(--num);cursor:pointer}
.d-pocket .chips [aria-pressed=true]{background:var(--ink);color:#fff}
.d-pocket .chips button:active{transform:scale(.9)}
.d-pocket .words{display:grid}
.d-pocket .words>div{grid-area:1/1}
.d-pocket .words>[hidden]{display:block;visibility:hidden} /* 五份疊在同一格，換指標時長度不變，分頁列才不會跳 */
.d-pocket .words p{text-wrap:pretty}
.d-pocket .gist{min-height:calc(var(--text) - 6px);padding-top:6px}
.d-pocket .words .def{margin-bottom:6px;font-size:18px;line-height:1.5;font-weight:var(--bold)}
.d-pocket .story{margin-top:18px;padding-top:12px;border-top:2px solid var(--line);color:var(--soft)}
.d-pocket .story p{margin-top:10px}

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
@media(hover:hover){.d-pocket .tab:not(.hit):hover .orb{transform:translateY(-8px) scale(1.16);@media(prefers-reduced-motion:reduce){transform:none}}.d-pocket .chips button:not([aria-pressed=true]):hover{background:var(--line)}}

/* 直立的平板：整組放大，說明文字不拉到整個螢幕寬 */
@media(min-width:600px) and (min-height:501px){
  .d-pocket{--bar:112px;--slot:72px;--text:78px}
  .d-pocket .tab{gap:5px;font-size:19px}
  .d-pocket .pause{width:56px;height:56px}
  .d-pocket .key{left:calc(2cqw + 68px);width:auto;white-space:nowrap}
  .d-pocket .sheet{padding-inline:max(24px,50% - 340px)}
  .d-pocket .chips{gap:10px}.d-pocket .chips button{width:88px;height:52px;font-size:22px}
  .d-pocket .song p{font-size:19px}.d-pocket .song small{font-size:16px}
  .d-pocket .words .def{font-size:22px}
}

/* 橫拿：分頁列改成右手邊直的一排，選歌在左手拇指的位置，盤面在中間 */
${SIDE}{
  .d-pocket{--slot:min(46px,11.6svh);flex-direction:row;align-items:flex-start}
  .d-pocket .panel{flex:1}
  .d-pocket .tabs{top:0;width:calc(88px + env(safe-area-inset-right,0px));height:100svh;grid-template:repeat(5,minmax(0,1fr))/minmax(0,1fr);padding:4px env(safe-area-inset-right,0px) 4px 0;border:0;border-left:2px solid var(--line)}
  .d-pocket .tab{height:auto;scroll-margin:0}
  .d-pocket .stage{position:relative;height:100svh;padding:0 0 28px env(safe-area-inset-left,0px)}
  .d-pocket .fit{grid-template:minmax(0,1fr)/31% minmax(0,1fr)}
  .d-pocket .top{padding:5cqh 0 0 2.6cqw}
  .d-pocket h2{font-size:min(13.6cqw,27cqh)}
  .d-pocket h3{margin-top:3cqh;font-size:min(2.8cqw,6.4cqh)}
  .d-pocket .big{right:-1.6cqw;top:-4cqh;width:33cqh}
  .d-pocket .duo>*{--d:min(59cqw,100cqh - max(var(--clear) - 28px,0px) - 22px)}
  .d-pocket .disc,.d-pocket .ghost{left:1.6cqw;top:12px}
  .d-pocket .pause{left:1.6cqw;top:calc(var(--d) - 30px)}
  .d-pocket .plot{right:4cqw;bottom:calc(36px + min(var(--clear),40px));width:min(33cqw,47cqh - min(var(--clear),40px)*.6)}
  .d-pocket .key{left:auto;right:calc(33cqh - 3px);top:12px;bottom:auto}
  @container fit (max-width:690px){.d-pocket .duo>*{--d:min(56.5cqw,100cqh - max(var(--clear) - 28px,0px) - 22px)}.d-pocket .big{width:26cqh}.d-pocket .plot{bottom:76px}.d-pocket .key{right:2.4cqw;top:auto;bottom:8px}}
  .d-pocket .sheet{margin-top:-28px;padding:0 16px 28px calc(16px + env(safe-area-inset-left,0px))}
  .d-pocket .song{position:absolute;left:calc(2vw + env(safe-area-inset-left,0px));bottom:calc(100% + 12px + min(var(--clear),36px));display:block;width:calc(31% - 2vw - 4px - env(safe-area-inset-left,0px)*.31);height:auto}
  .d-pocket .song small{display:inline;color:var(--ink)}
  .d-pocket .chips{margin-top:8px}
  .d-pocket .words{max-width:40em;margin:10px auto 0}
}

/* 手機上的整頁：頁首拿掉，把高度還給內容 */
@media(max-width:820px),(max-height:500px){
  ${PAGE}{--roof:0px;--eave:0px;scroll-padding:0 0 calc(84px + var(--under))} /* 沒有頁首，不用替它留位置 */
  ${PAGE} .hero{--more:38svh;--fade:46svh}
  ${PAGE} header{display:none}
  ${PAGE} #calc div{display:block;min-height:88px;padding:16px 0 16px 68px;position:relative}
  ${PAGE} #calc dt{font-family:var(--head);font-weight:var(--bold);line-height:1.4}
  ${PAGE} #calc i{position:absolute;left:0;top:18px;width:52px;height:52px;border:2px solid var(--ink);border-radius:50%;background:var(--white);overflow:hidden}
  ${PAGE} #calc .art{width:100%;height:100%}
}
${SIDE}{
  ${PAGE}{scroll-padding:0}
  ${PAGE} :is(#about,.join){padding-inline:env(safe-area-inset-left,0px) env(safe-area-inset-right,0px)}
}
${UP}{
  /* 首頁：標誌和標語留在上面，兩顆按鈕搬到拇指的位置，吉祥物從按鈕後面探頭 */
  ${PAGE} .hero{isolation:isolate;grid-template-rows:calc(var(--screen) - 210px)}
  ${PAGE} .deco{z-index:-1}
  ${PAGE} .core{position:static}
  ${PAGE} .cta{position:absolute;z-index:1;inset:auto max(20px,50% - 240px) calc(var(--more) + 72px);display:grid;justify-content:stretch;gap:10px;margin:0}
  ${PAGE} :is(.cta,.join) .btn{min-height:56px;font-size:18px}
  ${PAGE} .down{display:none}
  ${PAGE} .bot{--b:124px;right:max(36px,50% - 220px);bottom:calc(var(--more) + 150px)}
  ${PAGE} .still{left:50%;bottom:calc(var(--more) + 16px);translate:-50% 0}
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
    // 轉方向、拉視窗後各段高度全變了：原本停在這一區，就繼續停在這一區（電腦寬度時上面有頁首，要扣掉）
    const top = () => root.getBoundingClientRect().top - parseFloat(getComputedStyle(document.documentElement).scrollPaddingTop);
    const dock = () => { docked = Math.abs(top()) < 40; };
    const stay = () => { if (docked) scrollTo({top: scrollY + top(), behavior: 'instant'}); };
    const turn = () => { if (innerWidth !== width) { width = innerWidth; stay(); } };
    const swap = () => { build(); view.show(api.state, null); stay(); };
    root.classList.toggle('framed', FRAME); meta.content = plain + ',viewport-fit=cover'; // 少了 cover，env(safe-area-inset-*) 永遠是 0
    build(); PHONE.addEventListener('change', swap); addEventListener('scroll', dock, {passive: true}); addEventListener('resize', turn); addEventListener('popstate', back, true);
    return {
      show: (state, was) => view.show(state, was),
      unmount() { view.unmount(); meta.content = plain; PHONE.removeEventListener('change', swap); removeEventListener('scroll', dock); removeEventListener('resize', turn); removeEventListener('popstate', back, true); },
      ...OUTER && {reveal: () => scrollTo({top: scrollY + root.getBoundingClientRect().top, behavior: 'instant'})}, // scrollIntoView 會連外面那一頁一起捲
    };
  },
});
}
