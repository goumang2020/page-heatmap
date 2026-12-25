import { CanvasRenderer, PageHeatmap, type HeatDatum } from '../src/index';

const get = <T extends HTMLElement = HTMLElement>(selector: string) =>
  document.querySelector<T>(selector)!;
const items = [
  ['explore', '探索路线', 98, 35, 57],
  ['places', '目的地', 60, 88, 42],
  ['guide', '旅行攻略', 32, 28, 95],
  ['saved', '收藏夹', 18, 53, 39],
  ['all', '查看全部', 44, 22, 61],
  ['dunes', '鸣沙山', 54, 48, 76],
  ['valley', '那拉提草原', 79, 56, 22],
  ['coast', '东极岛', 39, 98, 51],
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
  return items.find(item => item[0] === id)![1];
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
  data = items.map(item => ({
    id: item[0], selector: `[data-key="${item[0]}"]`,
    value: [item[2], item[3], item[4]][index]!,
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
  tip.textContent = `${label(item.id)} · ${item.value} 次`;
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
  get('#announce').textContent = '已切换模拟数据，当前最热元素为' + get('#ranks span').textContent;
}, options);
get('#reset').addEventListener('click', () => {
  visible.checked = true;
  opacity.value = '75';
  updateLayer();
  layout(false);
  loadPreset(0);
  get('#announce').textContent = '已重置示例';
}, options);
visible.addEventListener('change', updateLayer, options);
opacity.addEventListener('input', updateLayer, options);
loadPreset(0);
updateLayer();

if (import.meta.hot) import.meta.hot.dispose(() => { events.abort(); map.destroy(); });
