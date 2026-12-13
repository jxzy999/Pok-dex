'use strict';

const $ = id => document.getElementById(id);
const icons = {
  shine: '<path d="m10 4 1.9 6.1L18 12l-6.1 1.9L10 20l-1.9-6.1L2 12l6.1-1.9L10 4Z" fill="currentColor" stroke="none"/><path d="M18 2v6m-3-3h6m-2 11v4m-2-2h4"/>',
  compare: '<rect x="2" y="4" width="8" height="16" rx="2"/><rect x="14" y="4" width="8" height="16" rx="2"/>',
  heart: '<path d="M20.6 4.9a5.6 5.6 0 0 0-7.9 0l-.7.8-.7-.8a5.6 5.6 0 1 0-7.9 7.9l8.6 8.3 8.6-8.3a5.6 5.6 0 0 0 0-7.9Z"/>',
  dice: '<rect x="3" y="3" width="18" height="18" rx="4"/><path d="M7.5 16.5h.1m4.4-4.5h.1m4.4-4.5h.1" stroke-width="3.25"/>',
  search: '<circle cx="10.5" cy="10.5" r="7.5"/><path d="m16.1 16.1 5 5"/>',
  sliders: '<path d="M3 6h4m5 0h9M3 17h10m5 0h3"/><circle cx="9.5" cy="6" r="2.5"/><circle cx="15.5" cy="17" r="2.5"/>',
  layers: '<path d="m12 3 10 5-10 5L2 8l10-5Zm10 9-10 5-10-5m20 4-10 5-10-5"/>',
  down: '<path d="m6 9 6 6 6-6"/>', up: '<path d="M12 20V4m-7 7 7-7 7 7"/>',
  left: '<path d="M20 12H4m7-7-7 7 7 7"/>', right: '<path d="M4 12h16m-7-7 7 7-7 7"/>',
  x: '<path d="m5 5 14 14M5 19 19 5"/>', sort: '<path d="M7 20V4L3 8m4-4 4 4m6-4v16l-4-4m4 4 4-4"/>',
  grid: [3,14].flatMap(x => [3,14].map(y => `<rect x="${x}" y="${y}" width="7" height="7" rx="1.4"/>`)).join(''),
  list: '<path d="M4 6h16M4 12h16M4 18h16"/>',
  book: '<path d="M12 6C8 3 5 4 2 4v15c3 0 6-1 10 2 4-3 7-2 10-2V4c-3 0-6-1-10 2Zm0 0v15"/>',
};
const icon = name => `<svg viewBox="0 0 24 24" class="icon" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${icons[name]}</svg>`;
document.querySelectorAll('[data-icon]').forEach(i => { i.outerHTML = icon(i.dataset.icon); });

// Type ID order follows PokéAPI. Each ink/paper pairing is also used by its specimen illustration.
const types = [null,
  ['一般','#615e52','#efede8','M12 3a9 9 0 1 0 .01 0ZM12 8a4 4 0 1 1-.01 0Z'],
  ['格斗','#9d4132','#ffe4dc','M3 12V8a2 2 0 0 1 4 0V5a2 2 0 0 1 4 0v4h1V4a2 2 0 0 1 4 0v5h1V6a2 2 0 0 1 4 0v9l-5 6H9l-6-5Z'],
  ['飞行','#4559a0','#e6edff','M2 17C5 4 14 6 22 3c-.5 6-5 8-11 9l8 .3c-3 3-7 4-11 4l6 1c-3 3-9 3-12-.3Z'],
  ['毒','#84419b','#f3dffe','M2 12a10 9 0 1 1 18 5l-2 4H6l-2-4a9 9 0 0 1-2-5Zm5 0a5 4 0 1 0 10 0 5 4 0 1 0-10 0Z'],
  ['地面','#8a5326','#f8e8d4','M1 19 7 6h5L6 19Zm7 0 7-15h2l6 15Z'],
  ['岩石','#73602c','#f7eed6','M2 9 9 4l4 7-4 8-7-2Zm9-5h7l4 9-7-3Zm0 16 4-8 7 3-3 5Z'],
  ['虫','#596b13','#eef6c9','m6 2 5 4h2l5-4 1.5 1.5L16 7l1 2H7l1-2-3.5-3.5ZM5 9l6 3v10C4 20 2 14 5 9Zm14 0c3 5 1 11-6 13V12Z'],
  ['幽灵','#61478d','#ece3fa','M3 12a9 9 0 0 1 18 0v9l-4-2-3 2-3-2-4 2-4-2Zm4-2v3h3v-3Zm7 0v3h3v-3Z'],
  ['钢','#455f72','#e4edf4','M1 12 6.5 3h11L23 12l-5.5 9h-11Zm6 0a5 5 0 1 0 10 0 5 5 0 1 0-10 0Z'],
  ['火','#b44426','#ffe3d5','M12 1c-1 6-7 7-5 13-2-1-3-4-3-4-3 6 1 12 6 12-4-4 1-6 2-10 5 5 4 8 2 10 6-1 10-9 4-16 1 4-1 5-1 5 0-4-2-8-5-10Z'],
  ['水','#1269a3','#dff2ff','M12 1C10 6 4 10 4 15a8 8 0 1 0 16 0c0-5-6-9-8-14Zm-5 14q1 3 5 4c-2 2-6 0-5-4Z'],
  ['草','#38712c','#e1f5d8','M4 18C0 6 12 4 22 2c-1 12-5 20-16 17L20 5 2.8 22 2 21.1Z'],
  ['电','#895a04','#fff2bb','M12 2h8l-7 8h7L6 23l4-10H4Z'],
  ['超能力','#a33564','#ffe2ef','M21 13c0 9-14 13-19 3C-2 4 14-2 20 6c5 8-6 15-11 9-3-5 4-9 6-5-4 0-4 5 0 4 6-3 2-10-4-8C1 9 8 23 17 17Z'],
  ['冰','#166d77','#daf8fa','M11 1h2v8l7-4 1 2-7 5 7 5-1 2-7-4v8h-2v-8l-7 4-1-2 7-5-7-5 1-2 7 4Z'],
  ['龙','#4853a1','#e1e6ff','M3 20c3-3 2-7 5-11L4 8l6-2 3-5 1 5c5 1 5 5 9 8l-2 4-6-3-4 2-1 5ZM13 9l3 3 1-2Z'],
  ['恶','#57485b','#eee6ef','M11 2a10 10 0 1 1 0 20 10 10 0 0 1 0-20Zm0 2a8 8 0 0 0 0 16c6-4 6-12 0-16Z'],
  ['妖精','#a83e75','#fde3f3','M12 0c1 7 4 11 12 12-8 1-11 5-12 12C11 17 8 13 0 12 8 11 11 7 12 0Zm0 8-3 4 3 4 3-4Z'],
];
const generations = [...'一二三四五六七八九'].map(n => '第' + n + '世代');
for (let i = 1; i < types.length; i++) $('type').add(new Option(types[i][0], i));
generations.forEach((n,i) => $('gen').add(new Option(n, i+1)));
const number = p => '#' + String(p.id).padStart(4, '0');
const total = p => p.stats.reduce((a,b) => a+b, 0);
const norm = s => s.normalize('NFKC').toLowerCase().replace(/[\s'’.:·-]/gu, '');
const format = n => n.toLocaleString('en-US');
const esc = s => String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
const pressed = (el, on) => el.setAttribute('aria-pressed', String(on));
function badges(p, dark = false) {
  return '<span class="badges">' + p.types.map(n => {
    const [name,ink,paper,path] = types[n];
    const style = dark ? `--type:${glow[n]}` : `color:${ink};background:${paper}`;
    return `<span class="badge" style="${style}"><svg aria-hidden="true" viewBox="0 0 24 24"><path fill="currentColor" fill-rule="evenodd" d="${path}"/></svg>${name}</span>`;
  }).join('') + '</span>';
}
function portrait(p, lazy = false) {
  return `<span class="portrait" style="--paper:${types[p.types[0]][2]}"><img width="475" height="475" alt="${esc(p.name)}" src="art/${p.id}.webp" decoding="async" ${lazy ? 'loading="lazy"' : ''}></span>`;
}

const pageSize = 40;
const savedKey = 'niraya.favorites.v1';
let favorites = new Set();
let dex = [], matches = [], shown = 0, current, onlySaved = false, toastTimer;
const detail = $('detail');
const children = new Map();
try {
  const stored = JSON.parse(localStorage.getItem(savedKey));
  if (Array.isArray(stored)) favorites = new Set(stored.filter(n => Number.isInteger(n) && n > 0 && n <= 1025));
} catch { /* Reading local storage can be disabled. */ }
function notice(message) {
  const toast = $('toast');
  toast.textContent = message;
  (detail.open ? detail : document.body).append(toast);
  toast.classList.add('visible');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toast.classList.remove('visible'), 1800);
}
function labelHeart(el, p) {
  pressed(el, favorites.has(p.id));
  el.setAttribute('aria-label', (favorites.has(p.id) ? '取消收藏' : '收藏') + p.name);
}
function toggleFavorite(p) {
  if (favorites.has(p.id)) favorites.delete(p.id);
  else favorites.add(p.id);
  let message = favorites.has(p.id) ? '已收藏 ' + p.name : '已取消收藏 ' + p.name;
  try { localStorage.setItem(savedKey, JSON.stringify([...favorites])); }
  catch { message += '（仅本次浏览有效）'; }
  if (onlySaved) refresh(true);
  const button = $('cards').querySelector(`[data-like="${p.id}"]`);
  if (button) labelHeart(button, p);
  if (detail.open) labelHeart($('like'), p);
  notice(message);
}
function card(p, index) {
  const star = favorites.has(p.id);
  return `<article class="specimen">
    <button class="open" data-open="${p.id}" aria-label="查看${esc(p.name)} ${esc(p.en)}">
      <span class="number">${number(p)}</span>
      ${portrait(p, index >= 5)}
      <span class="names"><strong>${esc(p.name)}</strong><span lang="en">${esc(p.en)}</span></span>
      ${badges(p)}
      <span class="summary">${generations[p.gen-1]} · 种族值 ${total(p)}</span>
    </button>
    <button class="heart" aria-pressed="${star}" aria-label="${star ? '取消收藏' : '收藏'}${esc(p.name)}" data-like="${p.id}">${icon('heart')}</button>
  </article>`;
}
function append(limit = pageSize) {
  const slice = matches.slice(shown, shown + limit);
  $('cards').insertAdjacentHTML('beforeend', slice.map((p,i) => card(p, shown+i)).join(''));
  shown += slice.length;
  $('progress').textContent = shown ? `已显示 ${format(shown)} / ${format(matches.length)}` : '';
  $('load').hidden = shown >= matches.length;
}
function refresh(keep = false) {
  const text = norm($('search').value).replace(/^#/, '');
  const type = Number($('type').value), gen = Number($('gen').value);
  const filtered = !!(text || type || gen);
  const numeric = /^\d+$/.test(text);
  matches = dex.filter(p => (!onlySaved || favorites.has(p.id)) &&
    (!type || p.types.includes(type)) && (!gen || gen === p.gen) &&
    (!text || (numeric ? p.id === Number(text) : p.key.includes(text))));
  const key = $('sort').value;
  if (key === 'desc') matches.reverse();
  else if (key === 'en') matches.sort((a,b) => a.en.localeCompare(b.en, 'en'));
  else if (key === 'stats') matches.sort((a,b) => total(b) - total(a));
  else if (key !== 'id') matches.sort((a,b) => b[key] - a[key]);
  $('status').hidden = !filtered || !matches.length;
  $('count').textContent = '找到 ' + format(matches.length) + ' 只宝可梦';
  $('subtitle').textContent = (onlySaved ? '已收藏 ' + format(favorites.size) : '收录 ' + format(dex.length)) + ' 只宝可梦';
  $('clear').hidden = !$('search').value;
  $('empty').hidden = matches.length > 0;
  if (!matches.length) {
    const emptySaved = onlySaved && !favorites.size;
    $('empty').querySelector('h2').textContent = emptySaved ? '还没有收藏' : '没有找到匹配的宝可梦';
    $('empty').querySelector('p').textContent = emptySaved ? '轻点图鉴上的爱心，就能在这里找到它。收藏保存在当前浏览器。' : '换个名称、编号或筛选条件试试。';
    $('again').textContent = emptySaved ? '浏览全国图鉴' : '清除筛选';
  }
  const limit = keep ? Math.max(pageSize, shown) : pageSize;
  shown = 0;
  $('cards').replaceChildren();
  append(limit);
}
function reset() {
  $('type').value = $('gen').value = $('search').value = '';
  refresh();
}
function switchShelf(saved) {
  onlySaved = saved;
  pressed($('all'), !saved);
  pressed($('saved'), saved);
  $('heading').textContent = saved ? '我的收藏' : '全国图鉴';
  $('sort').value = 'id';
  reset();
  window.scrollTo(0,0);
}
function view(list) {
  $('cards').classList.toggle('as-list', list);
  pressed($('grid'), !list);
  pressed($('list'), list);
  try { localStorage.setItem('niraya.view', list ? 'list' : 'grid'); } catch {}
}

// Keep split evolution lines separate, including distinct middle stages.
function family(p) {
  let root = p;
  while (root.parent) root = dex[root.parent - 1];
  if (!children.has(root.id)) return '<p class="no-family">暂无进化关系</p>';
  function node(v) {
    return `<button data-open="${v.id}" aria-current="${v.id === p.id}"><img alt="" src="art/${v.id}.webp" width="74" height="74">${esc(v.name)}</button>`;
  }
  function branch(v) {
    const next = children.get(v.id);
    if (!next) return node(v);
    return node(v) + icon('right') + (next.length === 1 ? branch(next[0]) :
      `<div class="fork">${next.map(child => '<div class="path">' + branch(child) + '</div>').join('')}</div>`);
  }
  return `<div class="path">${branch(root)}</div>`;
}
// Form IDs select artwork and stats. Navigation, favorites and family trees always use the species ID.
const glow = [null, '#e4d8bf', '#ff8967', '#a3baff', '#de96ff', '#ffb376', '#e4c077',
  '#c0ed5e', '#b695ff', '#9fcce7', '#ffa547', '#56bcff', '#60eb9b', '#ffda50',
  '#ff82b2', '#69ecf4', '#8795ff', '#c3abdc', '#ff98df'];
const views = {normal:'普通', shiny:'异色', compare:'对比'};
let forms, formsRequest, selected, mode;
let sceneModule, unmountScene;

function stopScene() {
  unmountScene?.();
  unmountScene = undefined;
}
detail.addEventListener('close', () => { if (!detail.open) stopScene(); });

async function showScene(host, species, form) {
  // No scene requests on the home screen. Ignore a slow import if the user moved on.
  try {
    sceneModule ??= import('./habitats.js');
    const { mountScene } = await sceneModule;
    if (detail.open && host.isConnected) unmountScene = mountScene(host, species, form);
  } catch (error) {
    sceneModule = undefined;
    console.warn('场景加载失败，保留属性光环', error);
  }
}

function formOptions(p, form) {
  const group = forms?.[p.id];
  if (!group) return '';
  return `<label class="form-picker">
    ${icon('layers')}<select id="form" aria-label="切换形态">
    ${group.map(f => `<option value="${f.id}" ${form.id === f.id ? 'selected' : ''}>${esc(f.label)}</option>`).join('')}
    </select>${icon('down')}
  </label>`;
}

function artwork(p, form, view) {
  if (form.noArt) return '<p class="unavailable">暂无该形态插画</p>';
  const pair = view === 'compare';
  const colors = pair ? ['normal', 'shiny'] : [view];
  return colors.map(key => {
    const label = views[key];
    const src = (key === 'shiny' ? 'shiny/' : 'art/') + form.id + '.webp';
    return `<figure><img alt="${esc([p.name, form.label, label].filter(Boolean).join(' · '))}" width="475" height="475" src="${src}">
      ${pair ? `<figcaption>${key === 'shiny' ? icon('shine') : ''}${label}</figcaption>` : ''}
    </figure>`;
  }).join('');
}

function detailMarkup(p, form) {
  const stats = ['HP', '攻击', '防御', '特攻', '特防', '速度'];
  const weight = !form.weight || form.gmax ? '未知' : (form.weight / 10).toFixed(1) + ' kg';
  const height = (form.height / 10).toFixed(1) + ' m' + (form.gmax ? ' 以上' : '');
  const note = form.noShiny && !form.noArt ? '<p class="art-note">该形态暂无异色插画</p>' : '';
  const buttons = Object.entries(views).map(([key, label]) => {
    const disabled = form.noArt || (key !== 'normal' && form.noShiny);
    const symbol = key === 'normal' ? '' : icon(key === 'shiny' ? 'shine' : 'compare');
    return `<button data-mode="${key}" aria-pressed="${key === mode}" ${disabled ? 'disabled' : ''}>${symbol}${label}</button>`;
  });
  return `<div class="entry">
    <section class="identity">
      <div class="title-line"><h2 id="detailName">${esc(p.name)}</h2><span lang="en">${esc(p.en)}</span></div>
      ${badges(form, true)}
    </section>
    <section class="studio" aria-label="插画">
      <div class="habitat" aria-hidden="true"><canvas></canvas></div>
      <div class="stage">
        <div class="dial" aria-hidden="true"><div class="orbit"></div><div class="ticks"></div></div>
        ${form.id === 6 ? `<button type="button" class="pose-control" aria-label="切换喷火龙动作">
          <canvas width="768" height="768" aria-hidden="true"></canvas>
          <span>${icon('dice')}换动作</span>
        </button>` : ''}
        <div class="artwork" aria-live="polite">${artwork(p, form, mode)}</div>
      </div>
      <div class="modes" role="group" aria-label="插画模式">${buttons.join('')}</div>
      ${note}
    </section>
    <section class="values">
      ${formOptions(p, form)}
      ${forms === null ? '<p class="art-note">形态数据加载失败，当前显示默认形态</p>' : ''}
      <dl class="measurements">
        <div><dt>身高</dt><dd>${height}</dd></div>
        <div><dt>体重</dt><dd>${weight}</dd></div>
        <div><dt>世代</dt><dd>${generations[p.gen - 1]}</dd></div>
      </dl>
      <dl class="traits">
        <div><dt>特性</dt><dd>${esc(form.traits.join(' / ') || '暂无数据')}</dd></div>
        ${form.hidden ? `<div><dt>隐藏特性</dt><dd>${esc(form.hidden)}</dd></div>` : ''}
      </dl>
      <h3>种族值 <strong>${total(form)}</strong></h3>
      ${form.stats.map((value,i) => `<div class="stat"><span>${stats[i]}</span><div><i style="width:${value/255*100}%;animation-delay:${i*55}ms"></i></div><b>${value}</b></div>`).join('')}
    </section>
  </div>
  <section class="evolution"><h3>进化链</h3>${family(p)}</section>`;
}

function display(p, formId, view, keepPosition = false) {
  current = p;
  selected = forms?.[p.id]?.find(f => f.id !== p.id && f.id === formId) || p;
  mode = !selected.noShiny && (view === 'shiny' || view === 'compare') ? view : 'normal';
  const accent = glow[selected.types[0]];
  detail.style.setProperty('--accent', accent);
  detail.dataset.mode = mode;
  $('number').textContent = number(p);
  $('genus').textContent = p.genus;
  labelHeart($('like'), p);
  stopScene();
  $('detailBody').innerHTML = detailMarkup(p, selected);
  $('wiki').href = 'https://wiki.52poke.com/wiki/' + encodeURIComponent(p.name);
  document.title = p.name + ' ' + number(p) + ' · Pokédex';
  if (!detail.open) detail.showModal();
  showScene(detail.querySelector('.habitat'), p, selected);
  if (!keepPosition) detail.scrollTop = 0;
}

function saveSelection() {
  let url = '#pokemon/' + current.id;
  if (selected !== current || mode !== 'normal') url += '/' + selected.id;
  if (mode !== 'normal') url += '/' + mode;
  history.replaceState(history.state, '', url);
}
$('detailBody').onchange = e => {
  if (e.target.id !== 'form') return;
  display(current, Number(e.target.value), mode, true);
  $('form').focus({preventScroll:true});
  saveSelection();
};
$('detailBody').onclick = e => {
  const button = e.target.closest('[data-mode]');
  if (!button || button.disabled || button.dataset.mode === mode) return;
  mode = button.dataset.mode;
  detail.dataset.mode = mode;
  detail.querySelector('.artwork').innerHTML = artwork(current, selected, mode);
  detail.querySelectorAll('[data-mode]').forEach(el => pressed(el, el === button));
  saveSelection();
};

function openEntry(id) {
  if (!dex[id-1]) return;
  if (detail.open) history.replaceState(history.state, '', '#pokemon/' + id);
  else history.pushState({fromGuide:true}, '', '#pokemon/' + id);
  syncDetail();
}

function syncDetail() {
  const match = location.hash.match(/^#pokemon\/(\d+)(?:\/(\d+)(?:\/(shiny|compare))?)?$/);
  const p = match && dex[Number(match[1]) - 1];
  if (!p) {
    if (detail.open) detail.close();
    document.title = '全国图鉴 · Pokédex';
    return;
  }
  display(p, Number(match[2]), match[3]);
  // Load the small alternate-form index only on first open. Re-read the URL if the user navigated.
  if (!forms && !formsRequest) {
    formsRequest = fetch('forms.json')
      .then(res => {
        if (!res.ok) throw new Error('无法读取形态数据');
        return res.json();
      })
      .then(data => { forms = data; })
      .catch(() => { forms = null; })
      .finally(() => {
        if (detail.open && (!forms || forms[current.id])) syncDetail();
        formsRequest = undefined;
      });
  }
}
function closeDetail() {
  if (history.state?.fromGuide) history.back();
  else {
    history.replaceState(null, '', location.pathname + location.search);
    syncDetail();
  }
}
function step(delta) {
  const source = matches.length > 1 && matches.includes(current) ? matches : dex;
  const i = (source.indexOf(current) + delta + source.length) % source.length;
  openEntry(source[i].id);
}
function listen() {
  $('search').oninput = () => refresh();
  $('search').onkeydown = e => {
    if (e.key === 'Enter' && !e.isComposing && matches.length) {
      // The default Enter action would activate the dialog’s newly focused close button.
      e.preventDefault();
      e.target.blur();
      if (matches.length === 1) openEntry(matches[0].id);
      else $('cards').scrollIntoView({block:'start'});
    }
  };
  $('clear').onclick = () => { $('search').value = ''; refresh(); $('search').focus(); };
  for (const id of ['type','gen','sort']) $(id).onchange = () => refresh();
  $('reset').onclick = reset;
  $('again').onclick = () => onlySaved && !favorites.size ? switchShelf(false) : reset();
  $('all').onclick = () => switchShelf(false);
  $('saved').onclick = () => switchShelf(true);
  $('grid').onclick = () => view(false);
  $('list').onclick = () => view(true);
  $('random').disabled = false;
  $('random').onclick = () => openEntry(1 + Math.floor(Math.random() * dex.length));
  const load = $('load');
  load.onclick = () => append();
  if ('IntersectionObserver' in window) {
    // Keep the button as a keyboard and older-browser fallback.
    const observer = new IntersectionObserver(entries => {
      if (entries[entries.length - 1].isIntersecting && !load.hidden &&
          !detail.open && document.activeElement !== load) {
        append();
      }
    }, {rootMargin: '0px 0px 600px 0px'});
    observer.observe(load);
  }
  $('prev').onclick = () => step(-1);
  $('next').onclick = () => step(1);
  $('like').onclick = () => toggleFavorite(current);
  $('close').onclick = closeDetail;
  detail.oncancel = e => { e.preventDefault(); closeDetail(); };
  detail.onclick = e => { if (e.target === detail) closeDetail(); };
  document.addEventListener('click', e => {
    const button = e.target.closest('button');
    if (button?.dataset.open) openEntry(Number(button.dataset.open));
    if (button?.dataset.like) toggleFavorite(dex[Number(button.dataset.like)-1]);
  });
  document.addEventListener('keydown', e => {
    if (e.isComposing || e.ctrlKey || e.metaKey || e.altKey) return;
    if (detail.open) {
      if (e.target.matches('select')) return;
      if (e.key === 'ArrowLeft') step(-1);
      if (e.key === 'ArrowRight') step(1);
    } else if (e.key === '/' && e.target !== $('search')) {
      e.preventDefault();
      $('search').focus();
    }
  });
  const updateTop = () => { $('toTop').hidden = window.scrollY < 600; };
  $('toTop').onclick = () => window.scrollTo(0,0);
  window.addEventListener('scroll', updateTop, {passive:true});
  window.addEventListener('hashchange', syncDetail);
  updateTop();
}

async function start() {
  const res = await fetch('dex.json');
  if (!res.ok) throw new Error('无法读取图鉴数据');
  dex = await res.json();
  for (const p of dex) {
    p.key = [p.name, p.en, p.alias || ''].map(norm).join('|');
    if (p.parent) {
      if (!children.has(p.parent)) children.set(p.parent, []);
      children.get(p.parent).push(p);
    }
  }
  try { view(localStorage.getItem('niraya.view') === 'list'); } catch {}
  listen();
  refresh();
  syncDetail();
}
start().catch(e => {
  console.error(e);
  $('progress').textContent = '图鉴加载失败，请检查网络连接。';
  $('load').textContent = '重新加载';
  $('load').hidden = false;
  $('load').onclick = () => location.reload();
});
