export type Language = 'en' | 'zh';

export function resolveLanguage(requested: string | null, preferences: readonly string[]): Language {
  if (requested === 'en' || requested === 'zh') return requested;
  for (const tag of preferences) {
    const base = tag.toLowerCase().split('-')[0];
    if (base === 'en' || base === 'zh') return base;
  }
  return 'en';
}

export function readmeUrl(language: Language) {
  const file = language === 'zh' ? 'README.md' : 'README.en.md';
  return `https://github.com/goumang2020/page-heatmap/blob/rewrite/typescript-heatmap/${file}`;
}

export const copy = {
  title: { zh: '页面热力图', en: 'Page heatmap' },
  intro: { zh: '点击示例页面中的元素，观察热斑和点击排行的变化。', en: 'Click a button or card in the preview to see the heatmap and rankings update.' },
  reset: { zh: '重置示例', en: 'Reset' },
  preview: { zh: '旅行网站示例', en: 'Travel site preview' },
  layout: { zh: '预览布局', en: 'Preview layout' },
  desktop: { zh: '桌面布局', en: 'Desktop layout' },
  mobile: { zh: '手机布局', en: 'Mobile layout' },
  site: { zh: '可点击的旅行页面', en: 'Interactive travel page' },
  places: { zh: '目的地', en: 'Destinations' },
  guide: { zh: '旅行攻略', en: 'Guides' },
  saved: { zh: '收藏夹', en: 'Favorites' },
  weekend: { zh: '周末出游', en: 'WEEKEND ESCAPES' },
  headline: { zh: '周末，去山野', en: 'Into the wild' },
  tagline: { zh: '循着松林与湖泊，走进旷野深处。', en: 'Follow the trail through pines and lakes.' },
  explore: { zh: '探索路线', en: 'Explore trails' },
  featured: { zh: '精选目的地', en: 'Featured trips' },
  all: { zh: '查看全部', en: 'View all' },
  dunes: { zh: '鸣沙山', en: 'Singing Dunes' },
  valley: { zh: '那拉提草原', en: 'Nalati Grassland' },
  coast: { zh: '东极岛', en: 'Dongji Island' },
  gansu: { zh: '甘肃 · 敦煌', en: 'Dunhuang, Gansu' },
  xinjiang: { zh: '新疆 · 伊犁', en: 'Ili, Xinjiang' },
  zhejiang: { zh: '浙江 · 舟山', en: 'Zhoushan, Zhejiang' },
  settings: { zh: '热力图设置', en: 'Heatmap settings' },
  show: { zh: '显示热力图', en: 'Show heatmap' },
  opacity: { zh: '不透明度', en: 'Opacity' },
  slider: { zh: '热力图不透明度', en: 'Heatmap opacity' },
  low: { zh: '低', en: 'Low' },
  high: { zh: '高', en: 'High' },
  ranking: { zh: '点击排行', en: 'Click rankings' },
  live: { zh: '实时', en: 'Live' },
  total: { zh: '总点击量', en: 'Total clicks' },
  shuffle: { zh: '切换模拟数据', en: 'Switch sample data' },
  note: { zh: '初始值为模拟数据，你的点击仅在当前页面生效。', en: 'The demo starts with sample data. Your clicks stay on this page.' },
  docs: { zh: '查看文档 ↗', en: 'Read the docs ↗' },
  changed: { zh: '已切换模拟数据，当前最热元素为', en: 'Sample data changed. Most clicks on ' },
  restored: { zh: '已重置示例', en: 'Demo reset' },
} satisfies Record<string, Record<Language, string>>;
