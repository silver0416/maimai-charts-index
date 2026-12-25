// 設計「大卡展開」（使用者自己畫的三張稿）：五張直的粉紅卡，點了那張就長成左邊的大面板，其餘收成右邊的橫條；
// 直式畫面照手繪稿疊成五個橫條，點了往下長
{
// 橫式畫面才放得下直卡；矮的橫式畫面（手機打橫）卡片短，note 改用橫的排法
const WIDE = '(min-width:800px) and (min-aspect-ratio:4/5)', SHORT = WIDE + ' and (max-height:560px)';
// 電腦視窗不夠寬：橫條放右邊會把大面板擠得太窄，改放到面板上面
const MID = WIDE + ' and (max-width:1199.9px) and (min-height:560.1px)';
const MS = 280, LINEAR = 'linear(0,.064,.207,.374,.535,.674,.786,.869,.929,.968,.993,1.007,1.013,1.015,1.014,1.012,1.01,1.007,1)';
const SPRING = CSS.supports('transition-timing-function', LINEAR) ? LINEAR : 'cubic-bezier(.3,1.2,.4,1)'; // 看不懂 linear() 的瀏覽器（Safari 17.1 以前）用相近的曲線
DETAIL.add({
  id: 'cards', name: '大卡展開', bg: '#fff',
  css: `
/* 卡片和面板要對得上，尺寸都由同一組數字算：--W 內容寬、--t 標題、--h 直卡高、--b 橫條高、--card 直卡寬、--s 游標移上去時往外長多少 */
.d-cards{--W:calc(100vw - clamp(32px,8vw,96px));--t:clamp(28px,6vw,48px);--g:12px;--h:620px;--b:clamp(92px,(100svh - 194px - var(--roof))/5,190px);--pad:clamp(20px,3.6vw,44px);--s:6px;
  --n1:#fff;--n2:#fff;--rim:var(--main-ink)}
.d-cards .in{width:var(--W);padding-block:24px 56px}
.d-cards h2{margin-bottom:16px;font-size:var(--t)}
.d-cards .cards{display:grid;gap:var(--g)}
.d-cards .menu{display:contents}
.d-cards .card{border-radius:var(--r);background:var(--main)}
.d-cards .bar{display:block;position:relative;width:100%;height:var(--b);padding:0;border:0;border-radius:var(--r);background:none;color:var(--ink);font:inherit;text-align:left;cursor:pointer}
/* 底色比按鈕大一圈，平常用 clip-path 收著，移上去才放出來：卡片長大，旁邊的卡不會動。
   靠著整排左右邊緣的那一側不長（--fl、--fr）：頁首的選單和整排一樣寬，長出去就會從選單旁邊露出來 */
.d-cards .card{--fl:var(--s);--fr:var(--s)}
.d-cards .face{position:absolute;inset:calc(var(--s)*-1);background:var(--main);clip-path:inset(var(--s) round var(--r));@media(prefers-reduced-motion:no-preference){transition:clip-path .2s cubic-bezier(.2,1.5,.4,1)}}
.d-cards .pic{position:absolute;right:var(--s);top:calc(var(--s) - var(--b)*.16);width:calc(var(--b)*1.65)}
.d-cards .pic svg{width:100%;height:auto}
.d-cards .tag{position:absolute;left:calc(var(--s) + var(--pad));top:50%;translate:0 -50%;font:var(--bold) clamp(34px,8vw,64px)/1 var(--head);white-space:nowrap;transform-origin:0 50%;@media(prefers-reduced-motion:no-preference){transition:transform .2s cubic-bezier(.2,1.5,.4,1)}}
@media(hover:hover){
  .d-cards .bar:hover .face{clip-path:inset(0 var(--fr) 0 var(--fl) round calc(var(--r) + var(--s)/2))}
  .d-cards .bar:hover .tag{transform:scale(1.12)}
}
.d-cards .bar:active .face{clip-path:inset(calc(var(--s) + 4px) round var(--r))}

/* 展開的內容。閱讀順序固定是名稱、一句話、內文、五邊圖、播放器、選曲：窄的時候就這樣由上到下，寬的時候位置會換，HTML 的順序不變 */
.d-cards .panel{--p:var(--pad);--focus:var(--ink);--ts:clamp(24px,3.9cqi,72px);--fs:clamp(17px,1.7cqi,30px);position:relative;container:panel/inline-size}
.d-cards .panel :focus-visible{box-shadow:0 0 0 3px #fff} /* 焦點框和底色之間墊一圈白，藍底、粉底、黑按鈕上都看得到 */
.d-cards .panel[hidden],.d-cards :is(.close,.title){display:none} /* 直式畫面的名稱就在上面那一條，不用再寫一次 */
.d-cards .body{display:grid;gap:22px;padding:20px var(--p) var(--p)}
.d-cards :is(.text,.flow){display:grid;gap:14px}
.d-cards :is(.title,.intro){margin:0;font:var(--bold) var(--ts)/1.25 var(--head);word-break:keep-all;overflow-wrap:anywhere;text-wrap:balance}
.d-cards .name{display:inline-block;line-height:1} /* 字框和卡片上的名稱一樣高，過場的第一格才不會上下跳 */
.d-cards .end{white-space:nowrap} /* 最後一行至少三個字，標點不算 */
.d-cards .flow{--lh:calc(var(--fs)*1.75)}
.d-cards .story{font-size:calc(var(--fs)/var(--z,1));line-height:calc(var(--lh)/var(--z,1))} /* --z 是使用者自己把文字放大的倍率，由 typeset() 量 */
.d-cards .story:not(.para){text-align:justify} /* 分好幾段的，段尾常常排不滿，兩端對齊會把字拉開，所以靠左 */
.d-cards .story p+p{margin-top:calc(var(--lh)*var(--para,.35))}
.d-cards .plot{width:min(100%,400px);margin-inline:auto}
.d-cards .radar{overflow:visible}
.d-cards .radar [stroke-dasharray]{stroke:var(--ink)} /* 和下面說明的虛線同色 */
.d-cards .radar .on{fill:var(--main-ink);stroke:#fff;stroke-width:6;stroke-linejoin:round;paint-order:stroke}
.d-cards :is(.key,.note){color:var(--ink);font-size:var(--tip,14px);line-height:1.4;text-align:center}
.d-cards .key{gap:.5em;margin-top:10px}
.d-cards .key::before{width:1.6em;border-color:var(--ink)}
.d-cards .note{margin-top:8px}
.d-cards .side{display:grid;align-content:start;gap:12px}
.d-cards .cap{font:var(--bold) clamp(18px,1.8cqi,30px)/1.25 var(--head)}
.d-cards .screen{max-width:440px}
.d-cards .screen::before{content:"";position:absolute;inset:0;border:10px solid var(--ink);border-radius:50%;background:var(--still) center/cover padding-box,var(--ink)}
.d-cards video{position:relative;background:none} /* 影片還沒來之前，看到的是底下那張靜止圖 */
.d-cards .swap video{clip-path:inset(50%)}
.d-cards .screen .btn{right:max(0px,14.6% - 56px);bottom:max(0px,14.6% - 40px)} /* 圓越大，方框的角離圓越遠 */
/* 選曲：和右邊的指標橫條同一套，實心色塊加大字；移上去時底色往外長、數字變大，旁邊的不會動。選到的變黑，和下面的播放器同色 */
.d-cards .songs{grid-template-columns:auto minmax(0,1fr);align-content:start;gap:10px 0;container-type:inline-size}
.d-cards .songs button{position:relative;z-index:0;grid-column:1/-1;grid-template-columns:subgrid;gap:0;min-height:var(--sh,clamp(62px,17cqi,92px));padding:var(--sp,9px) 14px var(--sp,9px) 16px;border:0;border-radius:var(--r);background:none;font-size:clamp(16px,4cqi,23px)}
.d-cards .songs button::before{content:"";position:absolute;z-index:-1;inset:-5px;background:var(--main-soft);clip-path:inset(5px round var(--r))}
.d-cards .songs button:active::before{clip-path:inset(8px round var(--r))}
.d-cards .songs i,.d-cards .songs [aria-pressed=true] i{padding:0;background:none;color:inherit;font-size:clamp(31px,9.6cqi,54px);line-height:1;text-align:left;transform-origin:0 50%}
.d-cards .songs i{grid-row:1/3;min-width:calc(clamp(72px,21.5cqi,120px) - 8px);margin-right:8px;white-space:nowrap} /* 三首的歌名對齊；數字比較寬的字體，欄位自己變寬 */
.d-cards .songs span{grid-column:2;align-self:end;line-height:1.3}
.d-cards .songs :lang(ja){word-break:auto-phrase} /* 日文歌名在詞和詞之間換行 */
.d-cards .songs small{grid-column:2;align-self:start;color:var(--main-deep);font-size:clamp(14px,3.2cqi,18px);line-height:1.3}
.d-cards .songs [aria-pressed=true]{color:#fff}
.d-cards .songs [aria-pressed=true] small{color:var(--main-soft)}
.d-cards .songs [aria-pressed=true]::before{background:var(--ink)}
@media(hover:hover){.d-cards .songs button:hover:not(:active)::before{clip-path:inset(0 round calc(var(--r) + 3px))}.d-cards .songs button:hover i{scale:1.12}}
@media(prefers-reduced-motion:no-preference){.d-cards .songs button::before{transition:clip-path .2s cubic-bezier(.2,1.5,.4,1),background-color .15s}.d-cards .songs i{transition:scale .2s cubic-bezier(.2,1.5,.4,1)}}
.d-cards .on .face{background:var(--main-soft);clip-path:inset(var(--s) round var(--r) var(--r) 0 0)}
/* 平板和打橫的手機：左右兩欄一樣寬。內文先排 --top-rows 行整寬的，再收進左欄排 --low-rows 行，右欄放五邊圖；播放器和選曲接在下面，也是一欄一個。
   內文前面有一塊看不見的浮動區替圖佔位，圖疊在它上面，這樣 HTML 裡圖才能排在內文後面 */
@container panel (min-width:540px){
  .d-cards .body{--cols:2;--fs:clamp(17px,2.4cqi,19px)}
  .d-cards .text{display:block}
  .d-cards .intro{margin-bottom:14px}
  .d-cards .flow{--top-rows:5;--low-rows:11;display:flow-root;position:relative} /* typeset() 還沒排之前（例如列印）先用的行數 */
  .d-cards .story::before{content:"";float:right;width:calc(50% + var(--p)/2);height:calc((var(--top-rows) + var(--low-rows))*var(--lh));shape-outside:inset(calc(var(--top-rows)*var(--lh) + 1px) 0 0)}
  .d-cards .plot{position:absolute;right:0;top:calc(var(--top-rows)*var(--lh) + 12px);width:calc(50% - var(--p)/2)}
  .d-cards .chart{max-width:440px;margin-inline:auto}
  .d-cards .side{grid-template:auto 1fr/repeat(2,minmax(0,1fr));column-gap:var(--p)}
  .d-cards .stage{grid-area:1/1/3/2}
  .d-cards .cap{grid-area:1/2}
  .d-cards .songs{grid-area:2/2;--sh:clamp(62px,24cqi,110px);align-content:space-between;margin-bottom:calc(14px*1.4 + 8px)} /* 三首平均分，底和左邊的圓對齊 */
  .d-cards .songs button{font-size:clamp(16px,5cqi,23px)}
  .d-cards .songs i,.d-cards .songs [aria-pressed=true] i{font-size:clamp(31px,11.5cqi,54px)}
  .d-cards .songs small{font-size:clamp(14px,4.4cqi,18px)}
}
/* 電腦：照使用者畫的格線排。上下對半；最右一欄是播放器的直徑（--D）加兩邊留白，剩下的平分給文字和五邊圖。數字是草圖上量到的比例，都跟著面板的高（--h）走。
   ・內文先橫跨左邊兩欄，到中線收進左欄。第 n 行剛好停在中線上，最後一行和圖說同一個底，字級和行數由 typeset() 挑
   ・三首歌的底停在中線，寬和播放器一樣
   直式畫面和很矮的視窗不用這個排法，由上到下讀才會是同一個順序 */
@media ${WIDE} and (min-height:560.1px){@container panel (min-width:700px){
  .d-cards :is(.body,.close){--p:3.85cqi;--top:calc(var(--h)*.04)}
  .d-cards .close{--top:calc(var(--h)*.08 - 22px)} /* 和名稱同一條中線 */
  .d-cards .body{--cols:3;--foot:calc(var(--h)*.035);--D:min(var(--h)*.3965,100cqi/3 - 2*var(--p));--tip:clamp(14px,var(--D)*.0593,22px);--ts:min(4.3cqi,var(--h)*.068);--fs:clamp(16px,.85cqi + var(--h)*.0145,48px);--row:calc(var(--h)*.08);
    grid-template:calc(var(--h)/2) minmax(calc(var(--h)/2),auto)/repeat(2,minmax(0,1fr)) calc(var(--D) + 2*var(--p));gap:0;padding:0}
  .d-cards .text{grid-area:1/1/3/3;position:relative;padding:var(--top) var(--p) 0}
  .d-cards :is(.title,.intro){min-height:var(--row);line-height:var(--row)}
  .d-cards .intro{margin:calc(var(--h)*.027) 0 0;font-size:min(3.1cqi,var(--h)*.0495)}
  .d-cards .flow{position:static;padding-bottom:var(--foot)}
  .d-cards .story{margin-top:calc(var(--head,var(--h)*.273) - var(--top-rows)*var(--lh) + (var(--lh) - var(--fs))/2);margin-bottom:calc((var(--fs) - var(--lh))/2)}
  .d-cards .story::before{width:calc(50% + var(--p));height:calc((var(--top-rows) + var(--low-rows) + var(--more-rows,0) - .5)*var(--lh))}
  .d-cards .plot{left:50%;right:1cqi;top:calc(var(--h)/2);width:auto;height:calc(var(--h)/2);margin:0}
  .d-cards .chart{width:min(100%,var(--h)*.525);max-width:none;margin:max(var(--h)*.0157,(var(--h)*.49 - var(--foot) - var(--tip) - min(100%,var(--h)*.525)*.7636)/2) auto 0} /* 圖被欄寬限制住的時候，上下多出來的空白平均分 */
  .d-cards :is(.key,.note){position:absolute;inset:auto 0 var(--foot);margin:0;line-height:1;white-space:nowrap}
  .d-cards .side{grid-area:1/3/3/4;grid-template:calc(var(--h)*.158) calc(var(--h)*.342) calc(var(--h)/2)/minmax(0,1fr);gap:0;padding-inline:var(--p)}
  .d-cards .cap{grid-area:1/1;align-self:end;font-size:clamp(18px,var(--h)*.031,30px);line-height:1}
  .d-cards .songs{grid-area:2/1;--sh:max(55px,var(--h)*.0926);--sp:2px;align-content:space-between;gap:0;margin:0;padding-top:calc(var(--h)*.0243)}
  .d-cards .songs button{padding-inline:clamp(10px,5.45cqi,22px) clamp(8px,4.67cqi,18px);font-size:clamp(clamp(14px,6.8cqi,15px),5.93cqi,24px)}
  .d-cards .songs i,.d-cards .songs [aria-pressed=true] i{min-width:0;margin-right:3.9cqi;font-size:clamp(26px,11.9cqi,48px);transform-origin:50% 50%}
  .d-cards .songs small{font-size:clamp(14px,5.2cqi,20px)}
  .d-cards .songs :is(span,small){line-height:1.15}
  .d-cards .songs .two{font-size:max(14px,.92em);line-height:1.1}
  .d-cards .stage{grid-area:3/1;position:relative;padding-top:calc(var(--h)*.0284)}
  .d-cards .screen{width:var(--D);max-width:none;margin-top:calc((var(--h)*.3965 - var(--D))/2)} /* 和五邊圖一樣，多出來的空白上下平均分 */
}}

@media ${WIDE}{
  /* 取整數：邊緣落在半個像素上時，note 被切掉的地方會多一條淺線 */
  .d-cards{--W:calc(round(down,min(100vw - 72px,max(1560px,(100svh - 250px)*2.25)) - 64px,10px) + 64px);--t:round(clamp(28px,var(--W)*.029,64px),4px);--g:16px;--gb:12px;--h:calc(round(down,clamp(590px,100svh - 132px - var(--roof) - var(--t)*1.25,var(--W)*.58) - 48px,5px) + 48px);--b:calc((var(--h) - 4*var(--gb))/5);--card:calc((var(--W) - 4*var(--g))/5);--pad:calc(var(--W)*.018)}
  .d-cards .in{padding-block:28px 84px}
  .d-cards h2{margin-bottom:20px}
  .d-cards .card,.d-cards h3{display:contents}
  .d-cards .card:not(:first-child){--fl:0px}
  .d-cards .card:not(:last-child){--fr:0px}
  .d-cards .cards:not(.open){grid-template-columns:repeat(5,minmax(0,1fr))}
  .d-cards .cards:not(.open) .bar{height:var(--h)}
  .d-cards .card:first-child{--x:calc(var(--card)*.1)} /* 擊速最左邊那顆剛好貼齊卡片邊緣，往右移才像其他張一樣被切掉 */
  .d-cards .cards:not(.open) .pic{left:calc(var(--s) + var(--x,0px));right:auto;top:var(--s);width:var(--card)}
  .d-cards .cards:not(.open) .tag{top:auto;bottom:calc(var(--s) + var(--pad));translate:none;font-size:max(30px,var(--W)*.032);transform-origin:0 100%}
  /* 展開後：左邊大面板，右邊五個橫條。面板比畫面高時橫條跟著停在畫面上 */
  .d-cards .open{grid-template-columns:minmax(0,1fr) 23%}
  .d-cards .open .card{--fl:0px;--fr:var(--s)}
  .d-cards .open .bar{--y:calc(var(--n)*(var(--b) + var(--gb)));grid-area:1/2;align-self:start;margin-block:var(--y) calc((4 - var(--n))*(var(--b) + var(--gb)));position:sticky;top:calc(var(--eave) + 20px + var(--y))}
  .d-cards .open .bar .tag{font-size:max(20px,min(var(--W)*.024,var(--b)*.6))}
  .d-cards .open .card:first-child .pic{right:calc(var(--s) - max(0px,var(--b)*1.51 - var(--W)*.152))} /* 視窗偏方時橫條高、圖案大，擊速最左邊那顆會碰到字：往右讓開 */
  .d-cards .on .face{clip-path:inset(var(--s) round var(--r))}
  .d-cards .panel{--p:clamp(20px,2.9cqi,52px);grid-area:1/1;min-height:var(--h);border-radius:var(--r);background:var(--main);overflow:clip}
  .d-cards .title{display:block}
  .d-cards .close{display:inline-flex;position:absolute;z-index:1;right:var(--p);top:var(--top,16px);width:44px;padding:0}
  .d-cards .body{min-height:var(--h)}
}
/* 視窗不夠寬：五個橫條在面板上面排成一列，往下捲時停在頁首下面。橫條的長寬比不變，排不下就左右滑 */
@media ${MID}{
  .d-cards .open{--bw:max(176px,round(down,(var(--W) - 4*var(--gb))/5,1px));--b:calc(var(--bw)/2.6);--h:clamp(560px,100svh - 36px - var(--eave) - var(--b),var(--W)*.75);display:block}
  .d-cards .open .menu{display:flex;gap:var(--gb);position:sticky;z-index:2;top:var(--eave);padding-block:10px 12px;background:#fff;box-shadow:0 -2px #fff} /* 白底往上多墊 2px，藏在頁首下面：螢幕縮放 125%、150% 時，兩塊白底之間才不會透出一條藍線 */
  .d-cards .open .bar{flex:none;width:var(--bw);margin:0;position:relative;top:auto}
  .d-cards .open .card:first-child{--fl:var(--s)}
  .d-cards .open .card:not(:last-child){--fr:0px}
  .d-cards .panel button{scroll-margin-top:calc(var(--b) + 40px)} /* 用鍵盤移動時，焦點不會躲在選單底下 */
}
/* 五個最小的橫條加起來比內容寬：出現左右捲軸 */
@media ${MID} and (max-width:1005.9px){
  .d-cards .open .menu{padding-bottom:8px;border-bottom:8px solid #fff;overflow:auto hidden;overscroll-behavior-x:contain;scroll-padding-inline:48px;scrollbar-width:thin;scrollbar-color:var(--main-ink) var(--main-soft)}
  .d-cards .open .bar{contain:layout;outline-offset:-3px}
}
@media ${SHORT}{
  .d-cards .title{margin-bottom:4px;font-size:calc(var(--ts)*1.15)}
  .d-cards .intro{font-size:calc(var(--ts)*.9)}
  .d-cards{--W:calc(100vw - 56px);--g:10px;--gb:8px;--h:256px;--pad:14px}
  .d-cards .in{padding-block:14px 48px}
  .d-cards h2{margin-bottom:10px}
  .d-cards .open .bar{top:calc(var(--eave) + 8px + var(--y))}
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
  .d-cards .same .menu{view-transition-name:cards-menu}
  @supports(view-transition-group:contain){.d-cards :is(.open .menu,.cards:not(.open)){view-transition-name:cards-menu;view-transition-group:contain}} /* 收著的五張卡也用同一個名字，打開的第一格才不會跳一下 */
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
/* 面板變高變矮時，下一個區塊跟著一起滑，不會被卡片壓過去。寬 1200 以上開合都一樣高，不必多擷取這一大塊 */
#about{view-transition-name:cards-next}
@media ${WIDE} and (min-width:1200px) and (min-height:560.1px){#about{view-transition-name:none}}
/* 系統開了高對比：底色會被拿掉，選到的改用系統的醒目色，其他的補上框 */
@media(forced-colors:active){
  .d-cards .radar text{fill:CanvasText}
  .d-cards :is(.bar,.songs button){border:2px solid ButtonBorder}
  .d-cards .on .face,.d-cards .songs [aria-pressed=true],.d-cards .songs [aria-pressed=true]::before{forced-color-adjust:none;background:Highlight;color:HighlightText}
  .d-cards .songs [aria-pressed=true] small{color:inherit}
}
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
          <div class="text"><h4 class="title"><span class="name"></span></h4><p class="intro"></p><div class="flow"><div class="story"></div><div class="plot"><div class="chart"></div><p class="key">虛線是同等級譜面的平均</p></div></div></div>
          <div class="side"><div class="stage">${html.screen}<p class="note">圓圈裡是示範曲的譜面片段</p></div><p class="cap" id="cards-songs">示範曲</p><div class="songs" role="group" aria-labelledby="cards-songs"></div></div>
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
    const under = gap => parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--eave')) + gap; // 頁首下面再空多少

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
    // 點選單的「五個指標」時瀏覽器自己會捲回開頭，收卡片就不要再定位一次：兩邊同時捲會停歪，標題剛好被選單蓋住一半
    let homing = false; const link = e => { homing = !!e.target.closest?.('a[href="#metrics"]'); }; document.addEventListener('click', link, true);
    // 正在看大卡時轉方向、或把視窗拉過換排法的寬度：整頁的高度全變了，捲回同一張卡。
    // reading 是畫面正中間是不是這一區，晚一點才更新：轉方向會先重排再通知，馬上更新的話會記成轉完的樣子
    let reading = false, later; const spy = new IntersectionObserver(es => { clearTimeout(later); later = setTimeout(() => { reading = es.at(-1).isIntersecting; }, 400); }, {rootMargin: '-50% 0px'}); spy.observe(grid);
    const fit = () => { const i = api.state.i; bars.forEach((b, j) => paint(b, j, form(i >= 0))); if (i >= 0) { seat(i); slide(i, 'instant'); if (reading) reveal(i); } };
    const sizes = [wide, short, mid]; sizes.forEach(m => m.addEventListener('change', fit));
    // 內文繞著五邊圖排成倒 L 形：上面 n 行整寬，下面 m 行只佔左欄，最後一行和圖說同高，所以行高＝那一塊的高 ÷ m。
    // 先用除法估（全形字一樣寬），挑好字級和行數才真的排，排出來多一行就再縮小一點：整個只重排三四次，過場才不會卡。
    // 電腦上五個指標一起算、共用同一組，切換時字才不會忽大忽小；長短差太多的話，照最長的那篇
    const texts = metrics.map(m => m.story.map(t => [...t].reduce((w, c) => w + (c < '\u2000' ? .6 : 1), 0))); // 每一段有幾個字寬
    function typeset() {
      const names = [...list.querySelectorAll('span')]; names.forEach(e => e.className = ''); // 歌名要排兩行：字小一點，按鈕才不會擠
      names.map(e => e.offsetHeight > parseFloat(getComputedStyle(e).lineHeight) * 1.5).forEach((two, j) => { if (two) names[j].className = 'two'; });
      const flow = q('.flow'), story = q('.story'), last = story.lastElementChild; if (!last || api.state.i < 0) return; // 剛按收起、畫面還沒換的時候也會被叫到
      const set = o => { for (const k in o) flow.style.setProperty('--' + k, o[k]); }, box = e => e.getBoundingClientRect(), px = (e, k, pseudo) => parseFloat(getComputedStyle(e, pseudo)[k]);
      // 有人只放大文字、不放大整頁，或自己改了行高、字距：固定的格子放不下，改用由上到下的一欄（換掉容器的名稱，下面的 @container 就不會套用）
      flow.style.cssText = '--fs:100px;--lh:180px'; const z = px(last, 'fontSize') / 100, big = z > 1.15 || Math.abs(px(last, 'lineHeight') / z - 180) > 5 || px(last, 'letterSpacing') > 0 ? 'big' : ''; flow.removeAttribute('style');
      if (panel.style.containerName !== big) { panel.style.containerName = big; panel.hidden = true; panel.offsetWidth; panel.hidden = false; } // Firefox 要關掉再打開才會重算
      const css = getComputedStyle(flow), cols = +css.getPropertyValue('--cols'); if (!cols) return;
      const size = px(last, 'fontSize'); set({z}); // 只放大一點點：量到的字級已經放大過，寫回去時要除掉
      const plot = box(q('.plot')), wide = px(story, 'width'), slim = wide - px(story, 'width', '::before'), fixed = cols === 3, head = plot.top - box(q('.intro')).bottom;
      const low = fixed ? plot.height - px(q('.key'), 'bottom') : plot.height + 12, top = head - plot.height * .07; // 12 是 CSS 裡圖和整寬那幾行的距離
      const rows = (ps, n, fs, gap) => ps.reduce((y, w, k) => { y += k && gap; for (; w > 0; y++) w -= Math.floor((y + 1 > n + .05 ? slim : wide) / fs); return y; }, 0);
      const mine = [texts[api.state.i]], fits = (set, n, m, fs, gap = .35) => set.every(ps => rows(ps, n, fs, gap) <= n + m);
      const biggest = (min, max, step, ok) => { let v = max; while (v > min && !ok(v)) v -= step; return v < min || !ok(v) ? 0 : v; };
      let best;
      if (fixed) for (const [least, tight] of [[15, 1.6], [14, 1.5]]) { // 每個 m 找出放得下的最大字級，挑行高接近字級 1.75 倍、字又不會太小的那組；真的放不下才用小字、排緊一點，這時字越大越好
        for (let m = Math.ceil(low / size / 2.4); low / m >= least * tight; m++) {
          const lh = low / m, n = Math.max(1, Math.floor((top - size) / lh + .25) + 1), fs = biggest(Math.max(least, lh / 2.1), Math.min(size * 1.08, lh / tight), .1, v => fits(texts, n, m, v));
          const off = least < 15 ? -fs : Math.abs(lh / fs - 1.75) + 1.5 * Math.max(0, 1 - fs / size);
          if (fs && (!best || off < best.off)) best = {n, m, lh, fs, off};
        }
        if (best) break;
      } else { // 高度不固定的畫面：n 往上加到放得下為止
        const m = Math.round(low / size / 1.75), lh = low / m; let n = 1; while (!fits(mine, n, m, size) && n < 60) n++;
        best = {n, m, lh, fs: biggest(size, size * 1.06, .1, v => fits(mine, n, m, v)) || size};
      }
      best ||= {n: Math.max(1, Math.floor((top - 14) / 24) + 1), m: Math.round(low / 24), lh: low / Math.round(low / 24), fs: 14};
      let {n, m, lh, fs} = best, para = fixed && biggest(.35, 1, .05, v => fits(mine, n, m, fs, v)) || .35;
      set({head: head + 'px', 'top-rows': n, 'low-rows': m, lh: lh + 'px', fs: fs + 'px', para});
      const over = () => box(last).bottom - (lh - fs) / 2 - box(q('.key')).bottom; // 最後一行比圖說低多少
      for (let k = 0; k < 12 && over() > 2; k++) set(para > .35 ? {para: para = .35} : fs > 14.2 ? {fs: (fs -= .2) + 'px'} : fixed ? {} : {'top-rows': ++n});
      for (let k = 1; k < 60 && over() > (k - 1) * lh + 2; k++) set({'more-rows': k}); // 字太多：面板往下長，多的字留在左欄
    }
    // 看的是那一句話的框：寬高跟著視窗變，但不會被 typeset() 自己改到。在同一格就排好，拖曳視窗時底邊才不會抖
    const again = () => requestAnimationFrame(typeset), watch = new ResizeObserver(typeset); watch.observe(q('.intro')); document.fonts.addEventListener('loadingdone', again);
    const cut = () => panel.getBoundingClientRect().bottom > innerHeight;
    // 停到最好讀的位置：直式是那張卡的名稱在頁首下面；寬畫面連大標題一起看，面板底會被切到才把標題讓出去
    function reveal(i) {
      if (mid.matches) place(grid, under(0));
      else if (wide.matches) { root.parentNode.scrollIntoView({behavior: 'instant'}); if (cut()) place(grid, under(20)); }
      else if (cards[i].classList.contains('on')) place(cards[i], under(12));
    }
    // 最後三個中文字（連標點）綁在一起，最後一行才不會只剩一個字。結尾是英文、數字、日文的不綁：綁了就不能換行，會撐開版面
    const paragraph = t => { const n = t.search(/(\p{Script=Han}[^\p{L}\p{N}\s]{0,6}){3}$/u); return `<p>${n < 0 ? esc(t) : `${esc(t.slice(0, n))}<span class="end">${esc(t.slice(n))}</span>`}</p>`; };

    return {
      before(next, was) { grid.classList.toggle('same', mid.matches && was.i >= 0 && next.i >= 0); }, // 過場開始前決定哪些東西要動
      show({i, k}, was) {
        const open = i >= 0, last = was?.i ?? -1, fresh = i !== was?.i, fly = was && fresh && !calm.matches;
        const from = cards.map((_, j) => seen(j)), inside = panel.contains(document.activeElement), y = last >= 0 && top(cards[last]);
        clearTimeout(wait); grid.classList.toggle('swap', !!fly);
        if (fresh) {
          grid.classList.toggle('open', open); panel.hidden = !open;
          cards.forEach((c, j) => { c.classList.toggle('on', j === i); c.classList.toggle('was', j === last); bars[j].setAttribute('aria-expanded', j === i); paint(bars[j], j, form(open)); });
        }
        if (open) {
          const m = metrics[i], s = m.songs[k], play = () => { grid.classList.remove('swap'); clip.set(s); };
          if (fresh) {
            seat(i); panel.setAttribute('aria-labelledby', bars[i].id);
            q('.name').textContent = m.name; q('.intro').innerHTML = ph(m.title);
            q('.story').innerHTML = m.story.map(paragraph).join(''); q('.story').classList.toggle('para', m.story.length > 1);
            list.innerHTML = html.songs(i, k);
          } else [...list.children].forEach((b, j) => b.setAttribute('aria-pressed', j === k));
          morph(q('.chart'), s.v, {on: i, score: false}); q('.screen').style.setProperty('--still', `url(posters/${s.clip}.jpg)`);
          if (fresh) typeset(); // 要等五邊圖畫好，才量得到它佔多高
          // 過場播完才換影片，之前先看同一首的靜止圖。影片在過場中載入的話，Chrome 會讓整頁停住等它，最久超過一秒
          if (fly) wait = setTimeout(play, MS + 80); else play();
        }
        if (!fresh) return;
        if (fly) from.forEach((a, j) => { const b = seen(j); if (a.dataset.form !== b.dataset.form) glide(a, b); });
        if (open) slide(i, last < 0 ? 'instant' : 'smooth');
        // 直式：展開的那張移到頁首下面；收起時留在原位，已經捲過頭的拉回頁首下面，五張卡才看得到
        // 橫條在上面的排法：打開就把整區推到頁首下面，選單和面板剛好一個畫面看完
        // 其他寬畫面：已經捲過頭、或面板的底會被切到才推，不然會停在半張面板上
        if (homing && !open) homing = false;
        else if (was && !wide.matches) open ? place(cards[i], under(12)) : place(cards[last], Math.max(y, under(12)));
        else if (was && open && mid.matches) { if (last < 0 || top(grid) < under(0)) place(grid, under(0)); }
        else if (was && (top(grid) < under(20) || open && cut())) place(grid, under(20));
        if (inside) bars[open ? i : last].focus({preventScroll: true});
      },
      reveal,
      // 頁首的選單和誰一樣寬、底下會依序經過哪些卡片、右邊是不是還有一欄。看畫面上的樣子，不看 state：過場時 state 會早一步換掉
      lane() {
        const open = grid.classList.contains('open'), rect = e => e.getBoundingClientRect(), beside = open && wide.matches && !mid.matches && panel.offsetWidth > 700, box = rect(beside ? panel : grid); // 橫放的手機大卡太窄，放不下選單，就和整排一樣寬
        return {box, beside, cards: !wide.matches ? cards.map(rect) : [open ? rect(panel) : box]};
      },
      unmount() { clearTimeout(wait); clip.destroy(); document.removeEventListener('keydown', back); document.removeEventListener('click', link, true); sizes.forEach(m => m.removeEventListener('change', fit)); watch.disconnect(); spy.disconnect(); document.fonts.removeEventListener('loadingdone', again); },
    };
  },
});
}
