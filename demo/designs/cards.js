// 設計「大卡展開」（使用者自己畫的兩張稿）：五張直的粉紅卡，點了那張就長成左邊的大面板，其餘收成右邊的橫條；
// 直式畫面照手繪稿疊成五個橫條，點了往下長
{
// 橫式畫面才放得下直卡；矮的橫式畫面（手機打橫）卡片短，note 改用橫的排法
const WIDE = '(min-width:800px) and (min-aspect-ratio:4/5)', SHORT = WIDE + ' and (max-height:560px)';
const MS = 280, SPRING = 'linear(0,.064,.207,.374,.535,.674,.786,.869,.929,.968,.993,1.007,1.013,1.015,1.014,1.012,1.01,1.007,1)';
DETAIL.add({
  id: 'cards', name: '大卡展開', bg: '#fff',
  css: `
/* 卡片和面板要對得上，尺寸都由同一組數字算：--W 內容寬、--t 標題、--h 直卡高、--b 橫條高、--card 直卡寬、--s 游標移上去時往外長多少 */
.d-cards{--W:calc(100vw - clamp(32px,8vw,96px));--t:clamp(28px,6vw,48px);--g:12px;--b:clamp(92px,(100svh - 264px)/5,190px);--pad:clamp(20px,5vw,44px);--s:6px;
  --n1:#fff;--n2:#fff;--rim:var(--main-ink)}
.d-cards .in{width:var(--W);padding-block:24px 56px}
.d-cards h2{margin-bottom:16px;font-size:var(--t)}
.d-cards .cards{display:grid;gap:var(--g)}
.d-cards .card{border-radius:var(--r);background:var(--main)}
.d-cards .bar{display:block;position:relative;width:100%;height:var(--b);padding:0;border:0;border-radius:var(--r);background:none;color:var(--ink);font:inherit;text-align:left;cursor:pointer}
/* 底色比按鈕大一圈，平常用 clip-path 收著，移上去才放出來：卡片長大，旁邊的卡不會動 */
.d-cards .face{position:absolute;inset:calc(var(--s)*-1);background:var(--main);clip-path:inset(var(--s) round var(--r));@media(prefers-reduced-motion:no-preference){transition:clip-path .2s cubic-bezier(.2,1.5,.4,1)}}
.d-cards .pic{position:absolute;right:var(--s);top:calc(var(--s) - var(--b)*.16);width:calc(var(--b)*1.65)}
.d-cards .pic svg{width:100%;height:auto}
.d-cards .tag{position:absolute;left:calc(var(--s) + var(--pad));top:50%;translate:0 -50%;font:var(--bold) clamp(34px,8vw,64px)/1 var(--head);white-space:nowrap;transform-origin:0 50%;@media(prefers-reduced-motion:no-preference){transition:transform .2s cubic-bezier(.2,1.5,.4,1)}}
@media(hover:hover){
  .d-cards .bar:hover .face{clip-path:inset(0 round calc(var(--r) + var(--s)/2))}
  .d-cards .bar:hover .tag{transform:scale(1.12)}
}
.d-cards .bar:active .face{clip-path:inset(calc(var(--s) + 4px) round var(--r))}

/* 展開的內容 */
.d-cards .panel{position:relative;container-type:inline-size}
.d-cards .panel[hidden],.d-cards .who,.d-cards .close{display:none}
.d-cards .body{display:grid;gap:20px;padding:22px var(--pad) 14px}
.d-cards .text p{text-wrap:balance;word-break:keep-all;overflow-wrap:anywhere}
.d-cards .q{font:var(--bold) clamp(24px,2.65cqi,46px)/1.25 var(--head)}
.d-cards .def{margin-top:8px;font-size:clamp(17px,1.62cqi,23px);line-height:1.6}
.d-cards .high{font-size:clamp(16px,1.5cqi,21px);line-height:1.6}
.d-cards .story p{text-wrap:pretty}
.d-cards .screen,.d-cards .plot{align-self:center;width:100%;max-width:var(--eye,440px);margin-inline:auto}
.d-cards .screen::before{content:"";position:absolute;inset:0;border:10px solid var(--ink);border-radius:50%;background:var(--still) center/cover padding-box,var(--ink)}
.d-cards video{position:relative;background:none} /* 影片還沒來之前，看到的是底下那張靜止圖 */
.d-cards .swap video{clip-path:inset(50%)}
.d-cards .screen .btn{right:max(0px,14.6% - 56px);bottom:max(0px,14.6% - 40px)} /* 圓越大，方框的角離圓越遠 */
.d-cards .key,.d-cards summary{color:var(--ink)}
.d-cards .key{font-size:clamp(14px,1.05cqi,18px)}
.d-cards .key::before{border-color:var(--ink)}
.d-cards .radar .on{fill:var(--main-ink);stroke:#fff;stroke-width:6;stroke-linejoin:round;paint-order:stroke}
.d-cards .songs{align-content:start;container-type:inline-size}
.d-cards .songs button{font-size:clamp(16px,3.4cqi,20px)}
/* 窄的時候難度移到歌名下面，歌名才不會被擠成三行 */
@container(max-width:440px){.d-cards .songs button{grid-template-columns:minmax(54px,auto) minmax(0,1fr);row-gap:0}.d-cards .songs i{grid-row:1/3}.d-cards .songs small{grid-column:2}}
.d-cards .songs button:not(:hover,[aria-pressed=true]){border-color:var(--white)}
.d-cards .on .face{background:var(--main-soft);clip-path:inset(var(--s) round var(--r) var(--r) 0 0)}
@container(min-width:480px){
  .d-cards .body{grid-template:"text songs" auto "plot clip" auto "more more" auto/minmax(0,1fr) minmax(0,1fr);gap:22px 28px;padding-top:28px}
  .d-cards .text{grid-area:text}.d-cards .songs{grid-area:songs}.d-cards .plot{grid-area:plot}.d-cards .screen{grid-area:clip}.d-cards details{grid-area:more}
}

@media ${WIDE}{
  /* 取整數：邊緣落在半個像素上時，note 被切掉的地方會多一條淺線 */
  .d-cards{--W:calc(round(down,min(100vw - 72px,max(1560px,(100svh - 250px)*2.25)) - 64px,10px) + 64px);--t:round(clamp(28px,var(--W)*.029,64px),4px);--g:16px;--gb:12px;--h:calc(round(down,max(100svh - 202px - var(--t)*1.25,590px) - 48px,5px) + 48px);--b:calc((var(--h) - 4*var(--gb))/5);--card:calc((var(--W) - 4*var(--g))/5);--pad:calc(var(--W)*.018)}
  .d-cards .in{padding-block:28px 84px}
  .d-cards h2{margin-bottom:20px}
  .d-cards .card,.d-cards h3{display:contents}
  /* 直卡，以及面板左邊那一塊（和直卡一模一樣大，展開時圖和名稱才會像沒動過） */
  .d-cards .cards:not(.open){grid-template-columns:repeat(5,minmax(0,1fr))}
  .d-cards .cards:not(.open) .bar{height:var(--h)}
  .d-cards .who{--s:0px;display:block;position:absolute;left:0;top:0;width:var(--card);height:var(--h)}
  .d-cards .card:first-child{--x:calc(var(--card)*.1)} /* 擊速最左邊那顆剛好貼齊卡片邊緣，往右移才像其他張一樣被切掉 */
  .d-cards :is(.cards:not(.open),.who) .pic{left:calc(var(--s) + var(--x,0px));right:auto;top:var(--s);width:var(--card)}
  .d-cards :is(.cards:not(.open),.who) .tag{top:auto;bottom:calc(var(--s) + var(--pad));translate:none;font-size:max(30px,var(--W)*.032);transform-origin:0 100%}
  /* 展開後：左邊大面板，右邊五個橫條。面板比畫面高時橫條跟著停在畫面上 */
  .d-cards .open{grid-template-columns:minmax(0,1fr) 23%}
  .d-cards .open .bar{--y:calc(var(--n)*(var(--b) + var(--gb)));grid-area:1/2;align-self:start;margin-block:var(--y) calc((4 - var(--n))*(var(--b) + var(--gb)));position:sticky;top:calc(90px + var(--y))}
  .d-cards .open .bar .tag{font-size:max(20px,var(--W)*.024)}
  .d-cards .on .face{clip-path:inset(var(--s) round var(--r))}
  .d-cards .panel{grid-area:1/1;min-height:var(--h);border-radius:var(--r);background:var(--main);overflow:clip}
  .d-cards .close{display:inline-flex;position:absolute;z-index:1;right:14px;top:14px;width:44px;padding:0}
  /* note 飛出直卡範圍時從內容後面經過，不蓋到字 */
  .d-cards .body{position:relative;min-height:var(--h);padding:20px 28px 14px;align-content:start;pointer-events:none} /* 游標要碰得到底下那張 note 圖 */
  .d-cards .body>*{pointer-events:auto}
  @container(min-width:480px){
    .d-cards .body{grid-template:"text text" auto "songs songs" auto "plot clip" auto "more more" auto/minmax(0,1fr) minmax(0,1fr);gap:16px 28px}
    .d-cards :is(.text,.songs){margin-left:calc(var(--card)*1.2 - 28px)}
    .d-cards .text{padding-right:48px}
    .d-cards .who{height:min(var(--h),var(--card)*1.75 + 50px)}
  }
  @container(min-width:780px){
    .d-cards .body{--eye:calc(var(--h) - 330px);grid-template:"plot clip" 1fr "text songs" auto "more more" auto/minmax(0,1fr) minmax(0,1fr);gap:14px clamp(26px,2.7cqi,48px);padding:clamp(18px,2.2cqi,40px) clamp(26px,2.7cqi,48px) clamp(12px,1.6cqi,28px) calc(var(--card)*1.2)}
    .d-cards :is(.text,.songs){margin-left:0}
    .d-cards .text{padding-right:0}
    .d-cards .who{height:var(--h)}
  }
}
@media ${SHORT}{
  .d-cards{--W:calc(100vw - 56px);--g:10px;--gb:8px;--h:256px;--pad:14px}
  .d-cards .in{padding-block:14px 48px}
  .d-cards h2{margin-bottom:10px}
  .d-cards .open .bar{top:calc(78px + var(--y))}
  .d-cards :is(.text,.songs){margin-left:calc(var(--card)*1.36 - 28px)}
}

/* 過場。框是一塊真的在改變寬高的粉紅，圓角一路都對；內容用原尺寸貼在框的左上角、由框切掉，所以不會被拉扁。
   框外那圈底色讓交錯的卡片之間永遠隔著一條縫 */
.d-cards .card{view-transition-name:var(--box);view-transition-class:cards-box cards-fold}
:root:active-view-transition:not(.ripple) .d-cards .card{border-radius:0} /* 這時圓角由外框負責；自己也圓的話，收起時角上會露出舊的淺粉 */
@media ${WIDE}{
  .d-cards .card{view-transition-name:none}
  .d-cards .bar,.d-cards .panel{view-transition-name:var(--box);view-transition-class:cards-box;view-transition-group:contain}
  .d-cards .was .bar{view-transition-class:cards-box cards-low}
  .d-cards .panel,.d-cards .cards:not(.open) .was .bar{view-transition-class:cards-box cards-top}
  .d-cards .on .bar{view-transition-name:var(--lit);view-transition-class:cards-lit}
  @supports(view-transition-group:contain){
    .d-cards .pic{view-transition-name:var(--art);view-transition-class:cards-in}
    .d-cards .tag{view-transition-name:var(--txt);view-transition-class:cards-in}
    .d-cards .on .bar :is(.pic,.tag){view-transition-name:none}
  }
}
::view-transition-group(.cards-box),::view-transition-group(.cards-in),::view-transition-group(cards-next){animation-duration:${MS}ms;animation-timing-function:${SPRING}}
::view-transition-group(.cards-box){z-index:1;border-radius:var(--r);background:var(--main);box-shadow:0 0 0 8px var(--next)}
::view-transition-group(.cards-low),::view-transition-group(.cards-lit){z-index:0}
::view-transition-group(.cards-top){z-index:2}
::view-transition-image-pair(.cards-box){overflow:clip;border-radius:var(--r)}
@supports(view-transition-group:contain){::view-transition-group-children(.cards-box){overflow:clip;border-radius:var(--r)}}
::view-transition-old(.cards-box),::view-transition-new(.cards-box){width:auto;height:auto;mix-blend-mode:normal}
::view-transition-old(.cards-box),::view-transition-old(.cards-lit){animation-duration:.1s}
::view-transition-old(.cards-fold),::view-transition-new(.cards-box),::view-transition-new(.cards-lit),::view-transition-new(.cards-in){animation:none;mix-blend-mode:normal}
::view-transition-old(.cards-in){display:none}
/* 面板變高變矮時，下一個區塊跟著一起滑，不會被卡片壓過去。寬畫面高度不變，不必多擷取這一大塊 */
#about{view-transition-name:cards-next}
@media ${WIDE} and (min-height:560.1px){#about{view-transition-name:none}}
/* 頁首和 demo 切換列要壓在移動的卡片上面 */
header{view-transition-name:shell-bar}.demo{view-transition-name:shell-demo}
::view-transition-group(shell-bar),::view-transition-group(shell-demo){z-index:9}
`,
  mount(root, api) {
    const {metrics, art, html, esc, morph, player, go, calm} = api;
    // 在逗號後面換行；一句還是放不下，就從最靠近中間的詞界斷開，不把一個詞切成兩行
    const seg = new Intl.Segmenter('zh-Hant', {granularity: 'word'});
    const ph = s => s.match(/[^，]+，?/g).map(t => {
      const far = w => Math.abs(w.index - t.length / 2), cut = [...seg.segment(t)].filter(w => w.isWordLike && w.index).sort((a, b) => far(a) - far(b))[0]?.index ?? t.length;
      return `<span class="ph">${esc(t.slice(0, cut))}<wbr>${esc(t.slice(cut))}</span>`;
    }).join('');
    root.innerHTML = `<div class="in"><h2>五個指標</h2><div class="cards">${metrics.map((m, i) => `<div class="card" style="--n:${i};--box:cards-box-${i};--art:cards-art-${i};--txt:cards-txt-${i};--lit:cards-lit-${i}">
        <h3><button class="bar note-host" type="button" id="cards-${m.slug}" aria-controls="cards-panel"><span class="face"><span class="pic"></span><span class="tag">${m.name}</span></span></button></h3></div>`).join('')}
      <div class="panel" id="cards-panel" role="region" hidden>
        <div class="who note-host" aria-hidden="true"><span class="pic"></span><span class="tag"></span></div>
        <div class="body">
          <div class="text"><p class="q"></p><p class="def"></p><p class="high"></p></div>
          ${html.screen}
          <div class="songs" role="group" aria-label="示範曲"></div>
          <div class="plot"><div class="chart"></div>${html.average}</div>
          <details><summary>這個指標想解決什麼</summary><div class="story"></div></details>
        </div>
        <button class="btn alt sm close" type="button" aria-label="回到五個指標"><svg viewBox="0 0 16 16" width="16" height="16" aria-hidden="true"><path d="M2 2l12 12M14 2L2 14" stroke="currentColor" stroke-width="3" stroke-linecap="round"/></svg></button>
      </div></div></div>`;
    const q = s => root.querySelector(s), grid = q('.cards'), cards = [...root.querySelectorAll('.card')], bars = [...root.querySelectorAll('.bar')], panel = q('.panel'), who = q('.who'), list = q('.songs');
    const clip = player(q('video'), q('.screen button')), wide = matchMedia(WIDE), short = matchMedia(SHORT);
    let wait;

    root.stills = metrics.map(m => Object.assign(new Image(), {fetchPriority: 'low', src: `posters/${m.songs[0].clip}.jpg`})); // 靜止圖先抓好，第一次展開時圓盤才不會是黑的

    const form = open => wide.matches && !short.matches && !open ? 'tall' : 'wide';
    const beat = svg => svg?.getAnimations({subtree: true}).filter(a => a.id !== 'glide') || [];
    function paint(host, i, form) {
      const pic = host.querySelector('.pic'), old = pic.firstChild;
      if (old?.dataset.i == i && old.dataset.form === form) return;
      beat(old).forEach(a => a.cancel());
      // 遮罩原本的範圍放大後有五千像素見方，過場時每張圖是獨立圖層，光畫它就讓動畫晚起步；縮到面板看得到的大小就夠
      pic.innerHTML = art(i, form).replaceAll('x="-500" y="-500" width="2000" height="2000"', 'x="-60" y="-60" width="500" height="340"');
    }
    // 直卡和橫條的 note 排法不同：讓每一顆從舊位置滑到新位置，圓的一路是圓的
    const css = t => t.replace(/e\((\S+) (\S+)\)/, 'e($1px,$2px)').replace(/(rotate\([^)]+)/, '$1deg');
    function glide(a, b) {
      const k = a.dataset.form === 'tall' ? 19 / 15 : 15 / 19; // art.js 裡 tap 的半徑：直的 19、橫的 15
      const t = {id: 'glide', duration: MS, easing: SPRING}, all = (svg, s) => [...svg.querySelectorAll(s)], at = e => e.getAttribute('transform');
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
    // 第 j 個指標現在看得到的那張圖
    const seen = j => (wide.matches && cards[j].classList.contains('on') ? who : bars[j]).querySelector('.art');
    const top = e => e.getBoundingClientRect().top, place = (e, y) => scrollBy({top: top(e) - y, behavior: 'instant'});

    grid.addEventListener('click', e => { const i = bars.indexOf(e.target.closest('.bar')); if (i >= 0) go({i: i === api.state.i ? -1 : i}); });
    q('.close').addEventListener('click', () => go({i: -1}));
    list.addEventListener('click', e => { const b = e.target.closest('button'); if (b) go({k: +b.dataset.k}, {fade: false}); });
    const back = e => { if (e.key === 'Escape' && api.state.i >= 0 && (e.target === document.body || root.contains(e.target))) go({i: -1}); };
    document.addEventListener('keydown', back);
    const fit = () => { const i = api.state.i; bars.forEach((b, j) => paint(b, j, form(i >= 0))); if (i >= 0) paint(who, i, form()); };
    wide.addEventListener('change', fit); short.addEventListener('change', fit);

    return {
      show({i, k}, was) {
        const open = i >= 0, last = was?.i ?? -1, fly = was && i !== was.i && !calm.matches;
        clearTimeout(wait); grid.classList.toggle('swap', !!fly);
        if (i !== was?.i) {
          const from = cards.map((_, j) => seen(j)), run = beat(from[i])[0], at = run ? run.currentTime % run.effect.getTiming().duration : 0;
          const inside = panel.contains(document.activeElement), y = last >= 0 && top(cards[last]);
          grid.classList.toggle('open', open); panel.hidden = !open;
          cards.forEach((c, j) => { c.classList.toggle('on', j === i); c.classList.toggle('was', j === last); bars[j].setAttribute('aria-expanded', j === i); paint(bars[j], j, form(open)); });
          if (open) {
            const m = metrics[i];
            cards[i].append(panel); panel.setAttribute('aria-labelledby', bars[i].id);
            who.querySelector('.tag').textContent = m.name; paint(who, i, form());
            // 接著卡片上播到一半的動作繼續播，不重來
            art.play(who); beat(who.querySelector('.art')).forEach(a => a.currentTime = at);
            q('.q').innerHTML = ph(m.q); q('.def').innerHTML = ph(m.def); q('.high').innerHTML = ph(m.high); q('.story').innerHTML = html.story(i); q('details').open = false;
            list.innerHTML = html.songs(i, k);
          }
          if (fly) from.forEach((a, j) => { const b = seen(j); if (a.dataset.form !== b.dataset.form) glide(a, b); });
          // 直式：展開的那張移到頁首下面，收起時留在原位。寬畫面：只有已經往下捲過頭才拉回來，不然會停在半張面板上
          if (was && !wide.matches) open ? place(cards[i], 82) : place(cards[last], y);
          else if (was && top(grid) < 82) place(grid, 82);
          if (inside) bars[open ? i : last].focus({preventScroll: true});
        } else [...list.children].forEach((b, j) => b.setAttribute('aria-pressed', j === k));
        if (open) {
          const s = metrics[i].songs[k], play = () => { grid.classList.remove('swap'); clip.set(s); };
          morph(q('.chart'), s.v, {on: i}); q('.screen').style.setProperty('--still', `url(posters/${s.clip}.jpg)`);
          // 過場播完才換影片，之前先看同一首的靜止圖。影片在過場中載入的話，Chrome 會讓整頁停住等它，最久超過一秒
          if (fly) wait = setTimeout(play, MS + 80); else play();
        }
      },
      reveal(i) {
        if (wide.matches) root.parentNode.scrollIntoView({behavior: 'instant'});
        else if (cards[i].classList.contains('on')) place(cards[i], 82);
      },
      unmount() { clearTimeout(wait); clip.destroy(); document.removeEventListener('keydown', back); wide.removeEventListener('change', fit); short.removeEventListener('change', fit); },
    };
  },
});
}
