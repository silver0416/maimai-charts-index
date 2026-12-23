// 字體：載入，以及 demo 用的選單。定案是第一個「混合」，也是預設；選單拿掉時留下那一組就好。
// 整套中文字體要 3MB 以上，所以只跟 Google 要這個網站用到的字（約 300KB）。用到哪些字是自己掃出來的，改文案不用另外處理。
// font 名稱和按鈕、read 要讀的句子（沒寫就和 font 一樣）、head 標題與指標名稱、num 數字；w 內文粗細、bold 標題粗細、numw 數字粗細
{
const G = 'Chiron GoRound TC', BASE = 'Chiron+GoRound+TC:wght@500;800'; // 昭源圓體：頁面用到的字全都有，每一組都會載入，其他字體缺字時由它補
const FONTS = [
  {id: 'mix', name: '混合', load: ['Huninn'], font: G, read: 'Huninn', head: G, num: G, w: 500, bold: 800, numw: 800}, // 句子用粉圓（只有一種粗細），其他都是昭源圓體
  {id: 'goround', name: '昭源圓體', load: [], font: G, head: G, num: G, w: 500, bold: 800, numw: 800},
  {id: 'mplus', name: 'M PLUS 圓體', load: ['M+PLUS+Rounded+1c:wght@500;800'], font: 'M PLUS Rounded 1c', head: 'M PLUS Rounded 1c', num: 'M PLUS Rounded 1c', w: 500, bold: 800, numw: 800},
  {id: 'zenmaru', name: 'Zen 圓體', load: ['Zen+Maru+Gothic:wght@500;900'], font: 'Zen Maru Gothic', head: 'Zen Maru Gothic', num: 'Zen Maru Gothic', w: 500, bold: 900, numw: 900},
  {id: 'mochiy', name: 'Mochiy Pop', load: ['Mochiy+Pop+One'], font: G, head: 'Mochiy Pop One', num: 'Mochiy Pop One', w: 500, bold: 400, numw: 400},
  {id: 'huninn', name: '粉圓 原版', load: ['Huninn', 'M+PLUS+Rounded+1c:wght@800'], font: 'Huninn', head: 'Huninn', num: 'M PLUS Rounded 1c', w: 400, bold: 400, numw: 800},
];
const pick = document.getElementById('demoFont'), root = document.documentElement.style, loaded = new Set();
// 掃過頁面和每個程式檔（註解不算）。要等所有程式檔都就緒，所以放在 DOMContentLoaded
const used = new Promise(r => addEventListener('DOMContentLoaded', r)).then(() => Promise.all([...document.scripts].map(s => s.src ? fetch(s.src).then(r => r.text()) : s.textContent)))
  .then(all => { const s = document.body.textContent + all.join('\n').replace(/\/\*[^]*?\*\/|(^|\s)\/\/ .*$/gm, ''); return '&text=' + encodeURIComponent([...new Set(s)].filter(c => c > '~').concat(Array.from({length: 94}, (_, i) => String.fromCharCode(33 + i))).sort().join('')); });
async function load(family) {
  if (loaded.has(family)) return; loaded.add(family);
  const link = Object.assign(document.createElement('link'), {rel: 'stylesheet'}), url = `https://fonts.googleapis.com/css2?family=${family}&display=swap`;
  link.onerror = () => { link.onerror = null; link.href = url; }; // 只要部分字失敗時，退回整套
  link.href = url + await used.catch(() => ''); document.head.append(link);
}
pick.innerHTML = FONTS.map(f => `<option value="${f.id}">${f.name}</option>`).join('');
function use(id) {
  const f = FONTS.find(x => x.id === id) || FONTS[0];
  for (const family of [BASE, ...f.load]) load(family);
  for (const k of ['font', 'read', 'head', 'num']) root.setProperty('--' + k, `"${f[k] || f.font}","${G}","PingFang TC","Microsoft JhengHei",sans-serif`);
  for (const k of ['w', 'bold', 'numw']) root.setProperty('--' + k, f[k]);
  pick.value = f.id;
}
use(new URLSearchParams(location.search).get('font'));
pick.addEventListener('change', () => { use(pick.value); const u = new URL(location); u.searchParams.set('font', pick.value); history.replaceState(history.state, '', u); });
}
