// 設計「兩張對照」：同一個等級的兩張譜並排播放，左邊是這個指標的示範曲，右邊是這個指標最低的那一首
DETAIL.add({
  id: 'versus', name: '兩張對照', bg: '#fff',
  css: `
/* --d 是圓盤的直徑、--u 是正中間那一欄的比例尺，舞台上的東西都照它們放大縮小 */
.d-versus{--d:min(42vw,27svh);--u:min(100vw - 12px,460px);--num-size:min(17.5vw,9svh);overflow-x:clip;padding-block:clamp(14px,2.4svh,34px) clamp(56px,7vw,92px)}
.d-versus .ask{display:flex;flex-wrap:wrap;align-items:center;justify-content:center;gap:10px 18px;margin-bottom:clamp(14px,2.2svh,30px);text-align:center}
.d-versus .pill{margin:0;padding:6px 26px;font-size:clamp(20px,2.2vw,36px)}
.d-versus h3{flex:0 0 100%;align-content:center;font-size:clamp(24px,2.6vw,46px)}
.d-versus .stage{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));border-block:2px solid var(--ink)}

/* 兩邊的陣地。左邊的圓盤擺高、右邊擺低，歌名補在空出來的那一頭 */
.d-versus .side{grid-row:1}
.d-versus .a.side{background:var(--main);border-right:1px solid var(--ink)}
.d-versus .b.side{grid-column:2;background:var(--sub);border-left:1px solid var(--ink)}
.d-versus .hold{display:grid;justify-items:center;gap:calc(var(--d) * .1);height:100%;padding:calc(var(--d) * .09) 6px}
.d-versus .a .hold{grid-template-rows:auto 1fr;padding-bottom:0}
.d-versus .b .hold{grid-template-rows:1fr auto;padding-top:0}
.d-versus .b .song{order:-1}
/* 圓盤底下的凹槽：圓盤還沒滾到、或是退後的時候看得到 */
.d-versus .slot{border-radius:50%}
.d-versus .a .slot{background:color-mix(in srgb,var(--main) 78%,var(--ink))}.d-versus .b .slot{background:color-mix(in srgb,var(--sub) 78%,var(--ink))}
.d-versus .screen{width:var(--d);margin:0;border-radius:50%;background:var(--ink)}
.d-versus .screen video{position:relative;border:0;padding:calc(var(--d) * .024);background:none}
.d-versus .song{font-family:var(--font);align-self:center;display:grid;align-content:center;gap:4px;min-height:70px;text-align:center}
.d-versus .song b{font:var(--bold) clamp(16px,calc(var(--d) * .072),46px)/1.3 var(--head);text-wrap:balance;word-break:auto-phrase;line-break:strict}
.d-versus .song small{display:flex;align-items:center;justify-content:center;gap:.4em;font-size:clamp(14px,calc(var(--d) * .036),22px);line-height:1.4;white-space:nowrap}
.d-versus .song i{padding:0 .5em;border-radius:99px;background:var(--ink);color:#fff;font:var(--numw) 1.1em/1.5 var(--num)}
.d-versus .mark{flex:none;width:1.15em;fill:none;stroke:var(--ink);stroke-width:5}
/* 圓盤外圍的八顆按鍵，和機台一樣。影片一路亮到邊緣，所以按鍵放在影片外面 */
.d-versus .pads{position:absolute;inset:0;overflow:visible;fill:var(--white);stroke:var(--ink);stroke-width:2;stroke-linejoin:round}
.d-versus .pads path{vector-effect:non-scaling-stroke}
/* 影片還沒載到時，底下是一張空的盤面：判定線和八個點就在影片裡的位置，滾進來才看得出在轉，影片到了也不會跳 */
.d-versus .dial{fill:none;stroke:var(--white);stroke-width:.7}
.d-versus .dial+.dial{stroke-width:2.1;stroke-linecap:round;stroke-dasharray:.01 .99;stroke-dashoffset:.5}

/* 正中間：分數站在自己的陣地上，底下是推來推去的前線。往外多疊 1px，相鄰的同色才不會露出縫 */
.d-versus .mid{grid-area:2/1/auto/-1;display:grid;grid-template-rows:auto auto 1fr;margin-top:-1px}
.d-versus .nums{position:relative;display:flex;align-items:baseline;padding-block:.2em .06em;background:var(--sub);font:var(--numw) var(--num-size)/1 var(--num)}
.d-versus .nums::before,.d-versus .field::before{content:"";position:absolute;inset:0 calc(50% - 1px) 0 0;background:var(--main);border-right:2px solid var(--ink)}
.d-versus .nums b{position:relative;display:flex;justify-content:center;flex:1;width:0}
.d-versus .nums span{flex:none;transform-origin:50% 90%}
.d-versus .nums .lo{font-size:.72em}
.d-versus .field{position:relative;height:calc(var(--u) * .13);margin-top:-1px;background:var(--sub)}
.d-versus .field::before{border:0}
/* 橫的那一段由方框自己的上緣決定，才會對齊像素；多邊形往上多留 4px，只負責切左右 */
.d-versus .field i{position:absolute;inset:0;background:var(--ink);clip-path:polygon(calc(50% - 1px) 4px,calc(50% - 1px) -4px,var(--p) -4px,var(--p) 0,var(--q) 100%,30% 100%,30% 4px)}
.d-versus .field i+i{top:2px;background:var(--main);clip-path:polygon(0 4px,0 -4px,calc(var(--p) - var(--f)) -4px,calc(var(--p) - var(--f)) 0,calc(var(--q) - var(--e)) 100%,0 100%,0 4px)}
.d-versus .field::after{content:"";position:absolute;left:calc(50% - 1.5px);inset-block:2px -10px;border-left:3px dashed var(--ink)}
.d-versus .panel{display:grid;justify-items:center;align-content:center;padding-block:14px 20px;border-top:2px solid var(--ink);background:var(--white)}
.d-versus .key{margin-bottom:6px;font-size:clamp(15px,calc(var(--u) * .034),24px)}.d-versus .key::before{border-color:var(--ink)}

/* 五邊圖的五個角就是五個指標的按鈕 */
.d-versus .hub{position:relative;width:min(100%,calc(var(--u) * .95));height:calc(var(--u) * .82)}
.d-versus .plot{position:absolute;left:50%;top:calc(var(--u) * .495);width:calc(var(--u) * .572);translate:-50% -50%;overflow:visible}
.d-versus .plot *{stroke-linejoin:round;vector-effect:non-scaling-stroke}
.d-versus .plot text{display:none;fill:var(--ink);font:var(--bold) 17px/1 var(--head);text-anchor:middle}
.d-versus .rim{fill:var(--tint);stroke:var(--ink);stroke-width:2}
.d-versus .spoke{stroke:var(--line);stroke-width:2;fill:none}
.d-versus .spoke.on{stroke:var(--ink);stroke-width:2.5}
.d-versus .avg{fill:none;stroke:var(--ink);stroke-width:2.5;stroke-dasharray:6 5}
.d-versus .fa{fill:var(--main)}.d-versus .fb{fill:var(--sub)}.d-versus .fc{fill:var(--white)}
.d-versus .edge{fill:none;stroke:var(--ink);stroke-width:2.5}
.d-versus .dot{stroke:var(--ink);stroke-width:2.5}.d-versus .dot>*{scale:.62}.d-versus .dot.on>*{scale:1.25}
.d-versus .metrics button{position:absolute;display:grid;justify-items:center;gap:2px;width:calc(var(--u) * .17);padding:0;border:0;background:none;color:var(--ink);font:var(--bold) clamp(16px,calc(var(--u) * .042),30px)/1.25 var(--head);white-space:nowrap;cursor:pointer}
.d-versus .metrics i{width:calc(var(--u) * .15);aspect-ratio:1;border:2px solid var(--ink);border-radius:50%;background:var(--white);overflow:hidden}
.d-versus .metrics svg{width:100%;height:100%}
.d-versus .metrics button:hover i{background:var(--tint-2)}
.d-versus .metrics button[aria-pressed=true] i{background:var(--ink);--rim:var(--ink)}
.d-versus .metrics button:focus-visible{outline:0}.d-versus .metrics button:focus-visible i{outline:3px solid var(--focus);outline-offset:3px}
.d-versus .metrics button:nth-child(1){left:50%;top:0;translate:-50% 0}
.d-versus .metrics button:nth-child(2){right:3%;top:37%}
.d-versus .metrics button:nth-child(3){right:14%;bottom:0}
.d-versus .metrics button:nth-child(4){left:14%;bottom:0}
.d-versus .metrics button:nth-child(5){left:3%;top:37%}
.d-versus .ctrl{display:flex;justify-content:center;gap:calc(var(--u) * .045);margin-top:14px}
.d-versus .lv{display:flex;gap:8px}
.d-versus .ctrl button{min-height:max(44px,calc(var(--u) * .098));font-size:clamp(16px,calc(var(--u) * .036),24px)}
.d-versus .lv button{min-width:max(60px,calc(var(--u) * .135));padding:0 10px;font:var(--numw) clamp(20px,calc(var(--u) * .045),32px)/1 var(--num)}
.d-versus .lv [aria-pressed=true]{background:var(--ink);color:#fff}

.d-versus .more{display:grid;gap:8px clamp(32px,5vw,90px);margin-top:clamp(22px,2.6vw,48px);font-size:clamp(16px,1.15vw,22px)}
.d-versus .def{font-size:1.2em;line-height:1.55}
.d-versus .high{margin-top:8px;color:var(--soft)}
.d-versus summary{font-size:max(18px,1em)}

/* 直放的手機：問句有一行也有兩行，先留好兩行，換指標時底下才不會跳 */
@media(max-width:560px){.d-versus h3{min-height:2lh}}
/* 橫的畫面：陣地在兩側，前線和五邊圖夾在中間 */
@media(min-width:1000px) and (min-aspect-ratio:11/10),(max-height:560px) and (min-aspect-ratio:11/10){
  .d-versus{--d:min(29.4vw,49svh,690px);--u:min(31.5vw,49svh,690px);--num-size:calc(var(--u) * .215)}
  .d-versus h3{flex:none}
  .d-versus .stage{grid-template-columns:minmax(0,1fr) calc(var(--u) * .95) minmax(0,1fr)}
  .d-versus .a.side,.d-versus .b.side{border:0}.d-versus .b.side{grid-column:3}
  .d-versus .hold{gap:calc(var(--d) * .05)}
  .d-versus .mid{grid-area:1/2;margin:0}
  .d-versus .nums,.d-versus .field{margin-inline:-1px}
  /* 分數貼著中線往外長，位數多的可以伸進旁邊的陣地 */
  .d-versus .nums{padding-block:.1em .02em}
  .d-versus .nums .a{justify-content:flex-end;padding-right:.16em}.d-versus .nums .b{justify-content:flex-start;padding-left:.16em}
  .d-versus .nums .a span{transform-origin:100% 90%}.d-versus .nums .b span{transform-origin:0 90%}
  .d-versus .field{height:calc(var(--u) * .16)}
  .d-versus .panel{padding-block:12px 14px;border-inline:2px solid var(--ink)}
  .d-versus .more{grid-template-columns:repeat(2,minmax(0,1fr))}
}
/* 橫放的手機：選單搬到最上面；中間那一欄往下捲時，兩邊的圓盤留在畫面裡 */
@media(max-height:560px) and (min-aspect-ratio:11/10){
  .d-versus{--d:min(25vw,51svh);--u:330px;--num-size:54px;padding-top:6px}
  .d-versus .ask{margin-bottom:6px}.d-versus .pill{padding:2px 16px}.d-versus h3{font-size:22px}
  .d-versus .hold{position:sticky;top:var(--eave);height:auto;gap:14px;padding:16px 4px 6px}
  .d-versus .b .hold{padding:6px 4px 16px}
  .d-versus .song{min-height:0}
  .d-versus .mid{position:relative;padding-top:78px}
  .d-versus .hub{position:static;order:1;height:auto}
  .d-versus .metrics{position:absolute;inset:0 0 auto;display:flex;justify-content:space-between;height:79px;padding:7px 6px 0;border:solid var(--ink);border-width:0 2px 2px;background:var(--white)}
  .d-versus .metrics button:nth-child(n){position:static;translate:none;width:54px;font-size:15px}
  .d-versus .metrics i{width:46px}
  .d-versus .panel{padding-top:8px}
  .d-versus .key{margin:0;font-size:14px}
  .d-versus .ctrl{margin-top:6px}
  .d-versus .plot{position:static;translate:none;margin:32px auto 26px}.d-versus .plot text{display:block}
  .d-versus .more{grid-template-columns:minmax(0,1fr)}
}
@media(prefers-reduced-motion:no-preference){
  .d-versus .field i{transition:clip-path .32s cubic-bezier(.45,.1,.2,1.35)}
  .d-versus .s{transition:d .32s cubic-bezier(.45,.1,.2,1.2),fill .15s}
  .d-versus .dot{transition:transform .32s cubic-bezier(.45,.1,.2,1.2)}
  .d-versus .screen,.d-versus .nums span{transition:scale .3s cubic-bezier(.3,1.7,.5,1)}
  .d-versus .pads path{transition:transform .24s cubic-bezier(.3,2.2,.5,1) calc(var(--j) * 28ms)}
  .d-versus .metrics i{transition:scale .2s cubic-bezier(.3,1.8,.5,1)}
  .d-versus .metrics button:hover i{scale:1.06}.d-versus .metrics button:active i{scale:.94}
}
/* 游標移到一側：那一側往前，另一側退後，五邊圖也只留那一張的形狀 */
@media(hover:hover){
  .d-versus .stage:has(.a.side:hover) .fc{fill:var(--main)}.d-versus .stage:has(.a.side:hover) .fb{fill:var(--tint)}
  .d-versus .stage:has(.b.side:hover) .fc{fill:var(--sub)}.d-versus .stage:has(.b.side:hover) .fa{fill:var(--tint)}
}
@media(hover:hover) and (prefers-reduced-motion:no-preference){
  .d-versus .side:hover .screen{scale:1.02}
  .d-versus .side:hover .pads path{transform:translate(calc(var(--x) * 1.5px),calc(var(--y) * 1.5px))}
  .d-versus .stage:has(.a.side:hover) .b .screen,.d-versus .stage:has(.b.side:hover) .a .screen{scale:.93}
  .d-versus .stage:has(.a.side:hover) .nums .a span,.d-versus .stage:has(.b.side:hover) .nums .b span{scale:1.05}
  .d-versus .stage:has(.a.side:hover) .nums .b span,.d-versus .stage:has(.b.side:hover) .nums .a span{scale:.93}
}`,
  mount(root, {metrics, art, html, corner, shape, player, go, esc, calm}) {
    // 對手：另外四個指標的第 k 首裡，這個指標分數最低的那一首，同分取前面的
    const foe = (i, k) => metrics.filter((_, j) => j !== i).map(m => m.songs[k]).reduce((low, s) => s.v[i] < low.v[i] ? s : low);
    // 兩邊除了顏色，各有一個記號：左邊圓圈，右邊菱形
    const mark = {a: '<circle r="8"/>', b: '<path d="M0-9.5L9.5 0 0 9.5-9.5 0Z"/>'}, two = ['a', 'b'];
    const polar = (deg, r) => [Math.sin(deg * Math.PI / 180) * r, -Math.cos(deg * Math.PI / 180) * r].map(n => n.toFixed(2)).join(' ');
    const pads = `<svg class="pads" viewBox="-50 -50 100 100" aria-hidden="true">${'<circle class="dial" cx="-.6" cy="-.4" r="38.3" pathLength="8"/>'.repeat(2)}${[...Array(8)].map((_, j) => { const m = 45 * j + 22.5, [x, y] = polar(m, 1).split(' '); return `<path style="--j:${j};--x:${x};--y:${y}" d="M${polar(m - 19, 49)}A49 49 0 0 1 ${polar(m + 19, 49)}L${polar(m + 19, 54.5)}A54.5 54.5 0 0 0 ${polar(m - 19, 54.5)}Z"/>`; }).join('')}</svg>`;
    const side = c => `<div class="${c} side"><div class="hold"><div class="slot"><div class="screen">${pads}<video width="720" height="720" muted loop playsinline preload="none"></video></div></div><p class="song"><b lang="ja"></b><small><svg class="mark" viewBox="-13 -13 26 26" aria-hidden="true">${mark[c]}</svg><span></span><i></i></small></p></div></div>`;
    const ring = k => metrics.map((_, i) => corner(i, 100 * k).join()).join(' ');
    const ph = s => s.match(/[^，]+，?/g).map(t => `<span class="ph">${esc(t)}</span>`).join(''); // 和問句一樣，在逗號處才斷行
    root.innerHTML = `<div class="in ask"><h2 class="pill"></h2><h3></h3></div>
      <div class="stage">${side('a')}
        <div class="mid">
          <p class="nums"><b class="a"><span></span></b><b class="b"><span></span></b></p>
          <div class="field" aria-hidden="true"><i></i><i></i></div>
          <div class="panel">${html.average}
          <div class="hub">
            <svg class="plot" viewBox="-104 -104 208 208" role="img">
              <clipPath id="versus-cut"><path class="s sa"/></clipPath>
              <polygon class="rim" points="${ring(1)}"/>
              <path class="s sa fa"/><path class="s sb fb"/><path class="s sb fc" clip-path="url(#versus-cut)"/>
              ${metrics.map((_, i) => `<path class="spoke" d="M0 0L${corner(i).join(' ')}"/>`).join('')}
              ${metrics.map((m, i) => { const [x, y] = [[0, -112], [124, -25], [66, 104], [-66, 104], [-124, -25]][i]; return `<text x="${x}" y="${y}">${m.name}</text>`; }).join('')}
              <polygon class="avg" points="${ring(.5)}"/>
              <path class="s sa edge"/><path class="s sb edge"/>
              ${two.map(c => metrics.map(() => `<g class="dot f${c}" data-c="${c}">${c === 'a' ? '<circle r="5"/>' : '<path d="M0-6.5L6.5 0 0 6.5-6.5 0Z"/>'}</g>`).join('')).join('')}
            </svg>
            <div class="metrics" role="group" aria-label="五個指標">${metrics.map((m, i) => `<button class="note-host" type="button"><i>${art(i, 'square')}</i>${m.name}</button>`).join('')}</div>
          </div>
          <div class="ctrl"><div class="lv" role="group" aria-label="等級">${metrics[0].songs.map(s => `<button class="btn alt sm" type="button">${s.lv}</button>`).join('')}</div><button class="btn alt sm pause" type="button">暫停</button></div>
          </div>
        </div>
      ${side('b')}</div>
      <div class="in more"><div><p class="def"></p><p class="high"></p></div><details><summary>這個指標想解決什麼</summary><div class="story"></div></details></div>`;
    const q = s => root.querySelector(s), all = s => [...root.querySelectorAll(s)];
    const picks = all('.metrics button'), levels = all('.lv button'), field = q('.field');
    const clips = {a: player(q('.a video'), q('.pause')), b: player(q('.b video'))};
    let now, pair = {};
    // 等級是使用者選的條件，換指標時留著
    picks.forEach((b, i) => b.addEventListener('click', () => go({i, k: now.k}, {fade: false})));
    levels.forEach((b, k) => b.addEventListener('click', () => go({i: now.i, k}, {fade: false})));

    // 圓盤離定位 x%（往自己那一側）。轉的角度跟著走的距離，看起來才有重量
    const off = (c, x, rest) => { const d = c === 'a' ? -x : x; return {translate: d + '% 0', rotate: d * 1.146 + 'deg', ...rest}; };
    const moves = {
      // 換歌：從自己那一側滾進來，過頭一點再坐回去
      roll: c => [off(c, 130, {easing: 'cubic-bezier(.1,.6,.35,1)'}), off(c, -3, {offset: .6, easing: 'ease-in-out'}), off(c, 0)],
      // 還是同一張譜：留在原地，被對面撞得晃一下
      shake: c => [off(c, 0), off(c, 0, {offset: .5}), off(c, 2.5, {offset: .7}), off(c, 0)],
      // 第一次捲到：先退後再對撞
      charge: c => [off(c, 0, {easing: 'ease-out'}), off(c, 14, {offset: .42, easing: 'cubic-bezier(.6,0,.9,.6)'}), off(c, -3, {offset: .64, easing: 'ease-in-out'}), off(c, 0)],
    };
    const play = (c, how) => {
      const run = (s, frames) => q(s).animate(frames, 320);
      run(`.${c} .screen`, moves[how](c));
      if (how !== 'shake') run(`.${c} .pads`, [{scale: 1}, {scale: 1, offset: .56, easing: 'ease-out'}, {scale: 1.05, offset: .74}, {scale: 1}]);
      run(`.nums .${c} span`, [{scale: 1}, {scale: 1, offset: .45}, {scale: 1.05, offset: .65}, {scale: 1}]);
    };
    const seen = new IntersectionObserver(es => {
      if (!es.at(-1).isIntersecting) return;
      seen.disconnect(); if (calm.matches) return;
      two.forEach(c => play(c, 'charge'));
      // 退後時兩邊鬆手，分界線回到平均
      [['50%', '30%'], [0, 0]].forEach(([x, y], j) => all('.field i')[j].animate({clipPath: `polygon(${x} 4px,${x} -4px,50% -4px,50% 0,50% 100%,${y} 100%,${y} 4px)`, offset: .45}, 320));
    }, {threshold: .35});
    seen.observe(q('.stage'));
    return {
      show(state, was) {
        const i = Math.max(0, state.i), k = state.k, m = metrics[i], old = pair;
        now = {i, k}; pair = {a: m.songs[k], b: foe(i, k)};
        picks.forEach((b, j) => b.setAttribute('aria-pressed', j === i));
        levels.forEach((b, j) => b.setAttribute('aria-pressed', j === k));
        all('.spoke').forEach((l, j) => l.classList.toggle('on', j === i)); all('.dot').forEach((g, j) => g.classList.toggle('on', j % 5 === i));
        q('.pill').textContent = m.name; q('h3').innerHTML = html.q(i); q('.def').innerHTML = ph(m.def); q('.high').innerHTML = ph(m.high); q('.story').innerHTML = html.story(i);
        const top = Math.max(pair.a.v[i], pair.b.v[i]);
        for (const c of two) {
          const s = pair[c], n = q('.nums .' + c);
          n.firstChild.textContent = s.v[i].toFixed(1); n.classList.toggle('lo', s.v[i] < top);
          q(`.${c} .song b`).textContent = s.name; q(`.${c} .song span`).textContent = `${s.type} ${s.diff}`; q(`.${c} .song i`).textContent = s.lv;
          all('.s' + c).forEach(p => p.setAttribute('d', shape(s.v)));
          all(`.dot[data-c=${c}]`).forEach((g, j) => { const [x, y] = corner(j, Math.min(s.v[j], 10) * 10); g.style.transform = `translate(${x}px,${y}px)`; });
          clips[c].set(s);
          if (was && !calm.matches) play(c, s === old[c] ? 'shake' : 'roll');
        }
        q('.plot').setAttribute('aria-label', two.map(c => `${pair[c].name}：${metrics.map((x, j) => x.name + ' ' + pair[c].v[j]).join('、')}`).join('；'));
        // 手臂的長度就是分數：上緣從左邊量粉紅、下緣從右邊量藍，各自走到正中間的虛線剛好是 5 分
        const {width: w, height: h} = field.getBoundingClientRect(), x = Math.min(pair.a.v[i], 10) * 10, y = 100 - Math.min(pair.b.v[i], 10) * 10, run = (x - y) / 100 * w / h, e = 2 * Math.hypot(run, 1);
        field.style.cssText = `--p:${x}%;--q:${y}%;--e:${e}px;--f:${e + 2 * run}px`; // 前線越斜，水平方向要給越寬，看起來才都是 2px
      },
      unmount() { seen.disconnect(); clips.a.destroy(); clips.b.destroy(); },
    };
  },
});
