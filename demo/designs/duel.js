// 設計「左右對照」：收起來是五張直卡，點開後左藍右粉各一首歌，中間比分數和雷達圖。雷達圖只負責顯示，不能點。
// 打開之後五個指標的選單有兩種排法（MENUS），其他部分共用。挑定一種之後，把另一種從 MENUS 刪掉就好
{
const WIDE = '(min-width:900px) and (min-aspect-ratio:1/1)', STAY = '(((min-width:600px) and (min-height:640px)) or ((min-width:900px) and (min-height:500px)))', GROW = 360, {MS, SPRING} = noteArt; // GROW 是對照展開的時間，MS 是卡片縮成標籤的時間
const BASE = `
/* --W 內容寬、--b 標籤高、--H 對照的高、--u 中間那一欄的寬、--n 分數的字級、--d 圓盤直徑、--key 按鈕高、--s 游標移上去時往外長多少
   --clear 是底下留給 demo 切換列的高度，正式站改成 24px
   先寫窄視窗的：由上到下是分數和雷達圖、兩個圓盤、換等級的按鈕，和閱讀順序一樣。寬的在後面 WIDE 那一段 */
.d-duel{--clear:72px;--W:calc(100vw - 32px);--t:clamp(28px,6vw,44px);--g:10px;--b:clamp(92px,(100svh - 194px - var(--roof))/5,170px);--s:6px;--pad:clamp(18px,1.8vw,34px);
  --u:clamp(184px,46vw,470px);--n:min((var(--W) - var(--u))*.23,150px);--d:min((var(--W)/2 - 20px)/1.09,46svh);--key:clamp(44px,5.4vw,52px);overflow-x:clip}
:root:not(:has(.demo)) .d-duel{--clear:20px} /* 72px 是留給 demo 切換列的，正式站沒有那一條，卡片就長高補滿 */
.d-duel .in{width:var(--W);padding-block:18px clamp(48px,6vw,84px)}
.d-duel h2{margin-bottom:16px;font-size:var(--t)}
.d-duel .tabs{display:grid;gap:var(--g)}

/* 五張卡：收著的時候是目錄，打開後縮成標籤。靠著整排左右邊緣的那一側不往外長（--fl、--fr），不然會從頁首的選單旁邊露出來 */
.d-duel .card{--n1:#fff;--n2:#fff;--rim:var(--main-ink);--fl:var(--s);--fr:var(--s);position:relative;height:var(--b);padding:0;border:0;border-radius:var(--r);background:none;color:var(--ink);font:inherit;text-align:left;cursor:pointer}
.d-duel .face{position:absolute;inset:calc(var(--s)*-1);background:var(--main);clip-path:inset(var(--s) round var(--r))}
.d-duel .pic{position:absolute;right:var(--s);top:calc(var(--s) - var(--b)*.16);width:calc(var(--b)*1.65)}
.d-duel .pic svg{width:100%;height:auto}
.d-duel .tag{position:absolute;left:calc(var(--s) + var(--pad));top:50%;translate:0 -50%;font:var(--bold) clamp(30px,7vw,48px)/1 var(--head);white-space:nowrap;transform-origin:0 50%}
.d-duel .card:active .face{clip-path:inset(calc(var(--s) + 3px) round var(--r))}
.d-duel .card[aria-expanded=true]{--rim:var(--ink);color:#fff}
.d-duel .card[aria-expanded=true] .face{background:var(--ink)}
@media(hover:hover){.d-duel .card:not([aria-expanded=true]):hover .face{clip-path:inset(0 var(--fr) 0 var(--fl) round calc(var(--r) + 3px))}}
@media(prefers-reduced-motion:no-preference){.d-duel .face{transition:clip-path .2s cubic-bezier(.2,1.5,.4,1),background-color .15s}}

.d-duel .panel[hidden]{display:none}
.d-duel .is-open h2{position:absolute;clip-path:inset(50%)} /* 看得到的標題換成問句，這個留給報讀軟體 */
.d-duel .is-open .tabs{--bw:calc((var(--W) - 4*var(--g))/5);--b:clamp(48px,var(--bw)/2.5,60px);--pad:16px;--g:6px;--s:3px;grid-template-columns:repeat(5,minmax(0,1fr))}
.d-duel .is-open .card:not(:first-child){--fl:0px}
.d-duel .is-open .card:not(:last-child){--fr:0px}
.d-duel .is-open .tag{font-size:calc(var(--b)*.4)}
.d-duel .is-open .pic{--k:1.28;right:calc(var(--s) - max(0px,var(--pad) + var(--b)*(1 + var(--k)) - var(--bw)))} /* 圖案和收著的卡片一樣大，會碰到字的時候往右讓。--k 是最左邊那顆離右緣多遠 */
.d-duel .is-open .card:first-child .pic{--k:1.52}

/* 不到 750px 寬放不下五格：標籤維持電腦版的長方形，排成一排左右滑，底下一條滑動條。
   一格的寬度算成剛好看得到 --see 格半，露出來的半格就是在說後面還有 */
.d-duel .strip{display:contents}
.d-duel .rail{display:none;position:relative;height:28px;user-select:none;-webkit-user-select:none;touch-action:pan-y;cursor:grab}
.d-duel .rail:active{cursor:grabbing}
.d-duel .rail::before,.d-duel .rail i{content:"";position:absolute;left:0;top:12px;height:6px;border-radius:99px}
.d-duel .rail::before{right:0;background:var(--main-soft)}
.d-duel .rail i{background:var(--main-ink)}
@media(max-width:749.9px){
  .d-duel .is-open .tabs{--see:4;--g:8px;--bw:round(down,(var(--W) - var(--see)*var(--g))/(var(--see) + .45),1px);--b:max(44px,var(--bw)/2.5);display:flex;margin-block:-6px;padding-block:6px;overflow:auto hidden;overscroll-behavior-x:contain;scrollbar-width:none}
  .d-duel .is-open .tabs::-webkit-scrollbar{display:none}
  .d-duel .is-open .card{flex:none;width:var(--bw);contain:layout;outline:0}
  .d-duel .is-open .card:focus-visible::after{content:"";position:absolute;inset:4px;border:3px solid;border-radius:calc(var(--r) - 4px)} /* 外面的框會被捲動範圍切掉，焦點框畫在裡面 */
  .d-duel .is-open .rail{display:block}
}
@media(max-width:619.9px){.d-duel .is-open .tabs{--see:3}}
@media(max-width:479.9px){.d-duel .is-open .tabs{--see:2}}
/* 電腦和平板：往下捲時這一排停在頁首下面，把問句蓋過去，到這個區塊結束才放開，隨時可以換指標。手機太矮，不佔這個位置 */
@media ${STAY}{.d-duel .is-open .strip{display:block;position:sticky;z-index:2;top:var(--eave);padding-block:10px;margin-bottom:-10px;background:#fff;box-shadow:0 -2px #fff}.d-duel .is-open .card{scroll-margin-top:-10px}.d-duel .panel button{scroll-margin-top:70px}} /* 用鍵盤移過去時，不會停在這一排後面 */
@media ${STAY} and (max-width:749.9px){.d-duel .is-open .strip{padding-bottom:0;margin-bottom:0}}
/* 問句往上滑到這一排後面時跟著淡掉，不會看到切一半的字（選單A）。看不懂的瀏覽器就只是被蓋過去。--strip 是這一排從頁首下面算起的高度，寬畫面的寫在 MENUS */
@media ${STAY}{@supports(animation-timeline:view()){.m-duel{--strip:74px}.m-duel .is-open .ask{animation:duel-under linear both;animation-timeline:view(block calc(var(--eave) + var(--strip)) 0px);animation-range:exit 12% exit 65%}}}
@media ${STAY} and (max-width:749.9px){.m-duel{--strip:95px}}
@keyframes duel-under{to{opacity:0}}

/* 標題：一句問句，右邊是回到目錄 */
.d-duel .ask{position:relative;display:grid;place-items:center;min-height:44px;padding:clamp(12px,1.9svh,22px) 52px}
.d-duel h3{font-size:clamp(20px,4.5vw,38px);text-align:center}
.d-duel .close{position:absolute;right:0;top:50%;translate:0 -50%;width:44px;padding:0}

/* 對照：一整塊圓角，左藍右粉各一半 */
.d-duel .stage{position:relative;display:grid;grid-template-columns:minmax(0,1fr) repeat(2,calc(var(--u)/2)) minmax(0,1fr);border-radius:var(--r);overflow:clip;background:linear-gradient(90deg,var(--main) 50%,var(--sub) 50%)}
.d-duel .stage::before{content:"";grid-area:1/2/2/4;margin-top:14px;border-radius:var(--r);background:var(--white)} /* 正中間的白卡 */
.d-duel .a.side{grid-area:2/1/3/3}.d-duel .b.side{grid-area:2/3/3/5}
.d-duel .hold{display:grid;justify-items:center;align-content:space-between;height:100%;gap:12px;padding:calc(var(--d)*.045 + 14px) 6px 14px}
.d-duel .b .hold{padding:14px 6px calc(var(--d)*.045 + 14px)}
.d-duel .b .song{order:-1}
.d-duel .screen{width:var(--d);margin:0;border-radius:50%;background:var(--ink)}
.d-duel .screen video{position:relative;padding:calc(var(--d)*.024);background:none}
.d-duel .song{display:grid;align-content:center;gap:2px;min-height:60px;font-family:var(--font);text-align:center}
.d-duel .song b{font:var(--bold) clamp(16px,calc(var(--d)*.062),38px)/1.25 var(--head);text-wrap:balance;word-break:auto-phrase;line-break:strict}
.d-duel .song small{display:flex;align-items:center;justify-content:center;gap:.4em;font-size:clamp(14px,calc(var(--d)*.036),26px);line-height:1.4;white-space:nowrap}
.d-duel .song i{padding:0 .5em;border-radius:99px;background:var(--ink);color:#fff;font:var(--numw) 1.1em/1.5 var(--num)}

/* 分數：贏的那邊大。窄的時候站在白卡兩旁 */
.d-duel .nums{display:contents;font:var(--numw) var(--n)/1 var(--num)}
.d-duel .nums b{align-self:center;justify-self:center;white-space:nowrap}
.d-duel .nums .a{grid-area:1/1}.d-duel .nums .b{grid-area:1/4}
.d-duel .nums span{display:inline-block}
.d-duel .nums .lo{font-size:.68em}

/* 雷達圖：兩張疊在一起，底色用淺的、線用深的，才看得出誰是誰 */
.d-duel .box{grid-area:1/2/2/4;position:relative;display:grid;justify-items:center;gap:8px;margin-top:14px;padding:14px 10px 12px}
.d-duel .plot{width:min(100%,var(--pw,100%));overflow:visible}
.d-duel .plot *{stroke-linejoin:round}
.d-duel .plot text{fill:var(--ink);font:var(--bold) 21px/1 var(--head);text-anchor:middle}
.d-duel .plot .on{font-size:27px}
.d-duel .rim{fill:#F3F6FA;stroke:#8FA3BC;stroke-width:2}
.d-duel .spoke{stroke:#D2DEEC;stroke-width:1.5}
.d-duel .avg{fill:none;stroke:var(--ink);stroke-width:2;stroke-dasharray:5 4}
.d-duel .fills{isolation:isolate}
.d-duel .fills path{mix-blend-mode:multiply}
.d-duel .sa{fill:var(--main-soft)}.d-duel .sb{fill:var(--sub-soft)}
.d-duel .la,.d-duel .lb{fill:none;stroke-width:4}
.d-duel .la{stroke:var(--main-ink)}.d-duel .lb{stroke:var(--sub-ink)}
.d-duel .key{margin:0;font-size:clamp(14px,calc(var(--u)*.036),22px);line-height:1.4;color:var(--ink)}
.d-duel .key::before{width:24px;border-top-width:2px;border-color:var(--ink)}

/* 按鈕：三個等級一組，暫停自己一顆 */
.d-duel .ctrl{grid-area:3/1/4/-1;position:relative;display:flex;justify-content:center;gap:14px;padding:4px 0 16px}
.d-duel .lv{display:flex;gap:6px}
.d-duel .ctrl button{position:relative;min-width:calc(var(--key)*1.3);height:var(--key);padding:0 .5em;border:2px solid var(--ink);border-radius:99px;background:var(--white);color:var(--ink);font:var(--numw) calc(var(--key)*.45)/1 var(--num);cursor:pointer}
.d-duel .ctrl button:active{scale:.94}
@media(hover:hover){.d-duel .ctrl button:hover{background:var(--tint-2)}}
.d-duel .lv [aria-pressed=true],.d-duel .lv [aria-pressed=true]:hover{background:var(--ink);color:#fff}
.d-duel .ctrl .pause{min-width:var(--key);padding:0;font-size:0}

.d-duel .about{width:fit-content;max-width:min(100%,45em);margin:clamp(20px,3svh,36px) auto 0;font-size:clamp(17px,1.3vw,22px);line-height:1.85;text-wrap:pretty}

@media(max-width:480px){.d-duel .box{gap:4px;padding:10px 6px 8px}.d-duel .plot text{font-size:26px}.d-duel .plot .on{font-size:32px}.d-duel .key{line-height:1.3;gap:6px}.d-duel .key::before{width:18px}}

@media ${WIDE}{
  .d-duel{--W:calc(round(down,min(100vw - 72px,max(1560px,(100svh - 250px)*2.25)) - 64px,10px) + 64px);--t:round(clamp(28px,var(--W)*.029,64px),4px);--g:16px;--h:calc(round(down,clamp(480px,100svh - 132px - var(--roof) - var(--t)*1.25,var(--W)*.58) - 48px,5px) + 48px);--card:calc((var(--W) - 4*var(--g))/5);
    --m:0px;--sw:var(--W);--fs:clamp(22px,min(2.7vw,4.7svh),64px);--ap:clamp(12px,1.9svh,22px);--H:clamp(400px,100svh - var(--eave) - 20px - var(--m) - var(--fs)*1.25 - 2*var(--ap) - var(--clear),var(--sw)*.52);--u:clamp(284px,var(--H)*.6,620px);--n:calc(var(--u)*.27);--d:min((var(--H) - 104px)/1.09,((var(--sw) - var(--u))/2 - 30px)/1.09);--free:max(0px,var(--H) - var(--d)*1.09 - 102px);--key:clamp(44px,min(var(--H)*.075,var(--u)*.155),68px)}
  .d-duel .about{margin-top:calc(var(--clear) + 14px)} /* 打開之後剛好佔滿一個畫面，說明從畫面外開始 */
  .d-duel .ask{padding:var(--ap) 56px}
  .d-duel h3{font-size:var(--fs)}
  .d-duel .in:not(.is-open){padding-top:28px}
  .d-duel h2{margin-bottom:20px}
  .d-duel .tabs{grid-template-columns:repeat(5,minmax(0,1fr))}
  .d-duel .card:not(:first-child){--fl:0px}
  .d-duel .card:not(:last-child){--fr:0px}
  .d-duel .in:not(.is-open) .card{height:var(--h)}
  .d-duel .card:first-child{--x:calc(var(--card)*.1)}
  .d-duel .in:not(.is-open) .pic{left:calc(var(--s) + var(--x,0px));right:auto;top:var(--s);width:var(--card)}
  .d-duel .in:not(.is-open) .tag{top:auto;bottom:calc(var(--s) + var(--pad));translate:none;font-size:max(30px,var(--W)*.032)}
  .d-duel .stage{grid-template:minmax(0,1fr) auto auto/minmax(0,1fr) var(--u) minmax(0,1fr);height:var(--H)}
  .d-duel .stage::before{grid-area:2/2/4/3;margin:0 0 14px}
  .d-duel .a.side{grid-area:1/1/4/2}.d-duel .b.side{grid-area:1/3/4/4}
  /* 圓盤受寬度限制時，歌名跟著圓盤走，多出來的高度分到上下；左邊仍然偏高、右邊偏低 */
  .d-duel .hold{align-content:start;gap:calc(12px + var(--free)*.08);padding-top:calc(var(--d)*.045 + 14px + var(--free)*.2)}
  .d-duel .b .hold{align-content:end;padding-bottom:calc(var(--d)*.045 + 14px + var(--free)*.2)}
  .d-duel .nums{grid-area:1/2;align-self:center;display:grid;grid-template-columns:repeat(2,minmax(0,1fr));align-items:baseline}
  .d-duel .nums b{align-self:auto;padding-inline:.14em}
  .d-duel .nums .a{justify-self:end}.d-duel .nums .b{grid-column:2;justify-self:start}
  .d-duel .nums .a span{transform-origin:100% 90%}.d-duel .nums .b span{transform-origin:0 90%}
  .d-duel .box{grid-area:2/2;--pw:calc(var(--H)*.6);gap:calc(var(--H)*.02);margin:0;padding:calc(var(--H)*.028) 10px calc(var(--H)*.026)}
  .d-duel .ctrl{grid-area:3/2;padding:0 0 calc(14px + var(--H)*.03)}
}
/* 10 分以上多一位數，最多用到離圓盤 14px 的地方（2.2 是「10.2」大約幾個字高那麼寬），才不會碰到 */
@media(max-width:899.9px){.d-duel .nums .long{font-size:.8em}}
@media ${WIDE}{.d-duel .nums .long{font-size:min(1em,(var(--sw)/4 + var(--u)/4 - var(--d)*.545 - 14px)/2.2)}}
@media(prefers-reduced-motion:no-preference){
  .d-duel .s{transition:d .35s cubic-bezier(.45,.1,.2,1.2),opacity .2s}
  .d-duel .screen,.d-duel .nums span{transition:scale .3s cubic-bezier(.3,1.7,.5,1)}
  .d-duel .ctrl button{transition:scale .15s,background-color .15s}
}
/* 游標移到一側：另一側退後，雷達圖也只留那一張 */
@media(hover:hover){
  .d-duel .stage:has(.a.side:hover) .plot :is(.sb,.lb),.d-duel .stage:has(.b.side:hover) .plot :is(.sa,.la){opacity:.16}
}
@media(hover:hover) and (prefers-reduced-motion:no-preference){
  .d-duel .stage:has(.a.side:hover) .b .screen,.d-duel .stage:has(.b.side:hover) .a .screen{scale:.94}
  .d-duel .stage:has(.a.side:hover) .nums .b span,.d-duel .stage:has(.b.side:hover) .nums .a span{scale:.9}
}

/* 過場中影片先收著，看同一首的靜止圖，播完才換：影片在過場中載入，Chrome 會讓整頁停住等它（和設計 1 相同） */
.d-duel .swap .screen::before{content:"";position:absolute;z-index:1;inset:calc(var(--d)*.024);border-radius:50%;background:var(--still) center/cover}
.d-duel .swap video{clip-path:inset(50%)}

/* 過場：直卡縮成標籤，對照從點的那張卡底下往兩邊展開（選單B；選單A 在後面另外寫） */
.d-duel .card{view-transition-name:var(--vt);view-transition-class:duel-card}
.d-duel .stage{view-transition-name:duel-stage}
#about{view-transition-name:duel-next}
::view-transition-group(.duel-card),::view-transition-group(duel-stage),::view-transition-group(duel-next){animation-duration:${GROW}ms}
::view-transition-group(.duel-card){z-index:2}::view-transition-group(duel-stage){z-index:1}
::view-transition-image-pair(.duel-card){overflow:clip;border-radius:var(--r);background:var(--main);animation:duel-bg ${GROW}ms cubic-bezier(.6,0,1,.6) both}
@keyframes duel-bg{to{background:transparent}}
::view-transition-old(.duel-card),::view-transition-new(.duel-card){height:auto;mix-blend-mode:normal}
::view-transition-old(.duel-card){animation:duel-out .16s both}
::view-transition-new(.duel-card){animation:duel-out .2s .14s reverse both}
@keyframes duel-out{to{opacity:0}}
::view-transition-new(duel-stage):only-child{animation:duel-grow ${GROW}ms cubic-bezier(.2,.8,.2,1) both}
::view-transition-old(duel-stage):only-child{animation:duel-grow .22s cubic-bezier(.4,0,.8,.2) reverse both}
@keyframes duel-grow{from{clip-path:inset(0 var(--duel-r,40%) 60% var(--duel-l,40%) round 16px)}to{clip-path:inset(0 round 16px)}}
/* 選單A 和設計 1 切換卡片同一種：點到的那張長成下面的對照，原本那張縮回自己的標籤，打開和收起也一樣。框真的在改變寬高，內容用原尺寸、由框切掉；
   對照和它的那張卡用同一個名字，選到的標籤（黑的）另外取名。框外那圈白讓交錯的卡片之間永遠隔著一條縫 */
.m-duel .card{view-transition-class:duel-box}
.m-duel .stage{view-transition-name:var(--vt);view-transition-class:duel-box duel-top duel-grown}
.m-duel .was{view-transition-class:duel-box duel-fold}
.m-duel .in:not(.is-open) .was{view-transition-class:duel-box duel-fold duel-top}
.m-duel .card[aria-expanded=true]{view-transition-name:var(--lit);view-transition-class:duel-lit}
.m-duel .fresh .card[aria-expanded=true]{view-transition-class:duel-lit duel-late}
@supports(view-transition-group:contain){
  .m-duel :is(.card,.stage){view-transition-group:contain}
  .m-duel .pic{view-transition-name:var(--art);view-transition-class:duel-in}
  .m-duel .tag{view-transition-name:var(--txt);view-transition-class:duel-in}
  .m-duel [aria-expanded=true] :is(.pic,.tag){view-transition-name:none}
}
::view-transition-group(.duel-box),::view-transition-group(.duel-in){animation-duration:${MS}ms;animation-timing-function:${SPRING}}
::view-transition-group(.duel-lit){z-index:1}
::view-transition-group(.duel-box){z-index:2}
::view-transition-image-pair(.duel-box){background:var(--main);box-shadow:0 0 0 8px var(--next)}
::view-transition-group(.duel-top){z-index:3}
/* 粉的那一半從右邊滑進來、滑出去，不和藍的淡來淡去，中間才不會變成紫色 */
::view-transition-image-pair(.duel-grown),::view-transition-image-pair(.duel-fold){background:linear-gradient(var(--sub),var(--sub)) 100% 0/50% 100% no-repeat var(--main)}
::view-transition-image-pair(.duel-grown){animation:duel-pink .2s cubic-bezier(.2,.8,.3,1) both,duel-cut ${MS}ms ${SPRING} both}
::view-transition-image-pair(.duel-fold){animation:duel-pink .15s .07s cubic-bezier(.7,0,.8,.2) reverse both,duel-uncut ${MS}ms ${SPRING} both}
@keyframes duel-pink{from{background-size:0 100%}}
/* 往下捲過的時候，對照的上半截在按鈕那一排後面。過場裡沒有「後面」，所以把那一截裁掉，不然會蓋住按鈕。-8px 是連外圈的白邊一起露出來 */
::view-transition-group-children(.duel-grown){animation:duel-cut ${MS}ms ${SPRING} both}
::view-transition-group-children(.duel-fold){animation:duel-uncut ${MS}ms ${SPRING} both}
@keyframes duel-cut{from{clip-path:inset(-8px)}to{clip-path:inset(var(--duel-new,-8px) -8px -8px)}}
@keyframes duel-uncut{from{clip-path:inset(var(--duel-old,-8px) -8px -8px)}to{clip-path:inset(-8px)}}
::view-transition-image-pair(.duel-box),::view-transition-group-children(.duel-box){overflow:clip;border-radius:var(--r)}
::view-transition-old(.duel-box),::view-transition-new(.duel-box){left:50%;translate:-50% 0;width:auto;height:auto;mix-blend-mode:normal}
::view-transition-old(.duel-box),::view-transition-old(.duel-lit){animation:duel-out .09s linear both} /* 整條寫完：只寫時間的話，方向會跟著外框的動畫倒過來播 */
::view-transition-new(.duel-box){animation:duel-out .18s .1s reverse both} /* 舊的先淡掉，框長到一半新的才淡進來 */
::view-transition-new(.duel-lit),::view-transition-new(.duel-in){animation:none;mix-blend-mode:normal}
::view-transition-new(.duel-late){animation:duel-out .12s .1s reverse both} /* 剛打開時等直卡縮上來，黑的標籤才出現 */
::view-transition-old(.duel-in){display:none}
::view-transition-old(.duel-in):only-child{display:block;animation:duel-out .14s both} /* 長成對照的那張，note 和名稱沒有地方去，跟著框淡出 */
::view-transition-new(.duel-in):only-child{animation:duel-out .2s reverse both}
/* 標籤排成左右滑的時候，過場也要切在同一條線上，兩側才不會多露出一截再縮回去 */
@media(max-width:749.9px){@supports(view-transition-group:contain){
  .d-duel .tabs{view-transition-name:duel-tabs;view-transition-group:contain}
  ::view-transition-group(duel-tabs){z-index:2;animation-duration:${MS}ms;animation-timing-function:${SPRING}}
  ::view-transition-image-pair(duel-tabs){display:none}
  ::view-transition-group-children(duel-tabs){overflow-x:clip;overflow-clip-margin:4px}
}}
@media(forced-colors:active){.d-duel .card{border:2px solid ButtonBorder}.d-duel .card[aria-expanded=true] .face{forced-color-adjust:none;background:Highlight}}
`;

/* ---------- 兩種選單 ---------- */
// css 只管打開之後、寬畫面的排法；form 是那時卡片上用哪一種 note 圖；fade 是換指標時要不要用整頁過場
const MENUS = [
  {id: 'duel', name: '選單A 上排標籤', form: 'wide', css: `
.m-duel{--m:clamp(52px,7.6svh,84px)}
.m-duel .is-open .tabs{--b:var(--m);--g:12px;--s:5px;--pad:18px}
@media ${STAY}{
  .m-duel .is-open .shell{display:flow-root}
  .m-duel{--lap:clamp(6px,(var(--fs)*1.25 + 2*var(--ap) - 44px)/2,14px)} /* 停住時和對照之間的縫。不能比關閉鈕上面的空白大，才不會蓋到它 */
  .m-duel .is-open .strip{padding-bottom:var(--lap);margin-block:-10px calc(var(--lap)*-1)}
  .m-duel .panel button{scroll-margin-top:calc(var(--m) + 14px)}
  .m-duel{--strip:calc(10px + var(--m) + var(--lap))}
}`},

  // 選到的那張卡整片打開：指標名稱直排在左上角，問句接在名稱右邊，對照放在卡片裡；其他四張收成書背
  {id: 'duel-b', name: '選單B 整張展開', form: 'tall', fade: true, css: `
.m-duel-b{--W:calc(round(down,min(100vw - 72px,max(1200px,(100svh - 100px)*2.2)) - 64px,10px) + 64px);--sp:clamp(56px,4.4vw,84px);--gap:10px;--in:10px;--name:calc(var(--sp)*.68);--top:calc(var(--name) + 26px);
  --sw:calc(var(--W) - 5*var(--sp) - 4*var(--gap) - var(--in));--H:clamp(400px,100svh - var(--eave) - 20px - var(--top) - var(--in) - var(--clear),var(--sw)*.8);--u:clamp(272px,var(--sw)*.29,460px);--d:min((var(--H) - 104px)/1.09,((var(--sw) - var(--u))/2 - 26px)/1.09);--full:calc(var(--top) + var(--H) + var(--in))}
.m-duel-b .is-open .strip{display:contents;position:static}
.m-duel-b .is-open .shell{display:grid;grid-template-columns:var(--cols);grid-template-rows:var(--full) auto;column-gap:var(--gap)}
.m-duel-b .is-open :is(.tabs,.panel){display:contents;--s:5px}
.m-duel-b .is-open .card{grid-row:1;height:100%}
.m-duel-b .is-open .pic{left:50%;right:auto;top:auto;bottom:calc(var(--s) - var(--sp)*.2);width:calc(var(--sp)*2);translate:-50% 0}
.m-duel-b .is-open [aria-expanded=true] .pic{display:none}
.m-duel-b .is-open .tag{inset:calc(var(--s) + (var(--top) - var(--name))/2) auto auto calc(var(--s) + (var(--sp) - var(--name))/2);translate:none;width:var(--name);font-size:var(--name);line-height:1.14;margin-top:calc(var(--name)*-.07);white-space:normal;word-break:break-all;text-align:center}
.m-duel-b :is(.ask,.stage){grid-row:1;grid-column:var(--at);z-index:1}
.m-duel-b .ask{align-self:start;height:var(--top);margin-left:var(--sp);padding:0 64px 0 8px;place-items:center start}
.m-duel-b .ask h3{color:#fff;text-align:left;font-size:clamp(20px,var(--name)*.6,34px)}
.m-duel-b .close{right:var(--in);border-color:transparent}
.m-duel-b .stage{align-self:end;margin:0 var(--in) var(--in) var(--sp);border-radius:10px}
.m-duel-b .about{grid-area:2/1/3/-1}
/* 過場：卡片用原尺寸貼在左上角，框變寬變窄時名稱不會被拉扁；對照和問句疊在卡片上面 */
.m-duel-b .ask{view-transition-name:duel-ask}
::view-transition-old(.duel-card),::view-transition-new(.duel-card){width:100%;height:100%;object-fit:none;object-position:0 0}
::view-transition-group(duel-stage),::view-transition-group(duel-ask){z-index:3}
::view-transition-image-pair(.duel-card){animation:none}
.duel-slide::view-transition-old(.duel-card),.duel-slide::view-transition-old(duel-stage),.duel-slide::view-transition-old(duel-ask){display:none}
.duel-slide::view-transition-new(.duel-card),.duel-slide::view-transition-new(duel-stage){animation:none}
.duel-slide::view-transition-group(.duel-card),.duel-slide::view-transition-group(duel-stage),.duel-slide::view-transition-group(duel-ask){animation-timing-function:cubic-bezier(.3,1.1,.4,1);animation-duration:420ms}`},
];
for (const M of MENUS) DETAIL.add({
  id: M.id, name: M.name, bg: '#fff',
  css: BASE + `@media ${WIDE}{${M.css}\n}`,
  mount(root, api) {
    root.classList.add('d-duel', 'm-' + M.id);
    const {metrics, art, html, corner, shape, player, go, calm} = api;
    const two = ['a', 'b'];
    // 對手：另外四個指標的第 k 首裡，這個指標分數最低的那一首（和設計 5 相同）
    const foe = (i, k) => metrics.filter((_, j) => j !== i).map(m => m.songs[k]).reduce((low, s) => s.v[i] < low.v[i] ? s : low);
    const side = c => `<div class="${c} side"><div class="hold"><div class="screen">${html.pads}<video width="720" height="720" muted loop playsinline preload="none"></video></div><p class="song"><b lang="ja"></b><small><span></span><i></i></small></p></div></div>`;
    const ring = k => metrics.map((_, i) => corner(i, 100 * k).join()).join(' ');
    root.innerHTML = `<div class="in"><h2>五個指標</h2><div class="shell">
      <div class="strip"><div class="tabs">${metrics.map((m, i) => `<button class="card note-host" type="button" style="--vt:duel-card-${i};--art:duel-art-${i};--txt:duel-txt-${i};--lit:duel-lit-${i}" aria-controls="duel-panel"><span class="face"><span class="pic"></span><span class="tag">${m.name}</span></span></button>`).join('')}</div><div class="rail" aria-hidden="true"><i></i></div></div>
      <div class="panel" id="duel-panel" role="region" hidden>
        <div class="ask"><h3></h3><button class="btn alt sm close" type="button" aria-label="回到五個指標"><svg viewBox="0 0 16 16" width="16" height="16" aria-hidden="true"><path d="M2 2l12 12M14 2L2 14" stroke="currentColor" stroke-width="3" stroke-linecap="round"/></svg></button></div>
        <div class="stage">
          <p class="nums"><b class="a"><span></span></b><b class="b"><span></span></b></p>
          <div class="box">
            <svg class="plot" viewBox="-164 -134 328 244" role="img"><polygon class="rim" points="${ring(1)}"/>${metrics.map((_, i) => `<path class="spoke" d="M0 0L${corner(i).join(' ')}"/>`).join('')}<g class="fills"><path class="s sb"/><path class="s sa"/></g><path class="s lb"/><path class="s la"/><polygon class="avg" points="${ring(.5)}"/>${metrics.map((m, i) => { const [x, y] = [[0, -110], [131, -34], [88, 104], [-88, 104], [-131, -34]][i]; return `<text x="${x}" y="${y}">${m.name}</text>`; }).join('')}</svg>
            ${html.average}
          </div>
          ${side('a')}${side('b')}
          <div class="ctrl"><div class="lv" role="group" aria-label="等級">${metrics[0].songs.map(s => `<button type="button">${s.lv}</button>`).join('')}</div><button class="pause" type="button">暫停</button></div>
        </div>
        <p class="about"></p>
      </div></div></div>`;
    const q = s => root.querySelector(s), all = s => [...root.querySelectorAll(s)], page = document.documentElement;
    const wrap = q('.in'), cards = all('.card'), levels = all('.lv button'), panel = q('.panel'), wide = matchMedia(WIDE), pause = q('.pause');
    const clips = {a: player(q('.a video'), pause), b: player(q('.b video'))};
    let now = {i: -1, k: 0}, pair = {}, wait, rise, turning = false; // rise 是換完要做的上拉，turning 是正在等換指標的過場開始
    const paint = (open, fly) => cards.forEach((c, i) => {
      const form = wide.matches ? open ? M.form : 'tall' : 'wide', pic = c.querySelector('.pic'), old = pic.firstChild; if (pic.dataset.form === form) return;
      pic.dataset.form = form; pic.innerHTML = art(i, form).replaceAll('x="-500" y="-500" width="2000" height="2000"', 'x="-60" y="-60" width="500" height="340"');
      if (fly) art.glide(old, pic.firstChild); // 直卡和標籤的排法不同，每一顆從舊位置滑過去
    });
    // 換指標時等級留著，再點一次同一個就回到目錄。選單B 在窄視窗只換內容，不做整頁過場
    const morphs = () => !M.fade || wide.matches, pick = i => i === now.i ? go({i: -1}) : go({i, k: now.k}, {fade: now.i < 0 || morphs()});
    cards.forEach((c, i) => c.addEventListener('click', () => pick(i)));
    levels.forEach((b, k) => b.addEventListener('click', () => go({i: now.i, k}, {fade: false})));
    q('.close').addEventListener('click', () => go({i: -1}));
    const keys = e => {
      if (now.i < 0 || !(e.target === document.body || root.contains(e.target))) return;
      if (e.key === 'Escape') go({i: -1});
      const step = {ArrowLeft: -1, ArrowRight: 1}[e.key]; if (step && cards.includes(e.target)) { e.preventDefault(); const i = (now.i + step + 5) % 5; pick(i); cards[i].focus({preventScroll: true}); }
    };
    document.addEventListener('keydown', keys);
    const mine = e => { if (e.type !== 'keydown' || /^(Page|Home|End|ArrowUp|ArrowDown| )/.test(e.key)) rise = null; }, MINE = ['wheel', 'touchmove', 'keydown']; for (const t of MINE) addEventListener(t, mine, {passive: true});
    // 滑動條：瀏覽器自己的在手機上平常看不到、每一家也長得不一樣，所以自己畫。拖它或點它都可以；鍵盤和報讀直接用標籤，移到哪一格就捲到哪一格
    const tabs = q('.tabs'), rail = q('.rail'), thumb = rail.firstChild, strip = q('.strip'); let hold = null;
    const track = () => { const k = rail.clientWidth / tabs.scrollWidth; thumb.style.width = tabs.clientWidth * k + 'px'; thumb.style.transform = `translateX(${tabs.scrollLeft * k}px)`; };
    const slide = (i, behavior) => { const c = cards[i]; tabs.scrollTo({left: c.offsetLeft - cards[0].offsetLeft - (tabs.clientWidth - c.offsetWidth) / 2, behavior: calm.matches ? 'instant' : behavior}); };
    const pull = e => { if (hold === null) return; const r = rail.getBoundingClientRect(); tabs.scrollTo({left: (e.clientX - r.left - hold) * tabs.scrollWidth / r.width, behavior: 'instant'}); };
    rail.addEventListener('pointerdown', e => { if (!e.isPrimary || e.button) return; const r = thumb.getBoundingClientRect(), x = e.clientX - r.left; hold = x >= 0 && x <= r.width ? x : r.width / 2; rail.setPointerCapture(e.pointerId); pull(e); });
    rail.addEventListener('pointermove', pull); for (const t of ['pointerup', 'pointercancel']) rail.addEventListener(t, () => { hold = null; });
    tabs.addEventListener('scroll', track, {passive: true}); tabs.addEventListener('focusin', e => { const i = cards.indexOf(e.target); if (i >= 0 && e.target.matches(':focus-visible')) slide(i, 'smooth'); });
    const sized = new ResizeObserver(() => { if (now.i >= 0) slide(now.i, 'instant'); track(); }); sized.observe(tabs);
    const pinned = () => getComputedStyle(strip).position === 'sticky'; // 這一排往下捲時會停在頁首下面
    const cut = when => { // 對照有多少捲到這一排後面，過場要裁掉那麼多
      const h = pinned() ? strip.getBoundingClientRect().bottom - q('.stage').getBoundingClientRect().top : 0; page.style.setProperty('--duel-' + when, (h > 0 ? h : -8) + 'px');
    };
    const span = () => cards.forEach((c, j) => { c.style.gridColumn = M.fade && now.i >= 0 && wide.matches ? j + 1 : ''; });
    const refit = () => { paint(now.i >= 0); span(); }; wide.addEventListener('change', refit);

    // 換歌時圓盤從自己那一側滾進來；同一張譜就留在原地晃一下（和設計 5 相同）
    const off = (c, x, rest) => { const d = c === 'a' ? -x : x; return {translate: d + '% 0', rotate: d * 1.146 + 'deg', ...rest}; };
    const play = (c, same) => {
      q(`.${c} .screen`).animate(same ? [off(c, 0), off(c, 0, {offset: .5}), off(c, 2.5, {offset: .7}), off(c, 0)]
        : [off(c, 130, {easing: 'cubic-bezier(.1,.6,.35,1)'}), off(c, -3, {offset: .6, easing: 'ease-in-out'}), off(c, 0)], 360);
      q(`.nums .${c} span`).animate([{scale: 1}, {scale: 1, offset: .45}, {scale: 1.06, offset: .65}, {scale: 1}], 360);
    };
    const away = () => (pinned() && !wide.matches ? q('.shell').getBoundingClientRect().top : root.parentNode.getBoundingClientRect().top + 1) - parseFloat(getComputedStyle(page).getPropertyValue('--eave')); // 離停好的位置還有多遠。多捲 1px，頁首的選單才會剛好貼齊畫面最上緣，不會留一條細縫
    const settle = (behavior = 'instant') => scrollBy({top: away(), behavior: calm.matches ? 'instant' : behavior});
    return {
      before(next, was) { // 對照從點的那張卡底下長出來
        turning = was.i >= 0 && next.i >= 0 && next.i !== was.i;
        if (was.i >= 0) { scrollTo({top: scrollY, behavior: 'instant'}); cut('old'); } // 上一次的上拉還沒跑完就先停住
        const i = next.i >= 0 ? next.i : was.i; page.classList.toggle('duel-slide', !!M.fade && next.i >= 0 && was.i >= 0); if (i < 0) return;
        page.style.setProperty('--duel-l', i * 20 + '%'); page.style.setProperty('--duel-r', (4 - i) * 20 + '%');
      },
      show({i, k}, was) {
        const open = i >= 0, old = pair, first = now.i < 0, fly = !M.fade && !!was && !calm.matches && i !== was.i; now = {i, k};
        clearTimeout(wait); rise = null; turning = false; wrap.classList.toggle('swap', fly && open); wrap.classList.toggle('fresh', first);
        wrap.classList.toggle('is-open', open); panel.hidden = !open; paint(open, was && !calm.matches); span();
        cards.forEach((c, j) => { c.setAttribute('aria-expanded', j === i); c.classList.toggle('was', j === was?.i); });
        if (!open) { pair = {}; if (was?.i >= 0) root.parentNode.scrollIntoView({behavior: 'instant'}); return; }
        wrap.style.setProperty('--cols', [0, 1, 2, 3, 4].map(j => j === i ? 'minmax(0,1fr)' : 'var(--sp)').join(' ')); wrap.style.setProperty('--at', i + 1);
        q('.stage').style.setProperty('--vt', 'duel-card-' + i);
        const m = metrics[i]; pair = {a: m.songs[k], b: foe(i, k)};
        panel.setAttribute('aria-label', m.name);
        levels.forEach((b, j) => b.setAttribute('aria-pressed', j === k));
        all('.plot text').forEach((t, j) => t.classList.toggle('on', j === i));
        q('h3').innerHTML = html.q(i, 'ask'); q('.about').textContent = m.tell;
        const top = Math.max(pair.a.v[i], pair.b.v[i]);
        for (const c of two) {
          const s = pair[c], n = q('.nums .' + c);
          n.firstChild.textContent = s.v[i].toFixed(1); n.classList.toggle('lo', s.v[i] < top); n.classList.toggle('long', s.v[i] >= 10);
          q(`.${c} .song b`).textContent = s.name; q(`.${c} .song span`).textContent = `${s.type} ${s.diff}`; q(`.${c} .song i`).textContent = s.lv;
          for (const l of 'sl') q(`.plot .${l}${c}`).setAttribute('d', shape(s.v));
          q(`.${c} .screen`).style.setProperty('--still', `url(posters/${s.clip}.jpg)`);
          if (was && !calm.matches && !fly) play(c, s === old[c]); // 換指標時整張卡在動，圓盤就不另外滾；換等級才滾
        }
        const roll = () => { wrap.classList.remove('swap'); two.forEach(c => clips[c].set(pair[c])); }; fly ? wait = setTimeout(roll, MS + 80) : roll();
        q('.plot').setAttribute('aria-label', two.map(c => `${pair[c].name}：${metrics.map((x, j) => x.name + ' ' + pair[c].v[j]).join('、')}`).join('；'));
        slide(i, first || fly ? 'instant' : 'smooth'); track();
        if (first && was) settle();
        else if (was && i !== was.i && (!M.fade || pinned())) { // 換指標：先在原地換好，再把頁面拉回看得到問句的高度。換的時候自己又滑了，就不拉
          const turn = rise = {}; if (fly) Promise.resolve(api.still?.()).then(() => { if (rise === turn) settle('smooth'); }); else settle('smooth');
        }
        cut('new');
      },
      reveal: () => turning ? null : now.i < 0 ? root.parentNode.scrollIntoView({behavior: 'instant'}) : settle(),
      // 頁首的選單和誰一樣寬、底下會經過什麼。那一排停在頁首下面時不會經過，要從對照開始算
      lane() { const box = q('.shell').getBoundingClientRect(), {left, right, width, bottom} = box, top = now.i >= 0 && pinned() ? q('.stage').getBoundingClientRect().top : box.top; return {box, beside: false, cards: [{left, right, width, top, bottom, height: bottom - top}]}; },
      unmount() { clearTimeout(wait); rise = null; for (const t of MINE) removeEventListener(t, mine); for (const n of ['old', 'new']) page.style.removeProperty('--duel-' + n); sized.disconnect(); clips.a.destroy(); clips.b.destroy(); document.removeEventListener('keydown', keys); wide.removeEventListener('change', refit); },
    };
  },
});
}
