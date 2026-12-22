// 調整面板：按首頁左下角的「調整動畫」打開。只給 demo 用，定案後刪掉這個檔案，和 index.html 裡提到它的兩行就好。
// 打開時主題一段接一段播，不用等放置 15 秒，畫面上標出圓圈和中心線。
// 調好的值記在網址的 x、y、size、note，傳給別人打開就是同一個樣子
window.maidxDebug = ({motion, play}) => {
const ROWS = [['x', 'X 左右', 0, 100], ['y', 'Y 上下', 0, 100], ['size', '圓圈大小', 50, 300], ['note', 'note 大小', 50, 300]]; // 欄位、名稱、最小、最大，單位都是 %
const PRESETS = [['照草圖', {x: 50, y: 45, size: 170, note: 100}], ['原本', {x: 50, y: 50, size: 100, note: 100}]];
const query = new URLSearchParams(location.search), home = motion.place(), hero = document.getElementById('hero');
const fit = (k, v) => { const [, , min, max] = ROWS.find(r => r[0] === k); return Math.min(max, Math.max(min, Math.round(v))); };
let now = motion.place(Object.fromEntries(ROWS.map(([k]) => [k, query.get(k)?.trim()]).filter(([, v]) => v && isFinite(v)).map(([k, v]) => [k, fit(k, v)])));
if (query.has('frame')) return; // 放在手機外框裡預覽時不用面板

const css = `
.tune{--pad:16px;position:absolute;left:20px;bottom:calc(var(--more) + 72px);width:min(372px,100% - 40px);max-height:calc(var(--screen) - 84px);overflow-y:auto;display:grid;grid-template-columns:auto minmax(0,1fr) auto;gap:0 12px;align-items:center;padding:8px var(--pad) 16px;border-radius:var(--r);background:var(--ink);box-shadow:0 0 0 2px #fff;color:#fff;font-size:16px;line-height:1.4;color-scheme:dark;accent-color:var(--main)}
.tune[hidden]{display:none}
.tune b{grid-column:1/3;font-family:var(--head);font-weight:var(--bold);font-size:18px}
.tune input[type=range]{width:100%;height:44px;margin:0;cursor:pointer}
.tune input[type=number]{width:4.4em;height:40px;margin:2px 6px 2px 0;padding:0 8px;border:2px solid #5F7188;border-radius:10px;background:var(--ink);color:inherit;font:inherit}
.tune .check{grid-column:1/-1;display:flex;align-items:center;gap:10px;min-height:44px;cursor:pointer}
.tune .check input{width:20px;height:20px;margin:0}
.tune .acts{grid-column:1/-1;display:flex;flex-wrap:wrap;align-items:center;gap:8px;margin-top:4px}
.tune button{min-height:44px;padding:0 14px;border:2px solid #5F7188;border-radius:99px;background:var(--ink);color:inherit;font:inherit;cursor:pointer}
.tune button:hover{background:#3A3F47}
.tune [aria-pressed=true]{background:#fff;border-color:#fff;color:var(--ink)}
.tune [aria-pressed=true]:hover{background:var(--tint-2);border-color:var(--tint-2)}
.tune .shut{justify-self:end;margin-right:calc(var(--pad) * -1);border-color:var(--ink)} /* 字的右邊和下面的 % 對齊 */
.tune :focus-visible{outline-color:#fff}
.tune-guide{position:absolute;left:0;top:0;width:100%;height:var(--screen);pointer-events:none;fill:none;stroke:var(--ink);stroke-width:2}
.tune-guide path{stroke-dasharray:8 8}
.tune-guide .keys{stroke-width:12;stroke-linecap:round;stroke-dasharray:0 1;stroke-dashoffset:-.5} /* 八個鍵位：一圈當成 8 格，每格中間一個點 */
@media(max-width:560px){.tune{--pad:12px;left:10px;width:calc(100% - 20px)}}
`;
document.head.appendChild(document.createElement('style')).textContent = css;

const opener = Object.assign(document.createElement('button'), {type: 'button', className: 'still', textContent: '調整動畫'});
opener.setAttribute('aria-expanded', false); opener.setAttribute('aria-controls', 'tune');
const panel = Object.assign(document.createElement('div'), {id: 'tune', className: 'tune', hidden: true, innerHTML: `<b id="tuneName">調整背景動畫</b><button class="shut" type="button">關閉</button>
${ROWS.map(([k, name, min, max]) => `<label for="tune-${k}">${name}</label><input id="tune-${k}" type="range" data-k="${k}" min="${min}" max="${max}"><span><input type="number" data-k="${k}" min="${min}" max="${max}" aria-label="${name}的數字">%</span>`).join('\n')}
<label class="check"><input type="checkbox" checked>顯示圓圈和中心線</label>
<div class="acts">${PRESETS.map(([name], i) => `<button type="button" data-set="${i}">${name}</button>`).join('')}<button class="copy" type="button">複製網址</button><span role="status"></span></div>`});
panel.setAttribute('role', 'group'); panel.setAttribute('aria-labelledby', 'tuneName');
const guide = document.createElementNS('http://www.w3.org/2000/svg', 'svg'); // 蓋在底部的淡出之上、文字之下
guide.setAttribute('class', 'tune-guide'); guide.setAttribute('aria-hidden', 'true'); guide.innerHTML = '<path/><circle/><circle class="keys" pathLength="8"/>';
document.getElementById('tools').append(opener); hero.append(panel); hero.querySelector('.deco').after(guide);

const $ = s => panel.querySelector(s), fields = [...panel.querySelectorAll('[data-k]')], [cross, ...rings] = guide.children;
let drawn = '', loop = 0, timer = 0, said = 0;
// 圓圈的位置每格跟引擎要，視窗改大小、頁面往下捲時才會對得準；沒變就不重畫
function draw() {
  cancelAnimationFrame(loop); if (panel.hidden) return; loop = requestAnimationFrame(draw);
  const {x, y, r} = motion.disc, key = [x, y, r].join(); if (key === drawn) return; drawn = key;
  cross.setAttribute('d', `M0 ${y}H${innerWidth}M${x} 0V${hero.clientHeight}`);
  for (const c of rings) for (const [k, v] of [['cx', x], ['cy', y], ['r', r]]) c.setAttribute(k, v);
}
function show(typing) { // typing 是正在打字的欄位，先不改它的內容
  for (const f of fields) { if (f !== typing) f.value = now[f.dataset.k]; if (f.type === 'range') f.setAttribute('aria-valuetext', now[f.dataset.k] + '%'); }
  for (const b of panel.querySelectorAll('[data-set]')) b.setAttribute('aria-pressed', ROWS.every(([k]) => PRESETS[b.dataset.set][1][k] === now[k]));
}
function set(v, typing) { now = motion.place(v); show(typing); clearTimeout(timer); timer = setTimeout(remember, 250); } // Safari 短時間內改太多次網址會丟錯，停手才記
function remember() { // 和預設一樣的不用寫
  clearTimeout(timer); const u = new URL(location);
  for (const [k] of ROWS) now[k] === home[k] ? u.searchParams.delete(k) : u.searchParams.set(k, now[k]);
  try { history.replaceState(history.state, '', u); } catch {}
}
function open(on) {
  panel.hidden = !on; opener.setAttribute('aria-expanded', on); motion.setNonstop(on); lines();
  if (on) { play(); draw(); panel.scrollIntoView({block: 'nearest'}); } // 已經往下捲一點才打開時，面板不要露出去
}
const lines = () => { guide.style.display = !panel.hidden && $('[type=checkbox]').checked ? '' : 'none'; };

opener.addEventListener('click', () => open(panel.hidden));
$('.shut').addEventListener('click', () => { open(false); opener.focus(); });
panel.addEventListener('keydown', e => { if (e.key === 'Escape') { open(false); opener.focus(); } });
$('[type=checkbox]').addEventListener('change', lines);
panel.addEventListener('input', e => { const k = e.target.dataset.k; if (k && e.target.value) set({[k]: fit(k, e.target.valueAsNumber)}, e.target); });
panel.addEventListener('change', e => e.target.dataset.k && show()); // 打完字：空白或超出範圍的，換成實際用的值
panel.addEventListener('click', e => { const b = e.target.closest('[data-set]'); if (b) set(PRESETS[b.dataset.set][1]); });
$('.copy').addEventListener('click', async () => {
  remember(); const ok = await navigator.clipboard?.writeText(location.href).then(() => true, () => false), tell = $('[role=status]');
  tell.textContent = ''; requestAnimationFrame(() => { tell.textContent = ok ? '已複製' : '複製失敗'; });
  clearTimeout(said); said = setTimeout(() => { tell.textContent = ''; }, 2000);
});
show(); lines();
};
