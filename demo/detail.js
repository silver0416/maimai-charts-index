// 詳細頁的共用部分：資料、五邊圖、note 排列的圖、譜面影片，以及切換設計的外框。
// 每一種設計是 designs/ 裡的一個檔案，用 DETAIL.add({id, name, css, mount}) 登記，彼此不影響。
window.DETAIL = (() => {
const {songs, intro} = window.MAIDX;
const $ = id => document.getElementById(id);
const esc = s => String(s).replace(/[&<>"]/g, c => ({'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;'}[c]));
// 最後一小句包成一塊，換行時整句一起走，不會只剩一兩個字掉到下一行
const tail = s => esc(s).replace(/([，。、])([^，。、]{4,13}[。？！.]*)$|(「?[^，。、]{5}[。？！.]*)$/, (_, mark = '', last, end) => `${mark}<span class="ph">${last || end}</span>`);
const calm = matchMedia('(prefers-reduced-motion: reduce)'), art = window.noteArt;

// 定義取自原企劃書第三節
const DEF = {
  擊速: ['speed', '譜面交互打擊最密集的段落，在單位時間內要敲打幾下。', '分數高：最密的那一段，手要敲得很快。'],
  爆發: ['burst', '譜面密集的段落，是否集中在少數段落。', '分數高：平常還好，突然來一段很密的，例如尾殺。'],
  位移: ['move', '遊玩譜面時，雙手需要移動的距離。', '分數高：note 散在盤面各處，手臂要大範圍來回。'],
  讀星: ['slide', '譜面中有多少需要判讀滑星的段落。', '分數高：常常好幾條滑星同時在跑，要判斷先滑哪一條。'],
  刷鍵: ['sweep', '譜面中有多少刷鍵的段落。', '分數高：整首歌有很長的時間都在刷鍵。'],
};
// 大卡展開的一句話簡介：寫成一個問題，分數高低就是答案
const TITLE = {
  擊速: '最密的那一段，手要敲多快',
  爆發: '會不會突然來一段很密的',
  位移: '打完這張譜，手要跑多遠',
  讀星: '多常同時出現好幾條滑星',
  刷鍵: '整首歌有多少時間都在刷',
};
// 定案的兩種（電腦的左右對照、手機版）用的說明：定義和說明合併成一段，約 100 字（草稿，等文案表定案再換）
const TELL = {
  擊速: '看整首譜最密集的一段，每秒要敲幾下。不管是交互還是兩手一起拍，敲幾下就算幾下。滑星只算開頭那一下，刷鍵一整組也只算一下，所以刷得再長都不會變快。它只看最密的那一段，至於整首密不密集，要搭配「爆發」一起看。',
  爆發: '看最密集的一段，密度是整首譜平均的幾倍。平常輕鬆、最後突然尾殺的譜，會特別明顯。爆發不明顯，不代表這張譜輕鬆，也可能是從頭到尾都一樣密，沒有任何喘息的空間。至於會在哪裡突然變密，這個指標看不出來。',
  位移: '看打完整首譜，雙手總共要移動多少距離。我們用自己開發的 MaiMotionDemo，推算每一下會由哪隻手去打，再把兩隻手走過的路加起來。所以東西很多，不一定要跑很遠；東西很少，也可能整首都在盤面上來回奔波。',
  讀星: '看整首譜有多少比例的時間，同時有兩組以上的滑星在跑。同時出發的星星算同一組，因為不用想先後。滑星一條接一條的譜，數量再多也不會算進來。所以讀星不明顯，不代表沒有滑星，只是很少需要判斷先滑哪一條。',
  刷鍵: '看整首譜有多少比例的時間，雙手在刷鍵。算的是時間，不是數量，所以輕輕帶過的一下，跟繞著盤面刷好幾圈，差別會很明顯。兩隻手同時刷的時候，會分開計算再加起來。至於刷起來順不順手，這個指標看不出來。',
};
// 問句也是文案表的版本。| 是放不下一行時可以斷開的地方，不會顯示
const ASK = {
  擊速: '這張譜很快到底|是有多快？',
  爆發: '這張譜，|會不會突然翻臉？',
  位移: '我現在還有力氣|打這張譜嗎？',
  讀星: '這麼多條滑星|到底要先滑哪一條啦？',
  刷鍵: '手到底還要黏在|機台上多久？',
};
// talk.js 有給一句話和內文就用它的（先放的幹話，沒有標點），沒有就用原本的說明
const TALK = window.TALK || {};
const metrics = Object.entries(DEF).map(([name, [slug, def, high]]) => ({name, slug, def, high, title: TITLE[name], q: intro[name].q, ask: ASK[name], tell: TELL[name], story: intro[name].p, songs: songs[name], ...TALK[name]}));

/* ---------- 五邊圖 ---------- */
// 第 i 個角在半徑 r（0–100）的位置，擊速在正上方，順時針
const corner = (i, r = 100) => { const a = (-90 + 72 * i) * Math.PI / 180; return [r * Math.cos(a), r * Math.sin(a)].map(n => +n.toFixed(1)); };
// v 是五個分數；on 是要強調的指標；mini 是小圖，只標出強調的數字；score 為 false 時只寫名稱，不寫分數
function radar(v, {on = -1, mini = false, score = true} = {}) {
  const ring = k => metrics.map((_, i) => corner(i, 100 * k).join()).join(' ');
  // 角上的字貼著五邊形的角；兩行（名稱、分數）以角為中心，不寫分數的只有一行名稱，字大一點
  const label = !score
    ? (m, i) => { const c = i === on, s = c ? 25 : 20, [x, y] = [[0, -124], [133, -40], [100, 101], [-100, 101], [-133, -40]][i]; return `<text class="${c ? 'on' : ''}" x="${x}" y="${y + s * .36}" font-size="${s}" text-anchor="middle">${m.name}</text>`; }
    : mini
    ? (m, i) => { const c = i === on, [x, y] = [[0, c ? -146 : -114], [140, c ? -36 : -20], [76, 116], [-76, 116], [-140, c ? -36 : -20]][i]; return `<g text-anchor="middle"><text class="${c ? 'on' : ''}" x="${x}" y="${y}" font-size="30">${m.name}</text>${c ? `<text class="v on" x="${x}" y="${y + 34}" font-size="36">${v[i].toFixed(1)}</text>` : ''}</g>`; }
    : (m, i) => { const c = i === on ? 'on' : '', [x, y] = [[0, -118], [128, -22], [74, 118], [-74, 118], [-128, -22]][i]; return `<g text-anchor="middle"><text class="${c}" x="${x}" y="${y - 14}" font-size="17">${m.name}</text><text class="v ${c}" x="${x}" y="${y + 9}" font-size="${c ? 25 : 20}">${v[i].toFixed(1)}</text></g>`; };
  const say = score ? metrics.map((m, i) => m.name + ' ' + v[i]).join('、') : '由高到低：' + metrics.map((m, i) => [v[i], m.name]).sort((a, b) => b[0] - a[0]).map(x => x[1]).join('、');
  return `<svg class="radar" viewBox="${!score ? '-165 -138 330 252' : mini ? '-178 -178 356 336' : '-160 -154 320 288'}" role="img" aria-label="${say}">
    <polygon points="${ring(1)}" fill="var(--face)" stroke="#8FA3BC" stroke-width="2" stroke-linejoin="round"/>
    ${metrics.map((_, i) => `<path d="M0 0L${corner(i).join(' ')}" stroke="#D2DEEC" stroke-width="1.5"/>`).join('')}
    <path class="shape" d="${shape(v)}" fill="var(--main-soft)" stroke="var(--main-line)" stroke-width="3.5" stroke-linejoin="round"/>
    <polygon points="${ring(.5)}" fill="none" stroke="#5F7188" stroke-width="2" stroke-dasharray="5 4"/>
    ${metrics.map(label).join('')}
  </svg>`;
}
// 分數圍成的形狀。超過 10 分時停在外框，數字照實顯示
function shape(v) {
  return 'M' + v.map((d, i) => corner(i, Math.min(d, 10) * 10).join(' ')).join('L') + 'Z';
}
// 換一張五邊圖，並讓形狀從舊的分數滑到新的分數；第一次捲到時從平均值長出來
function morph(box, v, opt) {
  const first = !box.firstChild, old = first ? shape([5, 5, 5, 5, 5]) : box.querySelector('.shape').getAttribute('d');
  box.innerHTML = radar(v, opt);
  if (calm.matches) return;
  const p = box.querySelector('.shape'), d = p.getAttribute('d');
  p.style.d = `path("${old}")`; p.getBoundingClientRect();
  const grow = () => { p.style.d = `path("${d}")`; };
  first ? once(box, grow) : grow();
}

// 元素第一次出現在畫面裡時做一件事。還沒等到就被換掉的，換設計時一起收掉
const waiting = new Map();
const once = (el, run) => { const io = new IntersectionObserver(es => { if (es.at(-1).isIntersecting) { io.disconnect(); waiting.delete(io); run(); } }, {threshold: .3}); waiting.set(io, el); io.observe(el); };

/* ---------- 譜面影片 ---------- */
// 靠近畫面才載入，離開就停；暫停是共用的，按一次全部一起停
let paused = calm.matches;
const players = new Set();
function player(video, button) {
  let song = null, near = false;
  const sync = () => {
    if (button) { button.textContent = paused ? '播放' : '暫停'; button.classList.toggle('off', paused); }
    if (!song || !near) return video.pause();
    const src = `../v/${song.clip}.mp4`;
    if (video.getAttribute('src') !== src) video.src = src;
    // iPhone 開省電模式時不准自動播：按鈕改成「播放」，讓人自己按
    paused ? video.pause() : video.play().catch(e => { if (e.name === 'NotAllowedError') { paused = true; players.forEach(p => p.sync()); } });
  };
  const io = new IntersectionObserver(es => { near = es.at(-1).isIntersecting; sync(); }, {rootMargin: '200px'});
  io.observe(video);
  button?.addEventListener('click', () => { paused = !paused; near = true; players.forEach(p => p.sync()); });
  const me = {
    sync,
    set(s) { if (s === song) return; song = s; video.poster = `posters/${s.clip}.jpg`; video.setAttribute('aria-label', `${s.name} 的譜面片段`); sync(); },
    destroy() { io.disconnect(); video.pause(); video.removeAttribute('src'); video.load(); players.delete(me); },
  };
  players.add(me); sync();
  return me;
}

/* ---------- 共用的小塊 HTML ---------- */
const polar = (deg, r) => [Math.sin(deg * Math.PI / 180) * r, -Math.cos(deg * Math.PI / 180) * r].map(n => n.toFixed(2)).join(' ');
const html = {
  screen: `<div class="screen"><video width="720" height="720" muted loop playsinline preload="none"></video><button class="btn alt sm" type="button">暫停</button></div>`,
  songs: (i, k) => metrics[i].songs.map((x, j) => `<button type="button" aria-pressed="${j === k}" data-k="${j}"><i>${x.lv}</i><span${/[ぁ-ヿ]/.test(x.name) ? ' lang="ja"' : ''}>${esc(x.name)}</span><small>${x.type} ${x.diff}</small></button>`).join(''),
  // 問句在逗號（或 |）處才斷行
  q: (i, key = 'q') => metrics[i][key].match(/[^，|]+，?/g).map(t => `<span class="ph">${esc(t)}</span>`).join(''),
  story: i => metrics[i].story.map(t => `<p>${tail(t)}</p>`).join(''),
  average: '<p class="key">虛線是同等級譜面的平均，5 分</p>',
  // 圓盤外圈：和機台一樣的八片按鈕，盤面半徑是 50。影片還沒載入時先看到裡面那圈線
  pads: `<svg class="pads" viewBox="-50 -50 100 100" aria-hidden="true">${'<circle class="dial" cx="-.6" cy="-.4" r="38.3" pathLength="8"/>'.repeat(2)}${[...Array(8)].map((_, j) => { const m = 45 * j + 22.5; return `<path d="M${polar(m - 19, 49)}A49 49 0 0 1 ${polar(m + 19, 49)}L${polar(m + 19, 54.5)}A54.5 54.5 0 0 0 ${polar(m - 19, 54.5)}Z"/>`; }).join('')}</svg>`,
};

/* ---------- 狀態與切換 ---------- */
// state.i 是指標（-1 是還沒選），state.k 是第幾首示範曲。畫面永遠由 state 一次畫完，不等任何動畫
const designs = [];
// 定案的兩種：電腦用「左右對照」，手機用「手機版」。網址沒有指定設計時自己選，視窗拉過界線時跟著換；自己挑過就照挑的
const FINAL = ['duel', 'pocket'], handy = matchMedia('(max-width:719.9px),(max-height:500px) and (max-width:1000px)'), best = () => FINAL[+handy.matches];
let state = {i: -1, k: 0}, view = null, cur = null, picked = false, root, sheet;
const url = () => { const u = new URL(location); picked ? u.searchParams.set('design', cur.id) : u.searchParams.delete('design'); u.hash = state.i < 0 ? (u.hash === '#about' ? u.hash : u.hash && '#metrics') : '#' + metrics[state.i].slug; return u; };
// to 決定網址怎麼記：'push' 可以按上一頁回來、'replace' 只更新網址、'' 不動；fade 為 false 時不做整頁過場（跟著捲動換內容時用）
function go(next, {to = 'push', fade = true} = {}) {
  const was = state; state = {...state, ...next};
  if ('i' in next && next.i !== was.i && !('k' in next)) state.k = 0;
  if (to && state.i !== was.i) try { history[to + 'State'](null, '', url()); } catch {} // Safari 短時間內改太多次網址會丟錯，少記一次沒關係
  const draw = () => { view?.show(state, was); api.onchange?.(); }; // 手機預覽是內嵌的，可能在畫面建好前就被叫到，先記住就好
  if (fade) view?.before?.(state, was);
  return fade ? smooth(draw) : Promise.resolve(draw());
}
// 過場約 0.3 秒（時間寫在 index.html 的 ::view-transition）。回傳的 promise 在畫面更新後完成，要移動焦點就等它
// ripple 是換顏色時用的：整頁當一張圖，由它決定新畫面怎麼蓋上來
const page = document.documentElement;
let moving = null;
function smooth(run, ripple) {
  if (calm.matches || !document.startViewTransition) { run(); return Promise.resolve(); }
  page.classList.toggle('ripple', !!ripple);
  const t = moving = document.startViewTransition(run);
  t.ready.then(ripple).catch(() => {}); t.finished.catch(() => {}).then(() => { if (moving === t) { moving = null; page.classList.remove('ripple'); } });
  return t.updateCallbackDone;
}
// 過場中點擊會落在整頁上而不是按鈕上：直接結束過場，把這一下交給底下的東西，不用等它播完
addEventListener('click', async e => {
  if (!moving || !e.isTrusted || e.target !== page) return;
  const t = moving; t.skipTransition(); await t.finished.catch(() => {});
  document.elementFromPoint(e.clientX, e.clientY)?.closest('button, a, summary, [role=tab]')?.click();
});
const api = {metrics, radar, corner, shape, morph, art, player, html, esc, tail, calm, go, get state() { return state; },
  still: () => moving ? moving.finished.catch(() => {}) : Promise.resolve(), // 等這一次過場真的播完（沒有過場就馬上）
  lane: () => view?.lane?.()}; // 給頁首的選單（topbar.js）：這個設計要它和誰一樣寬、底下會經過哪些卡片。onchange 是畫面換過之後要通知誰
function use(id) {
  const next = designs.find(d => d.id === id); if (next === cur) return;
  view?.unmount?.(); cur = next;
  const bg = cur.bg || '#fff'; // 不是白底：首頁往下多留一段給漸層變色，第一屏維持原樣
  sheet.textContent = `:root{--next:${bg}}${bg === '#fff' ? '' : '.hero{--more:38svh;--fade:46svh}'}\n` + cur.css; root.replaceChildren(Object.assign(document.createElement('div'), {className: 'd-' + cur.id}));
  for (const [io, el] of waiting) if (!el.isConnected) { io.disconnect(); waiting.delete(io); }
  view = cur.mount(root.firstChild, api); view.show(state, null);
  // note 的圖第一次捲到時動一輪，讓人知道它會動；文字和按鈕不動
  for (const h of root.querySelectorAll('.note-host')) once(h, () => art.play(h));
  $('demoPick').value = cur.id; api.onchange?.();
}
const slugAt = () => metrics.findIndex(m => '#' + m.slug === location.hash);
function start() {
  root = $('metrics'); sheet = document.head.appendChild(document.createElement('style'));
  // 清單把定案的兩種排在最前面，編號還是照 index.html 裡的順序
  const list = [...designs].sort((a, b) => (FINAL.indexOf(b.id) >= 0) - (FINAL.indexOf(a.id) >= 0) || (FINAL.includes(a.id) ? FINAL.indexOf(a.id) - FINAL.indexOf(b.id) : 0));
  $('demoPick').innerHTML = list.map(d => `<option value="${d.id}"></option>`).join('');
  const tight = matchMedia('(max-width:560px),(max-height:500px)'), label = () => list.forEach((d, n) => { $('demoPick').options[n].textContent = tight.matches ? `${d.n} ${d.name.split(' ')[0]}` : `設計${d.n} ${d.name}`; }); // 手機放不下，只寫編號和前半段
  label(); tight.addEventListener('change', label);
  // 停到第 i 個指標該看的位置。捲動型的設計各指標在不同高度，由它自己決定
  const land = i => i >= 0 && view.reveal ? view.reveal(i) : root.scrollIntoView({behavior: 'instant'});
  // 換設計時高度會變：已經在看詳細頁的話，過場裡就直接停到同一個指標，不會先換再跳
  const swap = id => { const here = root.getBoundingClientRect().top < innerHeight * .5, i = state.i; use(id); history.replaceState(null, '', url()); if (here) land(i); };
  const change = id => smooth(() => { picked = true; swap(id); });
  $('demoPick').addEventListener('change', e => change(e.target.value));
  for (const [id, step] of [['demoPrev', -1], ['demoNext', 1]]) $(id).addEventListener('click', () => change(list[(list.indexOf(cur) + step + list.length) % list.length].id));
  handy.addEventListener('change', () => { if (!picked) swap(best()); });
  // 粉藍對調：新的顏色從按鈕蓋過整頁。預設是藍色，粉色記在網址的 color=pink，重新整理或傳給別人都一樣
  $('demoTone').addEventListener('click', () => {
    const r = $('demoTone').getBoundingClientRect(), x = r.x + r.width / 2, y = r.y + r.height / 2, far = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y));
    smooth(() => {
      const pink = page.dataset.main !== 'pink', u = new URL(location);
      if (pink) { page.dataset.main = 'pink'; u.searchParams.set('color', 'pink'); } else { delete page.dataset.main; u.searchParams.delete('color'); }
      history.replaceState(history.state, '', u);
    }, () => page.animate({clipPath: [0, far].map(d => `circle(${d}px at ${x}px ${y}px)`)}, {duration: 450, easing: 'cubic-bezier(.4,0,.2,1)', pseudoElement: '::view-transition-new(root)'}));
  });
  const i = slugAt(); if (i >= 0) state = {i, k: 0};
  const wish = new URLSearchParams(location.search).get('design'); picked = designs.some(d => d.id === wish); use(picked ? wish : best());
  if (i >= 0) land(i);
  // 一開始往下捲就先把 15 張封面圖抓好（約 250KB），第一次換指標才不會看到空的盤面；掛在 api 上留著，瀏覽器才不會回收後又重抓
  const near = new IntersectionObserver(es => { if (!es.at(-1).isIntersecting) return; near.disconnect(); api.covers = metrics.flatMap(m => m.songs.map(s => Object.assign(new Image(), {src: `posters/${s.clip}.jpg`}))); }, {rootMargin: '0px 0px -8%'});
  near.observe(root);
  // 頁面已經開著、直接把網址改成 #move：頁面上沒有同名的區塊，瀏覽器不會自己捲，替它捲過去。上一頁、下一頁不算，照瀏覽器記得的位置
  window.navigation?.addEventListener('navigate', e => { if (e.hashChange && e.navigationType !== 'traverse') setTimeout(() => { const i = slugAt(); if (i >= 0) land(i); }); });
  addEventListener('popstate', () => { const to = slugAt(); if (to !== state.i && (to >= 0 || location.hash === '' || location.hash === '#metrics')) { go({i: to}, {to: ''}); if (to >= 0) view.reveal?.(to); } });
}
return Object.assign(api, {add: d => designs.push(Object.assign(d, {n: designs.length + 1})), start});
})();
