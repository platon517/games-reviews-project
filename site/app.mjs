import { lessons, modules, walkthroughs, lessonMeta } from './curriculum.mjs';
import { KEY, readProgress, writeProgress } from './progress.mjs';

const ids = lessons.map(([id]) => id);
const $ = (id) => document.getElementById(id);
const store = {
  getItem: (key) => window.localStorage.getItem(key),
  setItem: (key, value) => window.localStorage.setItem(key, value),
};
let state = readProgress(store, ids);
let selected = 0;
let storageOk = true;

function el(tag, text, cls) {
  const node = document.createElement(tag);
  if (text) node.textContent = text;
  if (cls) node.className = cls;
  return node;
}
function anchor(label, id, cls) {
  const a = el('a', label, cls);
  a.href = '#' + id;
  return a;
}
function renderProgress() {
  const count = state.completed.length;
  $('counter').textContent = count + ' из ' + lessons.length + ' уроков';
  $('percentage').textContent = Math.round(count / lessons.length * 100) + '%';
  $('progress').max = lessons.length;
  $('progress').value = count;
  const next = ids.find((id) => !state.completed.includes(id));
  $('resume').href = '#' + (next ?? ids[0]);
  $('resume').textContent = count === 0 ? 'Начать курс ↗' : next ? 'Продолжить курс ↗' : 'Повторить курс ↗';
  if (!storageOk) $('storage-note').textContent = 'Браузер не сохраняет прогресс. Отметки действуют до закрытия страницы.';
}
function renderNav() {
  const nav = $('syllabus');
  nav.replaceChildren();
  modules.forEach(([name], module) => {
    nav.append(el('p', name, 'module-label'));
    lessons.forEach(([id, group, title], i) => {
      if (group !== module) return;
      const item = anchor('', id, 'nav-link');
      const done = state.completed.includes(id);
      if (i === selected) item.setAttribute('aria-current', 'page');
      const badge = el('span', done ? '✓' : '·', done ? 'done' : '');
      badge.setAttribute('aria-label', done ? 'Пройден' : 'Не пройден');
      item.append(el('span', String(i+1).padStart(2,'0')), el('span', title), badge);
      nav.append(item);
    });
  });
}
function section(title, content) {
  const s = el('section');
  s.append(el('h3', title), content);
  return s;
}
function list(entries, type) {
  const l = el(type);
  for (const item of entries) l.append(el('li', item));
  return l;
}
function codeExample(code, label) {
  const figure = el('figure', '', 'example');
  const caption = el('figcaption', '', 'example-header');
  const button = el('button', 'Копировать', 'copy');
  button.type = 'button';
  const pre = el('pre');
  pre.tabIndex = 0;
  pre.append(el('code', code));
  const status = el('span', '', 'copy-status');
  status.setAttribute('role', 'status');
  button.addEventListener('click', async () => {
    try {
      await navigator.clipboard.writeText(code);
      status.textContent = 'Скопировано';
    } catch {
      const range = document.createRange();
      range.selectNodeContents(pre);
      const selection = window.getSelection();
      selection.removeAllRanges();
      selection.addRange(range);
      pre.focus();
      status.textContent = 'Код выделен. Нажмите ⌘C.';
    }
  });
  caption.append(el('span', label || 'Пример'), button);
  figure.append(caption, pre, status);
  return figure;
}
function stepList(steps) {
  const list = el('ol', '', 'walkthrough');
  for (const { title, text, code, label } of steps) {
    const step = el('li');
    step.append(el('h4', title), el('p', text));
    if (code) step.append(codeExample(code, label));
    list.append(step);
  }
  return list;
}
function renderLesson(focus = false) {
  const [id, group, title, tech, why, , tests, links = []] = lessons[selected];
  const guide = walkthroughs[id];
  const sources = links;
  const { minutes, kind } = lessonMeta[id];
  const article = $('lesson');
  const header = el('p', modules[group][0] + ' / УРОК ' + String(selected + 1).padStart(2,'0'), 'eyebrow');
  const badges = el('div', '', 'lesson-badges');
  badges.append(el('span', kind), el('span', '≈ ' + minutes + ' мин'));
  article.replaceChildren(header, el('h2', title), badges, el('p', guide.goal, 'lesson-goal'),
    section('Перед началом', el('p', guide.before)),
    section('Что используем и зачем', list([tech, why], 'ul')),
    section('Делаем по шагам', stepList(guide.steps)),
    section('Что должно получиться', el('p', guide.result)),
    section('Если что-то пошло не так', el('p', guide.troubleshoot)),
    section('Самостоятельная практика', el('p', guide.practice)),
    section('Критерии готовности и тесты', list(tests, 'ul')));
  if (sources.length) {
    const ul = el('ul');
    for (const [name, url] of sources) {
      const li = el('li');
      const a = el('a', name);
      a.href = url;
      li.append(a);
      ul.append(li);
    }
    article.append(section('Документация', ul));
  }
  const controls = el('div', '', 'donebox');
  const toggle = el('button', '', 'button primary');
  toggle.type = 'button';
  const refreshToggle = () => {
    const done = state.completed.includes(id);
    toggle.textContent = done ? '✓ Урок пройден · отменить' : 'Отметить пройденным';
    toggle.setAttribute('aria-pressed', String(done));
  };
  refreshToggle();
  toggle.addEventListener('click', () => {
    state.completed = state.completed.includes(id) ? state.completed.filter((x) => x !== id) : [...state.completed, id];
    storageOk = writeProgress(store, state);
    refreshToggle();
    renderProgress();
    renderNav();
  });
  controls.append(toggle);
  const pagination = el('div', '', 'pagination');
  if (selected > 0) pagination.append(anchor('← Предыдущий', ids[selected-1], 'button'));
  if (selected < ids.length - 1) pagination.append(anchor('Следующий →', ids[selected+1], 'button'));
  article.append(controls, pagination);
  document.title = title + ' / Game Reviews';
  if (focus) {
    article.focus({preventScroll:true});
    article.scrollIntoView({block:'start'});
  }
}
function route(focus = false) {
  const id = location.hash.slice(1);
  selected = ids.includes(id) ? ids.indexOf(id) : 0;
  renderProgress();
  renderNav();
  renderLesson(focus && ids.includes(id));
}
window.addEventListener('hashchange', () => route(true));
window.addEventListener('storage', (event) => {
  if (event.key !== KEY && event.key !== null) return;
  state = readProgress(store, ids);
  route();
});
document.addEventListener('click', (event) => {
  const a = event.target.closest('a[href^="#"]');
  if (a && ids.includes(a.hash.slice(1)) && a.hash === location.hash) route(true);
});
if (matchMedia('(max-width: 700px)').matches) $('contents').open = false;
route();
