// 設計「左右滑海報」：像音樂遊戲的選曲畫面，一個指標一張大海報，左右滑著看
DETAIL.add({
  id: 'swipe', name: '左右滑', bg: '#fff',
  css: `
/* --u 是 1440×900 時的 1px：海報跟著視窗的寬或高一起放大，誰先不夠就聽誰的。--peek 是鄰居露出來的寬度，--x 是右半邊（note 和說明）開始的位置。
   五邊圖小於 264px 時字會看不清楚，所以有下限；它多佔的 --d 由名稱縮小、note 往右讓來補 */
.d-swipe{--gap:clamp(10px,1.4vw,28px);--peek:clamp(40px,3.6vw,100px);--w1:clamp(112px,8.34vw,180px);--g1:20px;--f:7px;
  --h:max(600px,100svh - 188px - var(--w1)/2);--u:min((100vw - 2*var(--peek) - 2*var(--gap))/1296,var(--h)/652);--t:clamp(16px,17*var(--u),23px);
  --side:calc(var(--peek) + 16px);--col:max(264px,280*var(--u));--d:calc(var(--col) - 280*var(--u));--x:calc(var(--side) + var(--col) + 370*var(--u));--name:max(130px,220*var(--u) - var(--d));--ask:max(22px,30*var(--u));--disc:calc(330*var(--u));--right:calc(28*var(--u));--in:620deg;--out:-364deg;--at:85% 75%;--far:80%;
  position:relative;isolation:isolate;display:flex;flex-direction:column;gap:14px;padding:16px 0 84px;timeline-scope:--swipe-deck}
.d-swipe .p0{--bg:var(--main);--fg:var(--ink);--n1:#fff;--n2:#fff;--rim:var(--main-ink);--aw:760;--ax:-130;--ay:-28}
.d-swipe .p1{--bg:var(--ink);--fg:#fff;--aw:760;--ax:-70;--ay:20}
.d-swipe .p2{--bg:var(--tint-2);--fg:var(--ink);--aw:660;--ax:30;--ay:20}
.d-swipe .p3{--bg:var(--sub);--fg:var(--ink);--n1:#fff;--n2:#fff;--rim:var(--sub-ink);--aw:700;--ax:-138;--ay:5}
.d-swipe .p4{--bg:#fff;--fg:var(--ink);--aw:800;--ax:-72;--ay:-10}

.d-swipe .deck{display:flex;gap:var(--gap);padding-inline:calc(var(--peek) + var(--gap));overflow:auto hidden;scroll-snap-type:x mandatory;overscroll-behavior-x:contain;scrollbar-width:none;scroll-timeline:--swipe-deck inline}
.d-swipe .slide{flex:0 0 100%;display:grid;scroll-snap-align:center;scroll-snap-stop:always;view-timeline:--swipe-poster inline}
.d-swipe .poster{position:relative;isolation:isolate;min-height:var(--h);overflow:clip;border:2px solid var(--ink);border-radius:var(--r);background:var(--bg);color:var(--fg);font-size:var(--t);
  display:grid;grid-template:auto auto 1fr/var(--col) calc(336*var(--u)) 1fr;gap:calc(16*var(--u)) calc(24*var(--u));padding:calc(20*var(--u)) 0 calc(20*var(--u)) var(--side)}
.d-swipe .poster :focus-visible{outline-color:var(--fg)}
/* 鄰居：整張都能點，移上去會往中間靠過來 */
.d-swipe .slide:has(>[inert]){--pull:calc(.7*var(--gap));cursor:pointer}
.d-swipe .slide:not(:has(>[inert]))~.slide{--pull:calc(-.7*var(--gap))}

.d-swipe .pic{position:absolute;z-index:-1;inset:0 0 0 var(--x)}
.d-swipe .pic svg{position:absolute;right:calc(var(--ax)*var(--u) - var(--d));top:calc(var(--ay)*var(--u));width:calc(var(--aw)*var(--u));height:auto;max-width:none}
.d-swipe .pic:not(.wide){display:none}
/* 讀星交叉處有兩個箭頭整個被切掉，放大後會剩一小點邊 */
.d-swipe :is(.wide :is([data-u="0.45"],[data-u="0.55"]),.tall :is([data-u="0.5"],[data-u="0.59"]),.square :is([data-u="0.44"],[data-u="0.56"]))[data-p=t1]{display:none}
.d-swipe h2{grid-column:1/-1;width:fit-content;font-size:var(--name);line-height:.92;letter-spacing:-.02em;margin-left:-.04em;white-space:nowrap}
.d-swipe h2 span{display:inline-block}
.d-swipe .say{grid-column:1/3;display:grid;grid-template-columns:1fr auto;column-gap:16px;align-content:start}
.d-swipe h3{position:relative;grid-column:1/-1;font-size:var(--ask);margin-bottom:.2em}
.d-swipe .say p{line-height:1.6;text-wrap:pretty}
.d-swipe details{align-self:end}
.d-swipe summary{color:var(--fg);font-size:1em}
/* 說明打開時，海報的底色從圓盤後面漫開，蓋掉 note 但不蓋其他東西；文字繞著圓盤走 */
.d-swipe .story{position:absolute;z-index:-1;inset:0;padding:calc(26*var(--u)) calc(32*var(--u)) 0 calc(var(--x) + 18*var(--u));background:var(--bg)}
.d-swipe .story::before{content:"";float:right;width:calc(var(--disc) + 20*var(--u));height:100%;shape-outside:circle(calc(var(--disc)*.5 + 21*var(--u)) at calc(100% - var(--disc)*.5 + 4*var(--u)) calc(100% - var(--disc)*.5))}
.d-swipe .story p{margin:0 0 .5em;max-width:none}
@media(min-width:640.1px) and (max-width:1279.9px){.d-swipe .story{font-size:max(14px,.875em)}.d-swipe .story p{line-height:1.5}.d-swipe .story .ph{display:inline}} /* 海報高度固定，這段寬度的右半邊放不下整篇：字小一點、排緊一點，最後幾行才不會被切掉 */

.d-swipe .plot{grid-area:3/1;align-self:end}
.d-swipe .radar text{fill:var(--fg)}
.d-swipe .radar .on{fill:var(--main-ink);stroke:#fff;stroke-width:5;stroke-linejoin:round;paint-order:stroke}
.d-swipe .key{color:var(--fg);font-size:max(14px,.88em);line-height:1.6;white-space:nowrap}
.d-swipe .key::before{border-color:currentColor}
.d-swipe .songs{grid-area:3/2;grid-auto-rows:1fr;line-break:strict}
.d-swipe .songs button{grid-template:1fr auto auto 1fr/auto 1fr;gap:0 14px;padding:8px 12px 8px 8px;border-color:var(--ink);font-size:1em}
.d-swipe .songs i{grid-row:1/-1;align-self:stretch;display:grid;place-items:center;width:2.8em;padding:0;font-size:max(18px,25*var(--u));line-height:1}
.d-swipe .songs span{grid-area:2/2;text-wrap:balance}.d-swipe .songs small{grid-area:3/2;font-size:max(14px,.84em)}

.d-swipe .disc{position:absolute;right:var(--right);bottom:0;width:var(--disc);aspect-ratio:1;pointer-events:none} /* 圓以外的四個角留給後面的 note */
.d-swipe .disc>*{pointer-events:auto}
.d-swipe .wheel{position:absolute;inset:0;border-radius:50%;background:#000}
.d-swipe .wheel>*{position:absolute;inset:4%;width:92%;height:92%;border-radius:50%;object-fit:cover}
.d-swipe .wheel svg{inset:0;width:100%;height:100%;border-radius:0;fill:none}
.d-swipe .disc .btn{position:absolute;right:0;bottom:12px}

.d-swipe .dock{display:flex;justify-content:center;align-items:center;gap:var(--g1)}
.d-swipe .tabs{position:relative;display:grid;grid-template-columns:repeat(5,var(--w1));gap:var(--g1)}
.d-swipe .tabs button{position:relative;height:calc(var(--w1)/2);padding:0 0 0 .7em;border:2px solid var(--ink);border-radius:12px;background:var(--bg);color:var(--fg);font:var(--bold) calc(var(--w1)*.15)/1 var(--head);text-align:left;overflow:hidden;cursor:pointer}
.d-swipe .tabs svg{position:absolute;right:-13%;top:-7%;width:70%;height:auto}
.d-swipe .tabs span{position:relative}
.d-swipe .tabs [aria-selected=true]{outline:3px solid var(--ink);outline-offset:3px}
.d-swipe .tabs :focus-visible{outline:3px solid var(--focus);outline-offset:3px}
.d-swipe .arrow{width:52px;height:52px;padding:0}
.d-swipe .arrow svg{width:13px;stroke:currentColor}
.d-swipe .arrow:disabled{border-color:var(--line);background:var(--white);color:var(--line);cursor:default}

/* 直的螢幕和小視窗：文字、五邊圖、歌疊成左邊一欄，右邊從上到下是 note，圓盤一樣站在右下角 */
@media(orientation:portrait),(max-width:1000px),(max-height:500px){
  .d-swipe{--w1:clamp(92px,(100vw - 260px)/5,112px);--h:calc(100svh - 244px);--u:calc((100vw - 2*var(--peek) - 2*var(--gap))/717);--t:max(16px,16*var(--u));--col:calc(356*var(--u));--d:0px;--x:calc(var(--side) + 366*var(--u));--name:calc(176*var(--u));--ask:calc(31*var(--u));--disc:calc(280*var(--u));--right:calc(8*var(--u));--in:460deg;--out:-180deg;--far:110%}
  .d-swipe .p0{--aw:490;--ax:-200;--ay:-30}
  .d-swipe .p1{--aw:360;--ax:-67;--ay:85}
  .d-swipe .p2{--aw:300;--ax:15;--ay:75}
  .d-swipe .p3{--aw:360;--ax:-125;--ay:30}
  .d-swipe .p4{--aw:330;--ax:-38;--ay:-45}
  .d-swipe .pic.wide{display:none}.d-swipe .pic.tall{display:block}
  .d-swipe .poster{grid-template:none/var(--col) 1fr;align-content:space-between;row-gap:10px;padding-block:calc(18*var(--u)) calc(16*var(--u))}
  .d-swipe h3 .ph:only-child{max-width:7.4em;text-wrap:wrap} /* 每一句都排成兩行，斷在詞和詞之間 */
  .d-swipe .say{grid-column:1;grid-template-columns:1fr}
  .d-swipe .say>div{min-height:4.8em}
  .d-swipe .plot,.d-swipe .songs{grid-area:auto/1}
  .d-swipe .chart{width:max(264px,276*var(--u));margin-inline:auto}
  .d-swipe .songs{grid-auto-rows:auto}
}
/* 海報比螢幕高的時候，選曲列放到海報上面 */
@media(max-width:640px),(max-height:500px){.d-swipe{padding-bottom:40px}.d-swipe .dock{order:-1}}
/* 手機：一欄到底，名稱直排。說明打開時換掉五邊圖和歌，海報就不會變長 */
@media(max-width:640px){
  .d-swipe{--gap:10px;--peek:calc(7vw - var(--gap));--side:4.1vw;--u:.2564vw;--t:16px;--name:31vw;--ask:min(7.2vw,38px);--disc:77vw;--w1:44px;--g1:clamp(2px,(100vw - 336px)/6,12px);--f:5px;--in:280deg;--out:-40deg;--at:0% 0%;--far:145%;gap:0;padding-top:0}
  .d-swipe .p0{--aw:300;--ax:-86;--ay:-14}
  .d-swipe .p1{--aw:235;--ax:-44;--ay:-6}
  .d-swipe .p2{--aw:205;--ax:-7;--ay:10}
  .d-swipe .p3{--aw:230;--ax:-50;--ay:8}
  .d-swipe .p4{--aw:215;--ax:-47;--ay:-11}
  .d-swipe .pic{inset:0}.d-swipe .pic.tall{display:none}.d-swipe .pic.square{display:block}
  .d-swipe .poster{display:flex;flex-direction:column;gap:12px;padding:3.6vw var(--side) 0}
  .d-swipe h2 span{display:block}
  .d-swipe .plot{align-self:center}
  .d-swipe .disc{position:relative;right:auto;align-self:center;margin-top:auto}
  .d-swipe .story{position:static;padding:0}.d-swipe .story::before{content:none}
  .d-swipe .poster:has([open]) :is(.plot,.songs){display:none}
  .d-swipe .dock{position:sticky;top:70px;z-index:1;padding-block:10px;background:var(--white)} /* 停在頁首下面，捲到哪裡都知道是哪一張 */
  .d-swipe .arrow{width:44px;height:44px;min-height:0}
  .d-swipe .tabs button{height:44px}
  .d-swipe .tabs svg{width:150%;right:-25%;top:-10%}
  .d-swipe .tabs span{position:absolute;clip-path:inset(50%);font-size:16px}
}
/* 首頁吉祥物的下緣會從海報後面露出來，捲到這一區時用底色蓋掉 */
.d-swipe::before{content:"";position:absolute;z-index:-1;inset:0 0 auto;height:90px;background:var(--next);opacity:0}
.d-swipe.near::before{opacity:1}
@media(prefers-reduced-motion:no-preference){
  .d-swipe::before{transition:opacity .2s}
  .d-swipe .poster{transition:translate .25s cubic-bezier(.2,.8,.2,1)}
  @media(hover:hover){.d-swipe .slide:hover>[inert]{translate:var(--pull)}}
  .d-swipe .wheel svg{transition:rotate .4s cubic-bezier(.2,.8,.2,1)}
  .d-swipe .disc:hover .wheel svg{rotate:45deg}
  .d-swipe [open] .story{animation:swipe-open .32s cubic-bezier(.3,.6,.3,1)}
  @supports ((animation-timeline:view()) and (animation-range:entry)){
    /* 三層速度不同：note 最慢、字從兩邊併攏、圓盤最快並照滾過的距離轉 */
    .d-swipe .pic svg,.d-swipe h2 span,.d-swipe .disc,.d-swipe .wheel{animation:linear both;animation-timeline:--swipe-poster}
    .d-swipe .pic svg{animation-name:swipe-art}
    .d-swipe h2 span{--a:-60px;--b:120px;animation-name:swipe-name}
    .d-swipe h2 span+span{--a:60px;--b:240px}
    .d-swipe .disc{animation-name:swipe-disc}
    .d-swipe .wheel{animation-name:swipe-roll}
    /* 選曲框跟著海報一起滑 */
    .d-swipe .tabs::after{content:"";position:absolute;box-sizing:border-box;inset:calc(-1*var(--f)) auto calc(-1*var(--f)) calc(-1*var(--f));width:calc(var(--w1) + 2*var(--f));border:3px solid var(--ink);border-radius:calc(12px + var(--f));pointer-events:none;animation:swipe-frame linear both;animation-timeline:--swipe-deck}
    .d-swipe .tabs [aria-selected=true]:not(:focus-visible){outline:0}
  }
}
@keyframes swipe-art{0%{transform:translateX(-24%)}50%{transform:none}100%{transform:translateX(24%)}}
@keyframes swipe-name{0%{transform:translateX(var(--a))}50%{transform:none}100%{transform:translateX(var(--b))}}
@keyframes swipe-disc{0%{transform:translateX(130%)}50%{transform:none}100%{transform:translateX(96%)}}
@keyframes swipe-roll{0%{transform:rotate(var(--in))}50%{transform:none}100%{transform:rotate(var(--out))}}
@keyframes swipe-frame{to{transform:translateX(calc(4*(var(--w1) + var(--g1))))}}
@keyframes swipe-open{from{clip-path:circle(0 at var(--at))}to{clip-path:circle(var(--far) at var(--at))}}
`,
  mount(root, api) {
    const {metrics, art, html, morph, player, go, calm} = api;
    // 圓盤的外圈和八個洞（位置同機台的八顆按鍵）：滾動時看得出在轉
    const RING = '<svg viewBox="-50 -50 100 100" aria-hidden="true"><circle r="47" stroke="var(--fg)" stroke-width="6"/><circle r="47" stroke="var(--bg)" stroke-width="2.2" stroke-linecap="round" pathLength="8" stroke-dasharray="0 1" transform="rotate(22.5)"/></svg>';
    const arrow = d => `<button class="btn alt arrow" type="button"><svg viewBox="0 0 20 34" fill="none" stroke-width="5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${d}"/></svg></button>`;
    root.innerHTML = `<div class="deck">${metrics.map((m, i) => `<div class="slide"><article class="poster p${i}" id="panel-${m.slug}" role="tabpanel" aria-labelledby="tab-${m.slug}">
        ${['wide', 'tall', 'square'].map(f => `<div class="pic ${f} note-host">${art(i, f)}</div>`).join('')}
        <h2>${[...m.name].map(c => `<span>${c}</span>`).join('')}</h2>
        <div class="say"><h3>${html.q(i)}</h3><div><p>${m.def}</p><p>${m.high}</p></div><details><summary>這個指標想解決什麼</summary><div class="story">${html.story(i)}</div></details></div>
        <div class="plot"><div class="chart"></div>${html.average}</div>
        <div class="songs" role="group" aria-label="示範曲">${html.songs(i, 0)}</div>
        <div class="disc"><div class="wheel"><img alt="">${RING}</div></div>
      </article></div>`).join('')}</div>
      <div class="dock">${arrow('M16 3L3 17l13 14')}<div class="tabs" role="tablist" aria-label="五個指標">${metrics.map((m, i) => `<button class="p${i} note-host" type="button" role="tab" id="tab-${m.slug}" aria-controls="panel-${m.slug}">${art(i, 'wide')}<span>${m.name}</span></button>`).join('')}</div>${arrow('M4 3l13 14L4 31')}</div>`;
    const q = s => root.querySelector(s), deck = q('.deck'), slides = [...deck.children], posters = slides.map(s => s.firstElementChild), tabs = [...q('.tabs').children], [prev, next] = root.querySelectorAll('.arrow');
    const part = (i, s) => posters[i].querySelector(s), end = slides.length - 1;
    // 全部海報共用一支影片和一顆暫停鈕，搬到目前那張的圓盤裡；其他張只有封面圖，不會跟著播
    const box = document.createElement('div'); box.innerHTML = html.screen;
    const video = box.querySelector('video'), hold = box.querySelector('button'), clip = player(video, hold);

    const left = i => slides[i].offsetLeft - (deck.clientWidth - slides[i].offsetWidth) / 2;
    const near = () => slides.reduce((a, _, i) => Math.abs(left(i) - deck.scrollLeft) < Math.abs(left(a) - deck.scrollLeft) ? i : a, 0);
    let aim = -1, raf = 0, push = false; // aim 是正要去的那張；停下來才寫進 state
    const shown = [];

    // 面向第 i 張：只有它能操作。焦點如果在上一張裡，就交給這一張的同一個位置
    function face(i) {
      if (i === aim) return;
      const stops = j => [...posters[j].querySelectorAll('summary,button')], at = aim < 0 ? -1 : stops(aim).indexOf(document.activeElement);
      aim = i; part(i, '.disc').append(hold);
      posters.forEach((p, j) => { p.inert = j !== i; slides[j].classList.toggle('note-host', j !== i); });
      if (at >= 0) stops(i)[at].focus({preventScroll: true});
      tabs.forEach((t, j) => { t.setAttribute('aria-selected', j === i); t.tabIndex = j === i ? 0 : -1; });
      for (const [b, other, j, word] of [[prev, next, i - 1, '上'], [next, prev, i + 1, '下']]) {
        if (!metrics[j] && document.activeElement === b) other.disabled = false, other.focus();
        b.disabled = !metrics[j]; b.setAttribute('aria-label', word + '一個' + (metrics[j] ? '：' + metrics[j].name : ''));
      }
    }
    // 停下來了：這張變成目前這張
    function land(i) {
      face(i);
      if (i !== Math.max(0, api.state.i)) go({i}, {to: push ? 'push' : 'replace', fade: false});
      push = false;
    }
    function stop(snap = '') { cancelAnimationFrame(raf); raf = 0; deck.style.scrollSnapType = snap; }
    // 瀏覽器自己的平滑捲動一張要 0.6 秒，所以自己捲；途中先關掉吸附，隨時可以改去別張
    function glide(i, note = true) {
      if (!slides[i]) return;
      push = note; face(i);
      if (calm.matches) { deck.scrollLeft = left(i); return land(i); }
      stop('none');
      const from = deck.scrollLeft, to = left(i); let t0;
      raf = requestAnimationFrame(function step(now) {
        const t = Math.min(1, (now - (t0 ??= now)) / 300);
        deck.scrollLeft = from + (to - from) * (1 - (1 - t ** 1.35) ** 3); // 起步稍緩，中段才看得到各層的速度差
        if (t < 1) return raf = requestAnimationFrame(step);
        stop(); land(i);
      });
    }

    root.addEventListener('click', e => {
      const b = e.target.closest('button'), i = slides.indexOf(e.target);
      if (i >= 0 && i !== aim) return glide(i); // 鄰居是 inert，點到它等於點到外面這層
      if (!b) return;
      if (b === prev) glide(aim - 1); else if (b === next) glide(aim + 1); else if (tabs.includes(b)) glide(tabs.indexOf(b));
      else if (b.dataset.k) go({i: aim, k: +b.dataset.k}, {fade: false});
    });
    const onKey = e => {
      const tab = tabs.includes(document.activeElement), i = {ArrowLeft: aim - 1, ArrowRight: aim + 1, ...(tab && {Home: 0, End: end})}[e.key], r = deck.getBoundingClientRect();
      if (i === undefined || e.altKey || e.ctrlKey || e.metaKey || e.shiftKey || e.target.closest('select') || r.top > innerHeight * .7 || r.bottom < innerHeight * .3) return;
      e.preventDefault(); glide(i); if (tab) tabs[aim].focus({preventScroll: true});
    };
    document.addEventListener('keydown', onKey);
    const onResize = () => { if (!raf && near() !== aim) deck.scrollLeft = left(aim); }; // 整頁截圖會把視窗瞬間縮到很小，瀏覽器不一定捲得回來
    window.addEventListener('resize', onResize);
    // 滑鼠滾輪一格只有 100px，吸附會把它彈回來，所以橫向轉一格就直接換一張。只聽不攔，直的捲動不受影響。
    // 觸控板交給瀏覽器；兩種由每一串的第一下分辨，中途合併出來的數字會剛好像一格
    let last = 0, notch = false;
    deck.addEventListener('wheel', e => {
      const d = e.shiftKey ? e.deltaX || e.deltaY : e.deltaX;
      if (e.timeStamp - last > 200) notch = Math.abs(d) > 30 && e.wheelDelta % 120 === 0;
      last = e.timeStamp;
      if (d && notch) glide(aim + Math.sign(d), false);
    }, {passive: true});
    deck.addEventListener('touchstart', () => { if (raf) { stop(); deck.scrollLeft = left(aim); land(aim); } }, {passive: true});
    // 手指放開時瀏覽器就知道會停在哪張，先讓那張可以操作；真的停下來才換網址和影片
    let io;
    if ('onscrollsnapchange' in window) {
      deck.addEventListener('scrollsnapchanging', e => { const i = slides.indexOf(e.snapTargetInline); if (!raf && i >= 0) face(i); });
      deck.addEventListener('scrollsnapchange', () => { if (!raf) land(near()); }); // 剛載入時會補發一個過時的目標，所以第幾張只看實際位置
    } else {
      io = new IntersectionObserver(es => { for (const e of es) if (e.isIntersecting && !raf) land(slides.indexOf(e.target)); }, {root: deck, rootMargin: '0px -49%'});
      slides.forEach(s => io.observe(s));
    }
    const cover = new IntersectionObserver(es => root.classList.toggle('near', es.at(-1).isIntersecting), {rootMargin: '0px 0px -80%'}); // 只負責蓋住吉祥物
    cover.observe(root);

    function draw(i, k) {
      if (shown[i] === k) return;
      const s = metrics[i].songs[k], again = i in shown; shown[i] = k;
      part(i, '.songs').querySelectorAll('button').forEach((b, j) => b.setAttribute('aria-pressed', j === k));
      morph(part(i, '.chart'), s.v, {on: i});
      part(i, 'img').src = `posters/${s.clip}.jpg`;
      if (again && !calm.matches) part(i, '.wheel').animate({rotate: ['-240deg', '0deg']}, {duration: 340, easing: 'cubic-bezier(.2,.8,.2,1)'}); // 換歌像換一張唱片
    }
    metrics.forEach((_, i) => draw(i, 0));
    return {
      show(state, was) {
        const i = Math.max(0, state.i), old = was && Math.max(0, was.i);
        if (i !== old) {
          if (i !== aim) { stop(); face(i); deck.scrollLeft = left(i); } // 上一頁和深連結直接到位；自己滑過來的不動它
          part(i, 'img').after(video);
          if (was) { draw(old, 0); part(old, 'details').open = false; posters[i].querySelectorAll('.pic').forEach(art.play); }
        }
        draw(i, state.k); clip.set(metrics[i].songs[state.k]);
      },
      unmount() { stop(); clip.destroy(); cover.disconnect(); io?.disconnect(); document.removeEventListener('keydown', onKey); window.removeEventListener('resize', onResize); },
      reveal() { root.scrollIntoView({behavior: 'instant'}); }, // 左右的位置 show() 已經放好
    };
  },
});
