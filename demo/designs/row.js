// 設計「按鈕列」：上面一排五顆按鈕，下面是文字｜影片｜五邊圖（使用者的第一張草圖）
DETAIL.add({
  id: 'row', name: '按鈕列', bg: '#fff',
  css: `
.d-row .in{padding-block:clamp(32px,4vw,52px) clamp(56px,7vw,92px)}
.d-row .keys{--d:clamp(84px,min(8.4vw,72px + 3vw),150px);display:grid;grid-template-columns:repeat(5,minmax(0,1fr));gap:clamp(14px,2.2vw,30px);padding-block:12px}
.d-row .keys button{position:relative;min-height:clamp(66px,6.4vw,clamp(92px,5vw,120px));border:2px solid var(--ink);border-radius:var(--r);background:var(--white);box-shadow:0 6px 0 var(--ink);color:var(--ink);font:var(--bold) clamp(20px,1.9vw,34px)/1 var(--head);padding:0 calc(var(--d) - 8px) 15px 16px;display:flex;align-items:flex-end;cursor:pointer;transition:background-color .12s;@media(prefers-reduced-motion:no-preference){transition:background-color .12s,transform .12s,box-shadow .12s}}
/* note 的圖放在一整顆圓裡，比按鈕高，疊在右側並凸出外框 */
.d-row .keys i{position:absolute;right:-8px;top:calc(50% - var(--d) / 2);width:var(--d);height:var(--d);border:2px solid var(--ink);border-radius:50%;background:var(--tint);overflow:hidden}
.d-row .keys svg{width:100%;height:100%}
.d-row .keys span{position:relative}
.d-row .keys button:hover{background:var(--tint-2)}
.d-row .keys button:active,.d-row .keys [aria-selected=true]{transform:translateY(4px);box-shadow:0 2px 0 var(--ink)}
.d-row .keys [aria-selected=true],.d-row .keys [aria-selected=true]:hover{background:var(--main)}
.d-row .keys [aria-selected=true] i{background:var(--white)}
.d-row .keys [aria-selected=true] span::after{content:"";position:absolute;left:0;right:0;bottom:-8px;border-bottom:3px solid var(--ink)}
.d-row .panel{display:grid;grid-template-columns:minmax(0,4fr) minmax(0,3.4fr) minmax(0,3.8fr);gap:20px clamp(24px,3vw,44px);margin-top:40px;align-items:center}
.d-row h3{font-size:clamp(24px,2vw,40px)}
.d-row .def{margin-top:12px;font-size:18px}
.d-row .high{color:var(--soft);font-size:16px}
.d-row .songs{margin-top:22px}
.d-row .screen{max-width:clamp(440px,22vw,560px)}
.d-row .plot{max-width:clamp(480px,23vw,580px);width:100%;margin-inline:auto}
.d-row details{grid-column:1/-1;margin-top:12px;border-top:2px solid var(--line);padding-top:12px}
@media(max-width:1060px){.d-row .panel{grid-template-columns:repeat(2,minmax(0,1fr))}.d-row .panel>:first-child{grid-column:1/-1}}
@media(max-width:820px){
  .d-row .keys{--d:clamp(min(50px,14vw),9vw,72px);padding-top:20px}
  .d-row .keys button{min-height:calc(var(--d) + 30px);justify-content:center;padding:calc(var(--d) - 10px) 0 12px}
  .d-row .keys i{right:auto;left:calc(50% - var(--d) / 2);top:-18px}
}
@media(max-width:560px){
  .d-row .keys{gap:6px}.d-row .keys button{border-radius:12px;font-size:18px;box-shadow:0 5px 0 var(--ink)}
  .d-row .panel{grid-template-columns:minmax(0,1fr);margin-top:30px}
}
/* 手機橫放：影片和五邊圖整張都要在頁首以下的一個畫面裡看得完 */
@media(max-height:480px){.d-row .screen,.d-row .plot{max-width:calc(100svh - var(--eave) - 20px)}}`,
  mount(root, {metrics, art, html, tail, morph, player, go}) {
    root.innerHTML = `<div class="in"><h2 class="pill">五個指標</h2>
      <div class="keys" role="tablist" aria-label="五個指標">${metrics.map((m, i) => `<button class="note-host" type="button" role="tab" id="tab-${m.slug}" aria-controls="panel"><i>${art(i, 'square')}</i><span>${m.name}</span></button>`).join('')}</div>
      <div class="panel" id="panel" role="tabpanel">
        <div><h3></h3><p class="def"></p><p class="high"></p><div class="songs" role="group" aria-label="示範曲"></div></div>
        ${html.screen}
        <div class="plot"><div class="chart"></div>${html.average}</div>
        <details><summary>這個指標想解決什麼</summary><div class="story"></div></details>
      </div></div>`;
    const q = s => root.querySelector(s), keys = q('.keys'), tabs = [...keys.children], list = q('.songs');
    const clip = player(q('video'), q('.screen button'));
    keys.addEventListener('click', e => { const i = tabs.indexOf(e.target.closest('button')); if (i >= 0) go({i}); });
    keys.addEventListener('keydown', e => { const c = tabs.indexOf(document.activeElement), to = {ArrowRight: (c + 1) % 5, ArrowLeft: (c + 4) % 5, Home: 0, End: 4}[e.key]; if (to === undefined) return; e.preventDefault(); tabs[c].tabIndex = -1; tabs[to].tabIndex = 0; tabs[to].focus(); });
    // 用方向鍵看過別顆、沒選就離開時，Tab 的停靠點要回到選中的那顆
    keys.addEventListener('focusout', e => { if (!keys.contains(e.relatedTarget)) tabs.forEach(t => t.tabIndex = t.getAttribute('aria-selected') === 'true' ? 0 : -1); });
    list.addEventListener('click', async e => { const b = e.target.closest('button'); if (!b) return; const k = +b.dataset.k; await go({k}); list.children[k].focus({preventScroll: true}); });
    return {
      show(state) {
        const i = Math.max(0, state.i), m = metrics[i], s = m.songs[state.k];
        tabs.forEach((t, j) => { t.setAttribute('aria-selected', j === i); t.tabIndex = j === i ? 0 : -1; });
        q('.panel').setAttribute('aria-labelledby', tabs[i].id);
        q('h3').innerHTML = html.q(i); q('.def').innerHTML = tail(m.def); q('.high').innerHTML = tail(m.high); q('.story').innerHTML = html.story(i);
        list.innerHTML = html.songs(i, state.k);
        morph(q('.chart'), s.v, {on: i});
        clip.set(s);
      },
      unmount() { clip.destroy(); },
    };
  },
});
