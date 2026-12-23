// 設計「大卡展開」（使用者自己畫的兩張稿）：五張直的粉紅卡，點了那張就長成左邊的大面板，其餘收成右邊的橫條；
// 直式畫面照手繪稿疊成五個橫條，點了往下長
{
// 橫式畫面才放得下直卡；矮的橫式畫面（手機打橫）卡片短，note 改用橫的排法
const WIDE = '(min-width:800px) and (min-aspect-ratio:4/5)', SHORT = WIDE + ' and (max-height:560px)';
// 電腦視窗不夠寬：橫條放右邊會把大面板擠得太窄，改放到面板上面
const MID = WIDE + ' and (max-width:1199.9px) and (min-height:560.1px)';
const MS = 280, SPRING = 'linear(0,.064,.207,.374,.535,.674,.786,.869,.929,.968,.993,1.007,1.013,1.015,1.014,1.012,1.01,1.007,1)';
DETAIL.add({
  id: 'cards', name: '大卡展開', bg: '#fff',
  css: `
/* 卡片和面板要對得上，尺寸都由同一組數字算：--W 內容寬、--t 標題、--h 直卡高、--b 橫條高、--card 直卡寬、--s 游標移上去時往外長多少 */
.d-cards{--W:calc(100vw - clamp(32px,8vw,96px));--t:clamp(28px,6vw,48px);--g:12px;--h:620px;--b:clamp(92px,(100svh - 264px)/5,190px);--pad:clamp(20px,5vw,44px);--s:6px;
  --n1:#fff;--n2:#fff;--rim:var(--main-ink)}
.d-cards .in{width:var(--W);padding-block:24px 56px}
.d-cards h2{margin-bottom:16px;font-size:var(--t)}
.d-cards .cards{display:grid;gap:var(--g)}
.d-cards .menu{display:contents}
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

/* 展開的內容。閱讀順序固定是標題、內文、五邊圖、播放器、選曲：窄的時候就這樣由上到下，寬的時候位置會換，HTML 的順序不變 */
.d-cards .panel{--p:clamp(20px,2.9cqi,52px);--ts:clamp(24px,3.9cqi,72px);--fs:clamp(17px,1.7cqi,30px);--R:min(100cqi - 2*var(--p),400px);position:relative;container:panel/inline-size}
.d-cards .panel[hidden],.d-cards .close{display:none}
.d-cards .body{display:grid;gap:22px;padding:20px var(--p) var(--p)}
.d-cards :is(.text,.flow){display:grid;gap:14px}
.d-cards .title{margin:0;font:var(--bold) var(--ts)/1.25 var(--head);word-break:keep-all;text-wrap:balance}
.d-cards .lead{display:none} /* 直式畫面的名稱就在上面那一條，標題不用再寫一次 */
.d-cards .name{display:inline-block}
.d-cards .end{white-space:nowrap} /* 最後一行至少三個字，標點不算 */
.d-cards .story{font-size:var(--fs);line-height:1.75}
.d-cards .story p+p{margin-top:clamp(.25em,(260 - var(--len))*.0085em,1.3em)} /* --len 是這段文字的字數：字少的段落拉開一點，左下角才不會空一大塊 */
.d-cards .plot{position:relative;width:var(--R);margin-inline:auto} /* --R 是五邊圖的寬 */
.d-cards .side{display:grid;align-content:start;gap:12px}
.d-cards .cap{font:var(--bold) clamp(18px,1.8cqi,30px)/1.25 var(--head)}
.d-cards .screen{max-width:440px}
.d-cards .screen::before{content:"";position:absolute;inset:0;border:10px solid var(--ink);border-radius:50%;background:var(--still) center/cover padding-box,var(--ink)}
.d-cards video{position:relative;background:none} /* 影片還沒來之前，看到的是底下那張靜止圖 */
.d-cards .swap video{clip-path:inset(50%)}
.d-cards .screen .btn{right:max(0px,14.6% - 56px);bottom:max(0px,14.6% - 40px)} /* 圓越大，方框的角離圓越遠 */
/* 虛線的說明放在五邊圖右上角的空位，兩行，和旁邊「擊速」那兩行上下置中 */
.d-cards .key{display:block;position:absolute;right:0;top:8.7%;translate:0 -50%;color:var(--ink);font-size:max(clamp(13px,var(--R)*.0515,14px),min(var(--R)*.042,22px));line-height:1.4;white-space:nowrap}
.d-cards .key::before{display:inline-block;width:1.3em;margin-right:.4em;border-color:var(--ink);vertical-align:.3em}
.d-cards .radar .on{fill:var(--main-ink);stroke:#fff;stroke-width:6;stroke-linejoin:round;paint-order:stroke}
/* 選曲：和右邊的指標橫條同一套，實心色塊加大字；移上去時底色往外長、數字變大，旁邊的不會動。選到的變黑，和下面的播放器同色 */
.d-cards .songs{grid-template-columns:auto minmax(0,1fr);align-content:start;gap:10px 0;container-type:inline-size}
.d-cards .songs button{position:relative;z-index:0;grid-column:1/-1;grid-template-columns:subgrid;gap:0;min-height:clamp(62px,17cqi,92px);padding:9px 14px 9px 16px;border:0;border-radius:var(--r);background:none;font-size:clamp(16px,4cqi,23px)}
.d-cards .songs button::before{content:"";position:absolute;z-index:-1;inset:-5px;background:var(--main-soft);clip-path:inset(5px round var(--r))}
.d-cards .songs button:active::before{clip-path:inset(8px round var(--r))}
.d-cards .songs i,.d-cards .songs [aria-pressed=true] i{padding:0;background:none;color:inherit;font-size:clamp(31px,9.6cqi,54px);line-height:1;text-align:left;transform-origin:0 50%}
.d-cards .songs i{grid-row:1/3;min-width:calc(clamp(72px,21.5cqi,120px) - 8px);margin-right:8px;white-space:nowrap} /* 三首的歌名對齊；數字比較寬的字體，欄位自己變寬 */
.d-cards .songs span{grid-column:2;align-self:end;line-height:1.3}
.d-cards .songs small{grid-column:2;align-self:start;color:inherit;font-size:clamp(14px,3.2cqi,18px);line-height:1.3}
.d-cards .songs [aria-pressed=true]{color:#fff}
.d-cards .songs [aria-pressed=true]::before{background:var(--ink)}
@media(hover:hover){.d-cards .songs button:hover:not(:active)::before{clip-path:inset(0 round calc(var(--r) + 3px))}.d-cards .songs button:hover i{scale:1.12}}
@media(prefers-reduced-motion:no-preference){.d-cards .songs button::before{transition:clip-path .2s cubic-bezier(.2,1.5,.4,1),background-color .15s}.d-cards .songs i{transition:scale .2s cubic-bezier(.2,1.5,.4,1)}}
.d-cards .on .face{background:var(--main-soft);clip-path:inset(var(--s) round var(--r) var(--r) 0 0)}
/* 文字沿著五邊圖的外框繞：內文前面有一塊看不見的浮動區佔位，圖疊在它上面，這樣 HTML 裡圖才能排在內文後面。
   --drop 是圖上面先放多高的字；多邊形照圖上最外面的字圍一圈 */
@container panel (min-width:540px){
  .d-cards .body{--R:clamp(264px,46cqi,360px);--drop:92px;--fs:clamp(17px,2.4cqi,19px)}
  .d-cards .text{display:block}
  .d-cards .title{margin-bottom:14px}
  .d-cards .flow{display:flow-root;position:relative}
  .d-cards .story::before{content:"";float:right;width:var(--R);height:calc(var(--drop) + var(--R)*.9);shape-margin:14px;shape-outside:polygon(41% calc(var(--drop) + var(--R)*.01),3% calc(var(--drop) + var(--R)*.31),3% calc(var(--drop) + var(--R)*.46),16% calc(var(--drop) + var(--R)*.76),16% 100%,100% 100%,100% calc(var(--drop) + var(--R)*.31),59% calc(var(--drop) + var(--R)*.01))}
  .d-cards .plot{position:absolute;right:0;top:var(--drop);pointer-events:none} /* 圖的框是方的，會疊到繞在旁邊的字；讓滑鼠穿過去，字才選得到 */
  .d-cards .side{grid-template:auto 1fr/repeat(2,minmax(0,1fr));column-gap:var(--p)}
  .d-cards .stage{grid-area:1/1/3/2}
  .d-cards .cap{grid-area:1/2}
  .d-cards .songs{grid-area:2/2}
}
/* 電腦：文字橫跨左邊和中間，圖停在中間的下面，最下面那排分數和旁邊播放器的底邊切齊（.878 是那排字在圖上的高度）；選曲在播放器上面。字級和圖都跟著面板的寬和高走，最長的「位移」才放得下。
   直式畫面和很矮的視窗不用這個排法，由上到下讀才會是同一個順序 */
@media ${WIDE} and (min-height:560.1px){@container panel (min-width:700px){
  .d-cards .body{--top:calc(var(--ts)*1.25);--R:min(36cqi,var(--h)*.58);--drop:calc(var(--h) - var(--p)*2 - var(--top) - 14px - var(--R)*.878);--fs:clamp(16px,.85cqi + var(--h)*.0145,30px);grid-template-columns:minmax(0,1fr) 31cqi;gap:0 clamp(24px,3cqi,56px);padding:var(--p)}
  .d-cards .flow{margin-bottom:calc(var(--R)*-.022)} /* 圖的框比最下面那排字多出一點空白，不算進高度，兩邊才會真的切齊 */
  .d-cards .side{grid-template:auto auto minmax(0,1fr)/minmax(0,1fr);min-height:calc(var(--h) - var(--p)*2)}
  .d-cards .cap{grid-area:1/1;line-height:var(--top)}
  .d-cards .songs{grid-area:2/1}
  .d-cards .stage{grid-area:3/1;container-type:size;display:grid;place-items:end center;padding-top:8px} /* 播放器用掉選曲剩下的高度，歌名換行時自己縮小 */
  .d-cards .screen{width:min(100cqw,100cqh);max-width:none;margin:0}
}}

@media ${WIDE}{
  /* 取整數：邊緣落在半個像素上時，note 被切掉的地方會多一條淺線 */
  .d-cards{--W:calc(round(down,min(100vw - 72px,max(1560px,(100svh - 250px)*2.25)) - 64px,10px) + 64px);--t:round(clamp(28px,var(--W)*.029,64px),4px);--g:16px;--gb:12px;--h:calc(round(down,max(100svh - 202px - var(--t)*1.25,590px) - 48px,5px) + 48px);--b:calc((var(--h) - 4*var(--gb))/5);--card:calc((var(--W) - 4*var(--g))/5);--pad:calc(var(--W)*.018)}
  .d-cards .in{padding-block:28px 84px}
  .d-cards h2{margin-bottom:20px}
  .d-cards .card,.d-cards h3{display:contents}
  .d-cards .cards:not(.open){grid-template-columns:repeat(5,minmax(0,1fr))}
  .d-cards .cards:not(.open) .bar{height:var(--h)}
  .d-cards .card:first-child{--x:calc(var(--card)*.1)} /* 擊速最左邊那顆剛好貼齊卡片邊緣，往右移才像其他張一樣被切掉 */
  .d-cards .cards:not(.open) .pic{left:calc(var(--s) + var(--x,0px));right:auto;top:var(--s);width:var(--card)}
  .d-cards .cards:not(.open) .tag{top:auto;bottom:calc(var(--s) + var(--pad));translate:none;font-size:max(30px,var(--W)*.032);transform-origin:0 100%}
  /* 展開後：左邊大面板，右邊五個橫條。面板比畫面高時橫條跟著停在畫面上 */
  .d-cards .open{grid-template-columns:minmax(0,1fr) 23%}
  .d-cards .open .bar{--y:calc(var(--n)*(var(--b) + var(--gb)));grid-area:1/2;align-self:start;margin-block:var(--y) calc((4 - var(--n))*(var(--b) + var(--gb)));position:sticky;top:calc(90px + var(--y))}
  .d-cards .open .bar .tag{font-size:max(20px,var(--W)*.024)}
  .d-cards .on .face{clip-path:inset(var(--s) round var(--r))}
  .d-cards .panel{grid-area:1/1;min-height:var(--h);border-radius:var(--r);background:var(--main);overflow:clip}
  .d-cards .close{display:inline-flex;position:absolute;z-index:1;right:var(--p);top:calc(var(--p) + var(--ts)*.625 - 22px);width:44px;padding:0} /* 和標題同一行 */
  .d-cards .lead{display:inline-block}
  .d-cards .body{min-height:var(--h)}
}
/* 視窗不夠寬：五個橫條在面板上面排成一列，往下捲時停在頁首下面。橫條的長寬比不變，排不下就左右滑 */
@media ${MID}{
  .d-cards .open{--bw:max(176px,round(down,(var(--W) - 4*var(--gb))/5,1px));--b:calc(var(--bw)/2.6);--h:max(100svh - 106px - var(--b),560px);display:block}
  .d-cards .open .menu{display:flex;gap:var(--gb);position:sticky;z-index:2;top:70px;padding-block:10px 12px;background:#fff}
  .d-cards .open .bar{flex:none;width:var(--bw);margin:0;position:relative;top:auto}
  .d-cards .panel button{scroll-margin-top:calc(var(--b) + 40px)} /* 用鍵盤移動時，焦點不會躲在選單底下 */
}
/* 五個最小的橫條加起來比內容寬：出現左右捲軸 */
@media ${MID} and (max-width:1005.9px){
  .d-cards .open .menu{padding-bottom:8px;border-bottom:8px solid #fff;overflow:auto hidden;overscroll-behavior-x:contain;scroll-padding-inline:48px;scrollbar-width:thin;scrollbar-color:var(--main-ink) var(--main-soft)}
  .d-cards .open .bar{contain:layout;outline-offset:-3px}
}
@media ${SHORT}{
  .d-cards{--W:calc(100vw - 56px);--g:10px;--gb:8px;--h:256px;--pad:14px}
  .d-cards .in{padding-block:14px 48px}
  .d-cards h2{margin-bottom:10px}
  .d-cards .open .bar{top:calc(78px + var(--y))}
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
    .d-cards :is(.tag,.name){view-transition-name:var(--txt);view-transition-class:cards-in}
    .d-cards .on .bar :is(.pic,.tag){view-transition-name:none}
  }
}
/* 橫條在上面時，換指標不用讓卡片飛來飛去：選單不動，面板留在原地換內容。打開和收起照舊 */
@media ${MID}{
  .d-cards .open .menu{view-transition-name:cards-menu;view-transition-group:contain}
  .d-cards .same :is(.bar,.pic,.tag,.name){view-transition-name:none}
  .d-cards .same .panel{view-transition-name:cards-panel}
}
::view-transition-group(cards-menu){z-index:3}
::view-transition-old(cards-menu){display:none}
::view-transition-new(cards-menu){animation:none}
@supports(view-transition-group:contain){::view-transition-group-children(cards-menu){overflow-x:clip}} /* 滑到外面的橫條不露出來 */
::view-transition-group(.cards-box),::view-transition-group(.cards-in),::view-transition-group(cards-next){animation-duration:${MS}ms;animation-timing-function:${SPRING}}
::view-transition-group(.cards-box){z-index:1;border-radius:var(--r);background:var(--main);box-shadow:0 0 0 8px var(--next)}
::view-transition-group(.cards-low),::view-transition-group(.cards-lit){z-index:0}
::view-transition-group(.cards-top){z-index:2}
::view-transition-image-pair(.cards-box){overflow:clip;border-radius:var(--r)}
@supports(view-transition-group:contain){::view-transition-group-children(.cards-box){overflow:clip;border-radius:var(--r)}}
::view-transition-old(.cards-box),::view-transition-new(.cards-box){width:auto;height:auto;mix-blend-mode:normal}
::view-transition-old(.cards-box),::view-transition-old(.cards-lit){animation-duration:.1s}
/* 舊的內容先淡掉，框長到一半新的內容才淡進來；名稱滑到標題的路上就不會壓到字 */
::view-transition-new(.cards-box){animation:cards-out .18s .1s reverse both}
::view-transition-old(.cards-fold),::view-transition-new(.cards-fold),::view-transition-new(.cards-lit),::view-transition-new(.cards-in){animation:none;mix-blend-mode:normal}
::view-transition-old(.cards-in){display:none}
/* 打開的那張卡，note 圖在面板裡沒有位置：跟著框淡出，收起時再淡入 */
::view-transition-old(.cards-in):only-child{display:block;animation:cards-out .14s both}
::view-transition-new(.cards-in):only-child{animation:cards-out .2s reverse both}
@keyframes cards-out{to{opacity:0}}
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
    root.innerHTML = `<div class="in"><h2>五個指標</h2><div class="cards"><div class="menu">${metrics.map((m, i) => `<div class="card" style="--n:${i};--box:cards-box-${i};--art:cards-art-${i};--txt:cards-txt-${i};--lit:cards-lit-${i}">
        <h3><button class="bar note-host" type="button" id="cards-${m.slug}" aria-controls="cards-panel"><span class="face"><span class="pic"></span><span class="tag">${m.name}</span></span></button></h3></div>`).join('')}</div>
      <div class="panel" id="cards-panel" role="region" hidden>
        <div class="body">
          <div class="text"><h4 class="title"></h4><div class="flow"><div class="story"></div><div class="plot"><p class="key">虛線是同等級<br>譜面的平均，5 分</p><div class="chart"></div></div></div></div>
          <div class="side"><div class="stage">${html.screen}</div><p class="cap" id="cards-songs">示範曲</p><div class="songs" role="group" aria-labelledby="cards-songs"></div></div>
        </div>
        <button class="btn alt sm close" type="button" aria-label="回到五個指標"><svg viewBox="0 0 16 16" width="16" height="16" aria-hidden="true"><path d="M2 2l12 12M14 2L2 14" stroke="currentColor" stroke-width="3" stroke-linecap="round"/></svg></button>
      </div></div></div>`;
    const q = s => root.querySelector(s), grid = q('.cards'), cards = [...root.querySelectorAll('.card')], bars = [...root.querySelectorAll('.bar')], panel = q('.panel'), list = q('.songs'), menu = q('.menu');
    const clip = player(q('video'), q('.screen button')), wide = matchMedia(WIDE), short = matchMedia(SHORT), mid = matchMedia(MID);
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
    const seen = j => bars[j].querySelector('.art');
    const top = e => e.getBoundingClientRect().top, place = (e, y) => scrollBy({top: top(e) - y, behavior: 'instant'});

    // 面板平常跟在它那張卡後面；橫條排成一列時跟在整列後面
    function seat(i) {
      const host = mid.matches ? grid : cards[i]; if (panel.parentNode !== host) host.append(panel);
      for (const v of ['box', 'txt']) panel.style.setProperty('--' + v, `cards-${v}-${i}`);
    }
    // 排不下時，把選到的那個橫條捲到中間，兩邊都看得到還有別的
    const slide = (i, behavior) => menu.scrollTo({left: bars[i].offsetLeft - (menu.clientWidth - bars[i].offsetWidth) / 2, behavior: calm.matches ? 'instant' : behavior});

    menu.addEventListener('focusin', e => { const i = bars.indexOf(e.target); if (i >= 0 && e.target.matches(':focus-visible')) slide(i, 'smooth'); });
    grid.addEventListener('click', e => { const i = bars.indexOf(e.target.closest('.bar')); if (i >= 0) go({i: i === api.state.i ? -1 : i}); });
    q('.close').addEventListener('click', () => go({i: -1}));
    list.addEventListener('click', e => { const b = e.target.closest('button'); if (b) go({k: +b.dataset.k}, {fade: false}); });
    const back = e => { if (e.key === 'Escape' && api.state.i >= 0 && (e.target === document.body || root.contains(e.target))) go({i: -1}); };
    document.addEventListener('keydown', back);
    const fit = () => { const i = api.state.i; bars.forEach((b, j) => paint(b, j, form(i >= 0))); if (i >= 0) { seat(i); slide(i, 'instant'); } };
    const sizes = [wide, short, mid]; sizes.forEach(m => m.addEventListener('change', fit));
    const fill = () => window.TALK?.fill(q('.flow')); addEventListener('resize', fill); // 只有先放的幹話才需要

    return {
      before(next, was) { grid.classList.toggle('same', mid.matches && was.i >= 0 && next.i >= 0); }, // 過場開始前決定哪些東西要動
      show({i, k}, was) {
        const open = i >= 0, last = was?.i ?? -1, fly = was && i !== was.i && !calm.matches;
        clearTimeout(wait); grid.classList.toggle('swap', !!fly);
        if (i !== was?.i) {
          const from = cards.map((_, j) => seen(j));
          const inside = panel.contains(document.activeElement), y = last >= 0 && top(cards[last]);
          grid.classList.toggle('open', open); panel.hidden = !open;
          cards.forEach((c, j) => { c.classList.toggle('on', j === i); c.classList.toggle('was', j === last); bars[j].setAttribute('aria-expanded', j === i); paint(bars[j], j, form(open)); });
          if (open) {
            const m = metrics[i];
            seat(i); panel.setAttribute('aria-labelledby', bars[i].id);
            q('.title').innerHTML = `<span class="lead ph"><span class="name">${m.name}</span>${m.colon}</span>${ph(m.title)}`;
            q('.story').style.setProperty('--len', m.story.join('').length);
            q('.story').innerHTML = m.story.map(t => { const n = t.search(/(\p{Script=Han}\P{Script=Han}*){3}$/u); return `<p>${esc(t.slice(0, n))}<span class="end">${esc(t.slice(n))}</span></p>`; }).join('');
            list.innerHTML = html.songs(i, k);
            fill();
          }
          if (fly) from.forEach((a, j) => { const b = seen(j); if (a.dataset.form !== b.dataset.form) glide(a, b); });
          // 直式：展開的那張移到頁首下面，收起時留在原位。寬畫面：只有已經往下捲過頭才拉回來，不然會停在半張面板上
          // 橫條在上面的排法：打開就把整區推到頁首下面，選單和面板剛好一個畫面看完
          if (open) slide(i, last < 0 ? 'instant' : 'smooth');
          if (was && !wide.matches) open ? place(cards[i], 82) : place(cards[last], y);
          else if (was && open && mid.matches) { if (last < 0 || top(grid) < 70) place(grid, 70); }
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
        if (mid.matches) place(grid, 70);
        else if (wide.matches) root.parentNode.scrollIntoView({behavior: 'instant'});
        else if (cards[i].classList.contains('on')) place(cards[i], 82);
      },
      unmount() { clearTimeout(wait); clip.destroy(); document.removeEventListener('keydown', back); sizes.forEach(m => m.removeEventListener('change', fit)); removeEventListener('resize', fill); },
    };
  },
});
}
