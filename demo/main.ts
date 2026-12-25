import { CanvasRenderer, PageHeatmap, type HeatDatum } from '../src/index';
import { copy, readmeUrl, resolveLanguage, type Language } from './language';

const params = new URLSearchParams(location.search);
function detectLanguage() {
  return resolveLanguage(params.get('lang'), navigator.languages.length ? navigator.languages : [navigator.language]);
}
let language = detectLanguage();
if (params.has('docs')) location.replace(readmeUrl(language));

const get = <T extends HTMLElement = HTMLElement>(selector: string) =>
  document.querySelector<T>(selector)!;
const items = [
  ['explore', 98, 35, 57],
  ['places', 60, 88, 42],
  ['guide', 32, 28, 95],
  ['saved', 18, 53, 39],
  ['all', 44, 22, 61],
  ['dunes', 54, 48, 76],
  ['valley', 79, 56, 22],
  ['coast', 39, 98, 51],
] as const;
const site = get('.site');
const stage = get('.stage');
const tip = get('#tip');
const opacity = get<HTMLInputElement>('#opacity');
const visible = get<HTMLInputElement>('#visible');
const events = new AbortController();
const options = { signal: events.signal };
let preset = 0;
let data: HeatDatum[] = [];
let overlay: HTMLCanvasElement;
const map = new PageHeatmap({
  renderer: canvas => {
    overlay = canvas;
    return new CanvasRenderer(canvas, { radius: 34, blur: 27 });
  },
});

function label(id: string) {
  return copy[items.find(item => item[0] === id)![0]][language];
}

function translate(next: Language) {
  language = next;
  document.documentElement.lang = language === 'zh' ? 'zh-CN' : 'en';
  document.title = copy.title[language] + ' · page-heatmap';
  get<HTMLMetaElement>('meta[name="description"]').content = copy.intro[language];
  for (const element of document.querySelectorAll<HTMLElement>('[data-text]')) {
    element.textContent = copy[element.dataset.text as keyof typeof copy][language];
  }
  for (const element of document.querySelectorAll<HTMLElement>('[data-label]')) {
    const text = copy[element.dataset.label as keyof typeof copy][language];
    element.setAttribute('aria-label', text);
    if (element.matches('.devices button')) element.title = text;
  }
  const toggle = get('#language');
  toggle.lang = language === 'zh' ? 'en' : 'zh-CN';
  get('#language span').textContent = language === 'zh' ? 'English' : '中文';
  get<HTMLAnchorElement>('#docs').href = readmeUrl(language);
  get('#announce').textContent = '';
  tip.hidden = true;
  if (data.length) render();
}

function render() {
  map.setData(data);
  const sorted = [...data].sort((a, b) => b.value - a.value);
  const max = sorted[0]!.value;
  get('#count').textContent = String(data.reduce((n, point) => n + point.value, 0));
  get('#ranks').replaceChildren(...sorted.map(point => {
    const row = document.createElement('li');
    const name = document.createElement('span');
    name.textContent = label(point.id);
    const bar = document.createElement('i');
    const fill = document.createElement('b');
    fill.style.width = (point.value / max * 100) + '%';
    bar.append(fill);
    const count = document.createElement('em');
    count.textContent = String(point.value);
    row.append(name, bar, count);
    return row;
  }));
}

function loadPreset(index: number) {
  preset = index;
  data = items.map(([id, ...values]) => ({
    id, selector: `[data-key="${id}"]`,
    value: values[index]!,
  }));
  render();
}

function updateLayer() {
  overlay.style.opacity = visible.checked ? String(opacity.valueAsNumber / 100) : '0';
  get('#percent').textContent = opacity.value + '%';
  opacity.disabled = !visible.checked;
}

function layout(compact: boolean) {
  stage.classList.toggle('compact', compact);
  get('#wide').setAttribute('aria-pressed', String(!compact));
  get('#narrow').setAttribute('aria-pressed', String(compact));
  site.scrollTop = 0;
  map.refresh();
}

function inspect(button: HTMLElement) {
  const item = data.find(entry => entry.id === button.dataset.key)!;
  const box = button.getBoundingClientRect();
  tip.textContent = `${label(item.id)} · ${item.value} ${language === 'zh' ? '次' : 'clicks'}`;
  tip.hidden = false;
  tip.style.left = Math.max(6, Math.min(innerWidth - tip.offsetWidth - 6,
    box.left + (box.width - tip.offsetWidth) / 2)) + 'px';
  tip.style.top = (box.top > 45 ? box.top - tip.offsetHeight - 6 : box.bottom + 6) + 'px';
}

const hideTip = () => { tip.hidden = true; };
for (const button of site.querySelectorAll<HTMLButtonElement>('[data-key]')) {
  button.addEventListener('click', () => {
    data = data.map(item => item.id === button.dataset.key ?
      { ...item, value: item.value + 1 } : item);
    render();
    inspect(button);
    get('#announce').textContent = tip.textContent;
  }, options);
  button.addEventListener('pointerenter', () => inspect(button), options);
  button.addEventListener('focus', () => inspect(button), options);
  button.addEventListener('pointerleave', hideTip, options);
  button.addEventListener('blur', hideTip, options);
}
window.addEventListener('scroll', hideTip, { ...options, capture: true });
window.addEventListener('resize', hideTip, options);
document.addEventListener('keydown', event => { if (event.key === 'Escape') hideTip(); }, options);
get('#wide').addEventListener('click', () => layout(false), options);
get('#narrow').addEventListener('click', () => layout(true), options);
get('#shuffle').addEventListener('click', () => {
  loadPreset((preset + 1) % 3);
  get('#announce').textContent = copy.changed[language] + get('#ranks span').textContent;
}, options);
get('#reset').addEventListener('click', () => {
  visible.checked = true;
  opacity.value = '75';
  updateLayer();
  layout(false);
  loadPreset(0);
  get('#announce').textContent = copy.restored[language];
}, options);
get('#language').addEventListener('click', () => {
  const next = language === 'zh' ? 'en' : 'zh';
  params.set('lang', next);
  history.replaceState(history.state, '', '?' + params + location.hash);
  translate(next);
}, options);
window.addEventListener('languagechange', () => translate(detectLanguage()), options);
visible.addEventListener('change', updateLayer, options);
opacity.addEventListener('input', updateLayer, options);
translate(language);
loadPreset(0);
updateLayer();

if (import.meta.hot) import.meta.hot.dispose(() => { events.abort(); map.destroy(); });
