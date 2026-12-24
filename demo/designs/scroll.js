// 設計「往下捲」：一側是不動的舞台（影片＋五邊圖），另一側的文字一路往下捲。哪一段到畫面中間，舞台就換成那個指標
DETAIL.add({
  id: 'scroll', name: '往下捲', bg: '#fff',
  css: `
/* --foot 是舞台底部讓給 demo 切換列的空間，拿掉切換列之後改成 28px */
.d-scroll{--bar:var(--eave);--foot:84px;--d:clamp(44px,min(5.6svh,5.6vw),76px);position:relative;display:grid;grid-template-columns:minmax(0,54fr) minmax(0,46fr)}
.d-scroll [hidden]{display:none}
/* 首頁融到白色之後，由白慢慢變成舞台的粉紅，分隔線也一起浮現。這一段放在 #metrics 外面，連結和網址才會對齊舞台頂端；墊在最底層，不蓋到首頁的吉祥物 */
#metrics{margin-top:calc(20svh + var(--eave))}
.d-scroll::before{content:"";position:absolute;z-index:-1;left:0;bottom:calc(100% + var(--bar) - 1px);width:54%;height:20svh;background:linear-gradient(#fff,var(--ink)) 100% 0/2px 100% no-repeat,linear-gradient(#fff,color-mix(in srgb,var(--main) 5%,#fff) 14%,color-mix(in srgb,var(--main) 22%,#fff) 32%,color-mix(in srgb,var(--main) 52%,#fff) 52%,color-mix(in srgb,var(--main) 82%,#fff) 74%,color-mix(in srgb,var(--main) 96%,#fff) 90%,var(--main))}
.d-scroll .side{position:sticky;top:var(--bar);z-index:1;height:calc(100svh - var(--bar));background:var(--main);border-right:2px solid var(--ink)}
.d-scroll .side::before{content:"";position:absolute;inset:auto -2px calc(100% - 1px) 0;height:calc(var(--bar) + 1px);border-right:inherit;background:inherit} /* 舞台的底色一路鋪到畫面最上緣，選單放在上面，文字也不會從舞台上方再冒出來 */
.d-scroll .side :focus-visible{outline-color:var(--ink)}
.d-scroll .stage{height:100%;padding:28px calc(var(--d) / 2 + 26px) var(--foot) clamp(28px,2.6vw,64px);container:scroll-stage/size}
/* 影片和五邊圖斜著放，圓和五邊形的空角互相讓位，兩個都比左右並排大。--u 是舞台的單位，整個舞台跟著它縮放 */
.d-scroll .scene{--u:min(100cqw / 74,100cqh / 76);--R:calc(var(--u) * 16);--fs:max(14px,var(--u) * 1.9);position:relative;height:100%}
.d-scroll .disc{position:absolute;left:0;top:0;width:calc(var(--u) * 46);aspect-ratio:1;border-radius:50%;overflow:hidden;background:var(--ink);border:max(7px,var(--u) * 1.06) solid var(--ink);container-type:inline-size}
.d-scroll .reel,.d-scroll .film,.d-scroll .film>*{position:absolute;inset:0;width:100%;height:100%}
.d-scroll .film>*{object-fit:cover}
/* 換片用的大 tap：從一個點放大到整個穿過盤面 */
.d-scroll .hoop{position:absolute;width:260%;aspect-ratio:1;border-radius:50%;translate:-50% -50%;scale:0;border:22cqw solid var(--main);box-shadow:0 0 0 3cqw #fff,inset 0 0 0 3cqw #fff}
.d-scroll .stage .btn{position:absolute;left:0;top:calc(var(--u) * 46 - 44px)}
.d-scroll .cap{position:absolute;left:0;top:calc(var(--u) * 48);width:calc(var(--u) * 28.4);font-family:var(--font);line-height:1.35}
.d-scroll .cap b{display:block;font:var(--bold) calc(var(--u) * 5)/1.25 var(--head)}
.d-scroll .cap span{display:block;text-wrap:balance;font-weight:var(--bold);font-size:max(16px,var(--u) * 2.1)}
.d-scroll .cap small{font-size:max(14px,var(--u) * 1.6)}
/* 五邊圖：框剛好是五邊形本身，角上的字往外放 */
.d-scroll .plot{position:absolute;right:calc(var(--u) * 9);bottom:max(var(--u) * 11.2,var(--fs) * 5.3 + 12px);width:calc(var(--R) * 1.902);height:calc(var(--R) * 1.809)}
.d-scroll .plot svg{width:100%;height:100%;overflow:visible}
.d-scroll .ghost{opacity:0}
.d-scroll .ghost.show{opacity:1}
.d-scroll .plot ul{margin:0;padding:0;list-style:none;font:var(--bold) var(--fs)/1.15 var(--head)}
.d-scroll .plot li{position:absolute;padding:.3em .5em;border-radius:calc(var(--fs) * .7);text-align:center;white-space:nowrap}
.d-scroll .plot b{display:block;font:var(--numw) 1.2em/1.15 var(--num)}
.d-scroll .plot li:nth-child(1){left:50%;bottom:100%;translate:-50% -4px;transform-origin:50% 100%}
.d-scroll .plot li:nth-child(2){left:100%;top:38.2%;translate:calc(var(--R) * .08) 0;transform-origin:0 0}
.d-scroll .plot li:nth-child(3){left:80.9%;top:100%;translate:-50% 5px;transform-origin:50% 0}
.d-scroll .plot li:nth-child(4){left:19.1%;top:100%;translate:-50% 5px;transform-origin:50% 0}
.d-scroll .plot li:nth-child(5){right:100%;top:38.2%;translate:calc(var(--R) * -.08) 0;transform-origin:100% 0}
.d-scroll .plot .on{background:var(--ink);color:#fff;scale:1.2}
.d-scroll .stage .key{position:absolute;right:0;bottom:0;font-size:max(14px,var(--u) * 1.6);color:var(--ink);white-space:nowrap}
.d-scroll .stage .key::before{border-color:var(--ink)}
/* 章節導覽：五站排在舞台和文字的交界線上 */
.d-scroll .rail{position:absolute;left:calc(100% + 1px - var(--d) / 2);top:0;bottom:var(--foot);display:flex;flex-direction:column;justify-content:center;gap:clamp(5px,3svh,44px)}
.d-scroll .rail a{flex:none;display:flex;align-items:center;gap:10px;border-radius:99px;color:var(--ink);text-decoration:none;font:var(--w) max(14px,var(--d) * .27)/1.1 var(--head)}
.d-scroll .rail i{flex:none;width:var(--d);height:var(--d);border-radius:50%;overflow:hidden;background:var(--tint);border:2px solid var(--ink)}
.d-scroll .rail svg{width:100%;height:100%}
.d-scroll .rail span{flex:none;writing-mode:vertical-rl;letter-spacing:.08em}
.d-scroll .rail a:hover i{background:var(--tint-2);scale:1.15}
.d-scroll .rail [aria-current]{font-weight:var(--bold)}
.d-scroll .rail [aria-current] i,.d-scroll .rail [aria-current]:hover i{--n1:#fff;--n2:#fff;--rim:var(--ink);background:var(--ink);scale:1.15}
/* 文字：一段是一個指標，至少和舞台一樣高。--t 是文字這一側的單位 */
.d-scroll .col{padding:0 clamp(20px,4vw,120px) 0 clamp(66px,6.4vw,150px);container:scroll-col/inline-size}
.d-scroll article{--t:min(100cqi / 53,1.05svh,14px);min-height:calc(100svh - var(--bar));padding-block:calc(var(--t) * 4) calc(var(--t) * 7)}
.d-scroll .face{display:flex;align-items:center;gap:calc(var(--t) * 3);width:fit-content}
.d-scroll .face i{flex:none;width:calc(var(--t) * 23);height:calc(var(--t) * 23);border-radius:50%;overflow:hidden;background:var(--tint);border:2px solid var(--ink)}
.d-scroll .face svg{width:100%;height:100%}
.d-scroll h2{font-size:calc(var(--t) * 12.4);line-height:1.1;white-space:nowrap}
.d-scroll h3{margin-top:calc(var(--t) * 2.2);font-size:clamp(24px,var(--t) * 3.5,48px)}
.d-scroll .def{margin-top:calc(var(--t) * 1.4);font-size:clamp(17px,var(--t) * 1.9,25px)}
.d-scroll .high{font-size:clamp(17px,var(--t) * 1.9,25px);color:var(--main-ink)}
.d-scroll .tale{margin-top:calc(var(--t) * 1.8);color:var(--soft);font-size:clamp(16px,var(--t) * 1.7,22px);line-height:1.65}
.d-scroll .tale p+p{margin-top:.4em}
.d-scroll .songs{margin-top:calc(var(--t) * 2.2)}
.d-scroll .songs button:hover:not([aria-pressed=true]) i{background:var(--sub)}
.d-scroll .songs button{font-size:clamp(16px,var(--t) * 1.55,21px);scroll-margin:90px 0}
.d-scroll .songs small{font-size:max(14px,.8em)}
@container scroll-col (max-width:420px){
  .d-scroll .songs button{grid-template-columns:minmax(54px,auto) minmax(0,1fr);row-gap:0}
  .d-scroll .songs i{grid-row:span 2}
  .d-scroll .songs span{align-self:end}
  .d-scroll .songs small{align-self:start}
}
/* 舞台很寬或很矮：左右並排，角上的字收成一行，五邊形才放得大 */
@container scroll-stage (min-aspect-ratio:13/10) or (max-height:300px){
  .d-scroll .scene{--u:min(100cqw / 76,(100cqh - 88px) / 36.4);--R:calc(var(--u) * 13.8);max-width:max(340px,var(--u) * 88);margin-inline:auto}
  .d-scroll .disc{width:calc(var(--u) * 35.4);top:calc(var(--u) * .5)}
  .d-scroll .plot{right:calc(var(--u) * 19 - var(--R) * .951);bottom:auto;top:calc(var(--fs) * 1.2 + 12px)}
  .d-scroll .plot li{display:flex;gap:.3em;align-items:baseline;padding:.1em .34em}
  .d-scroll .plot .on{scale:1.12}
  .d-scroll .plot li:nth-child(2),.d-scroll .plot li:nth-child(5){flex-direction:column;align-items:center;gap:0;left:100%;right:auto;top:auto;bottom:61.8%;translate:-32% calc(var(--R) * -.11);transform-origin:50% 100%}
  .d-scroll .plot li:nth-child(5){left:0;translate:-68% calc(var(--R) * -.11)}
  .d-scroll .plot li:nth-child(3){translate:-38% 5px}
  .d-scroll .plot li:nth-child(4){translate:-62% 5px}
  .d-scroll .stage .btn{top:auto;bottom:24px}
  .d-scroll .cap{left:84px;top:auto;bottom:26px;width:auto;line-height:1.3}
  .d-scroll .cap b{display:none}
}
/* 小手機：字不能再小，改讓盤面縮一點；歌名折成兩行時沒位置放難度，下面的清單裡有 */
@container scroll-stage (max-width:325px){.d-scroll .disc{width:calc(var(--u) * 33)}.d-scroll .cap{bottom:22px}.d-scroll .cap small{display:none}}
@media(max-height:500px){.d-scroll{--foot:68px}.d-scroll .stage{padding-top:8px}.d-scroll .rail{gap:0;justify-content:space-evenly}}
/* 直的手機和平板：舞台固定在上方，文字從下面捲上來 */
@media(orientation:portrait){
  .d-scroll{--h:min(45svh,48.7vw + 136px);--d:min(6vw + 17px,76px);--pad:clamp(16px,4vw,48px);display:block}
  .d-scroll::before{width:100%;background-size:0,auto}
  .d-scroll .side{height:var(--h);border-right:0;border-bottom:2px solid var(--ink)}
  .d-scroll .side::before{right:0}
  .d-scroll .stage{height:calc(100% - max(44px,var(--d)) - 10px);padding:8px var(--pad) 2px}
  .d-scroll .rail{left:var(--pad);right:var(--pad);top:auto;bottom:6px;flex-direction:row;justify-content:space-between;gap:0}
  .d-scroll .rail a{gap:6px;min-height:44px}
  .d-scroll .col{padding-inline:var(--pad)}
  .d-scroll article{--t:min(100cqi / 53,.85svh,14px);min-height:0;scroll-margin-top:calc(var(--h) - var(--roof) + var(--bar));padding-block:32px 56px}
  .d-scroll .songs button{scroll-margin-top:calc(var(--h) + 20px)}
}
@media(prefers-reduced-motion:no-preference){
  .d-scroll .shape,.d-scroll .ghost{transition:d .3s cubic-bezier(.3,0,.1,1),opacity .15s}
  .d-scroll .tip,.d-scroll .tip g{transition:transform .3s cubic-bezier(.3,0,.1,1)}
  .d-scroll .plot li{transition:scale .3s cubic-bezier(.3,1.5,.5,1)}
  .d-scroll .rail i{transition:scale .25s cubic-bezier(.3,1.6,.5,1)}
}`,
  mount(root, api) {
    const {metrics, art, html, corner, shape, player, go, calm} = api;
    const ring = k => metrics.map((_, i) => corner(i, 100 * k).join()).join(' '), flat = shape([5, 5, 5, 5, 5]);
    root.innerHTML = `
      <div class="side">
        <nav class="rail" aria-label="五個指標">${metrics.map((m, i) => `<a class="note-host" href="#${m.slug}"><i>${art(i, 'square')}</i><span>${m.name}</span></a>`).join('')}</nav>
        <div class="stage"><div class="scene">
          <div class="disc">${'<div class="reel" hidden><div class="film"><img alt=""><video width="720" height="720" muted loop playsinline preload="none"></video></div><div class="hoop"></div></div>'.repeat(3)}</div>
          <button class="btn alt sm" type="button">暫停</button>
          <p class="cap"><b></b><span></span><small></small></p>
          <div class="plot"><svg viewBox="-95.1 -100 190.2 180.9" role="img">
            <polygon points="${ring(1)}" fill="var(--face)" stroke="#1C1D20" stroke-width="5" stroke-linejoin="round"/>
            <path d="${metrics.map((_, i) => 'M0 0L' + corner(i, 97).join(' ')).join('')}" stroke="#D2DEEC" stroke-width="1.5"/>
            <path class="shape" d="${flat}" fill="var(--main)" stroke="#1C1D20" stroke-width="3.5" stroke-linejoin="round"/>
            <polygon points="${ring(.5)}" fill="none" stroke="#1C1D20" stroke-width="2" stroke-dasharray="5 4"/>
            <path class="ghost" d="${flat}" fill="none" stroke="var(--sub)" stroke-width="5" stroke-linejoin="round"/>
            <g class="tip"><g><circle r="9.5" fill="#fff"/><circle r="6.4" fill="none" stroke="var(--main)" stroke-width="4"/><circle r="1.8" fill="var(--main)"/></g></g>
          </svg><ul aria-hidden="true">${metrics.map(m => `<li>${m.name}<b></b></li>`).join('')}</ul></div>
          ${html.average}
        </div></div>
      </div>
      <div class="col">${metrics.map((m, i) => `
        <article id="${m.slug}" aria-labelledby="name-${m.slug}">
          <div class="face note-host"><i>${art(i, 'square')}</i><h2 id="name-${m.slug}">${m.name}</h2></div>
          <h3>${html.q(i)}</h3><p class="def">${m.def}</p><p class="high">${m.high}</p>
          <div class="tale">${html.story(i)}</div>
          <div class="songs" role="group" aria-label="示範曲">${html.songs(i, -1)}</div>
        </article>`).join('')}</div>`;
    const q = s => root.querySelector(s), all = s => [...root.querySelectorAll(s)];
    const links = all('.rail a'), parts = all('article'), faces = all('.face'), marks = all('.plot li'), tip = q('.tip'), ghost = q('.ghost');

    /* 影片：三層輪流用。換片時拿最底下那層放到最上面，從這個指標的方向開一個圓；舊的在下面照常播，完全蓋住才停 */
    const reels = all('.reel').map(el => ({el, film: el.firstChild, hoop: el.lastChild, clip: player(el.querySelector('video')), wave: []}));
    // 暫停鈕交給一個不放影片的 player：每個 player 都會自己切換一次暫停，同一顆按鈕給兩層就互相抵消了
    const knob = player(document.createElement('video'), q('.stage .btn'));
    // 海報圖留在手上：被瀏覽器回收的話，換片就得再等一次伺服器
    const stills = {}, still = s => stills[s.clip] ??= Object.assign(new Image(), {src: `posters/${s.clip}.jpg`, alt: ''});
    // 一顆大 tap 從這個指標在五邊圖上的方向放大，穿過整個盤面
    const opt = {duration: 300, easing: 'cubic-bezier(.45,.05,.55,.95)'}, spot = i => corner(i, 50).map(n => 50 + n + '%');
    const pass = (r, i) => { [r.hoop.style.left, r.hoop.style.top] = spot(i); return r.hoop.animate({scale: [0, 1]}, opt); };
    let song = null;
    async function cut(s, i) {
      const first = !song, img = still(s).cloneNode(); song = s;
      await img.decode().catch(() => {});
      if (song !== s) return; // 等圖的時候又換了一首
      const r = reels.shift(); reels.push(r); reels[0].wave.forEach(a => a.finish());
      reels.forEach((x, n) => { x.el.style.zIndex = n; });
      r.film.firstChild.replaceWith(img); r.el.hidden = false; r.clip.set(s);
      const rest = () => reels.slice(0, reels.indexOf(r)).forEach(x => { x.el.hidden = true; });
      if (first || calm.matches) return rest();
      const at = spot(i).join(' ');
      r.wave = [r.film.animate({clipPath: [`circle(0% at ${at})`, `circle(116% at ${at})`]}, opt), pass(r, i)];
      r.wave[0].finished.then(rest, () => {});
    }

    // 游標移到示範曲上時，先用藍線從現在的形狀拉出那首歌的形狀；離開就收回去
    const aim = s => { ghost.setAttribute('d', shape((s || song).v)); ghost.classList.toggle('show', !!s && s !== song); };

    let turn = 0, last = 0;
    const draw = (s, i) => {
      q('.shape').setAttribute('d', shape(s.v)); aim();
      q('.plot svg').setAttribute('aria-label', metrics.map((m, j) => m.name + ' ' + s.v[j]).join('、'));
      marks.forEach((li, j) => { li.classList.toggle('on', j === i); li.lastChild.textContent = s.v[j].toFixed(1); });
      // 走近的那一邊：從刷鍵回到擊速是再往前一格，不是倒轉四格
      turn += ((72 * (i - last) + 540) % 360) - 180; last = i;
      tip.style.transform = `rotate(${turn}deg)`; tip.firstChild.style.transform = `translateY(${-Math.min(s.v[i], 10) * 10}px)`;
    };

    // 第一次看到舞台：大 tap 穿過盤面，形狀從平均值長出來。海報圖很小，這時一起留好，之後換片不用等；影片還是輪到才載入
    const seen = new IntersectionObserver(es => {
      if (!es.at(-1).isIntersecting) return;
      seen.disconnect(); metrics.forEach(m => m.songs.forEach(still)); if (calm.matches) return;
      const grow = {duration: 500, easing: 'cubic-bezier(.2,.9,.3,1)'}, dot = tip.firstChild;
      pass(reels[2], last); q('.shape').animate({d: [flat, shape(song.v)].map(d => `path("${d}")`)}, grow); dot.animate({transform: ['translateY(-50px)', dot.style.transform]}, grow);
    }, {threshold: .6});
    seen.observe(q('.plot'));

    /* 捲到哪一段 */
    const tall = matchMedia('(orientation:portrait)'); // 舞台在上面，看文字的地方偏下
    const past = [];
    let want = 0, timer, y = 0, io;
    // 捲得很快時先不換，等慢下來才換最後停的那一段，中間經過的影片都不載入
    const settle = () => {
      const d = Math.abs(scrollY - y); y = scrollY;
      if (d > innerHeight * .15) timer = setTimeout(settle, 100);
      else if (want !== Math.max(0, api.state.i)) go({i: want}, {to: 'replace', fade: false});
    };
    const watch = () => {
      io?.disconnect();
      // 看的是「已經捲過中線的最後一段」，一口氣跳過好幾段也不會漏
      io = new IntersectionObserver(es => {
        es.forEach(e => { past[parts.indexOf(e.target)] = e.isIntersecting; });
        want = Math.max(0, past.lastIndexOf(true)); y = scrollY; clearTimeout(timer); timer = setTimeout(settle, 100);
      }, {root: document, rootMargin: `99999px 0px -${tall.matches ? 32 : 42}%`});
      parts.forEach(p => io.observe(p));
    };
    watch(); tall.addEventListener('change', watch);

    q('.rail').addEventListener('click', e => { const i = links.indexOf(e.target.closest('a')); if (i < 0) return; e.preventDefault(); go({i}, {fade: false}); parts[i].scrollIntoView(); });
    // 上一頁、下一頁：搶在共用的處理之前先換好。整頁過場會讓正在換片的舞台停格，捲動位置瀏覽器自己會還原
    const back = () => { const i = links.findIndex(a => a.hash === location.hash); if (i >= 0 || /^(#metrics)?$/.test(location.hash)) go({i}, {to: '', fade: false}); };
    addEventListener('popstate', back, true);
    parts.forEach((p, i) => {
      const list = p.querySelector('.songs'), at = e => { const b = e.target.closest('button'); return b && +b.dataset.k; };
      list.addEventListener('click', e => { const k = at(e); if (k !== null) go({i, k}, {to: 'replace', fade: false}); });
      list.addEventListener('pointerover', e => { const k = at(e); if (k !== null && e.pointerType === 'mouse') aim(metrics[i].songs[k]); });
      list.addEventListener('focusin', e => { if (e.target.matches(':focus-visible')) aim(metrics[i].songs[at(e)]); });
      for (const t of ['pointerleave', 'focusout']) list.addEventListener(t, () => aim());
    });

    return {
      show(state, was) {
        const i = Math.max(0, state.i), s = metrics[i].songs[state.k];
        links.forEach((a, j) => j === i ? a.setAttribute('aria-current', 'true') : a.removeAttribute('aria-current'));
        parts.forEach((p, j) => p.querySelectorAll('.songs button').forEach((b, k) => b.setAttribute('aria-pressed', j === i && k === state.k)));
        q('.cap b').textContent = metrics[i].name; q('.cap span').textContent = s.name; q('.cap small').textContent = `${s.type} ${s.diff} ${s.lv}`;
        if (s !== song) cut(s, i);
        draw(s, i);
        if (was && Math.max(0, was.i) !== i) { art.play(faces[i]); art.play(links[i]); }
      },
      reveal(i) { parts[i].scrollIntoView({behavior: 'instant'}); },
      unmount() { io.disconnect(); seen.disconnect(); clearTimeout(timer); tall.removeEventListener('change', watch); removeEventListener('popstate', back, true); knob.destroy(); reels.forEach(r => r.clip.destroy()); },
    };
  },
});
