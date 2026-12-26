/* Languages. English text is written in the pages themselves. The other languages are in js/lang/.
   Each of those files lists the English text and its translation: 'Search': 'Buscar'.
   If you change an English sentence, change it in js/lang/ too. A sentence with '' there needs translation: people see the English one. */
(() => {
const FILES = { es: 'es', ko: 'ko', zh: 'zh-Hans' }, KEY = 'imminent-lang';
const read = f => { try { return f(); } catch { return null; } };
/* Which language? First the web address (?lang=es), then what the person chose before. */
const asked = new URLSearchParams(location.search).get('lang');
const saved = read(() => localStorage.getItem(KEY)) || read(() => JSON.parse(localStorage.getItem('imminent')).p.lang);
const lang = [asked, saved].find(x => x === 'en' || FILES[x]) || 'en';
if (asked === lang && asked !== saved) read(() => localStorage.setItem(KEY, lang));
document.documentElement.lang = FILES[lang] || 'en';
/* If the browser blocks saving, the web address carries the language to the next page. */
if (lang !== 'en' && read(() => localStorage.getItem(KEY)) !== lang) document.addEventListener('click', ev => { const a = ev.target.closest('a[href]'); if (a && a.origin === location.origin && a.pathname !== location.pathname) { const u = new URL(a.href); u.searchParams.set('lang', lang); a.href = u.href; } }, true);
let list = {}, waiting = lang === 'en' ? null : [];
const missing = new Set();
const Imminent = window.Imminent = {
  lang, missing, chosen: !!(asked || saved), locale: { en: 'en-US', es: 'es-US', ko: 'ko-KR', zh: 'zh-CN' }[lang],
  add: x => { list = x; },
  /* t('Step {k} of {n}', { k: 1, n: 3 }) gives the sentence in the chosen language. */
  t: (text, values) => { const now = list[text] || (lang !== 'en' && text && !(text in list) && missing.add(text), text); return values ? now.replace(/\{([\w ]+)\}/g, (all, k) => values[k] ?? all) : now; },
  /* The same, for text with [links](page.html) and **bold** words. */
  rich: (text, values) => Imminent.mark(Imminent.t(text, values)),
  /* 2-1-1 and 7-1-1 never break at the end of a line. */
  mark: text => text.replace(/\b[27]-1-1\b/g, '<span class="together">$&</span>').replace(/\*\*(.+?)\*\*/g, '<b>$1</b>').replace(/\[([^\]]+)\]\(([^)]+)\)/g, (all, name, url) => /^https/.test(url) ? `<a href="${url}" target="_blank" rel="noopener noreferrer">${name}<span class="vh"> ${Imminent.t('(opens another website)')}</span></a>` : `<a href="${url}">${name}</a>`),
  /* Runs the page code now, or after the language file has loaded. */
  run: page => { if (waiting) waiting.push(page); else page(); },
  setLang: next => {
    const kept = read(() => { localStorage.setItem(KEY, next); return localStorage.getItem(KEY) === next; });
    const url = new URL(location.href); url.searchParams.delete('lang'); if (!kept) url.searchParams.set('lang', next);
    if (url.href === location.href) location.reload(); else { location.href = url.href; if (url.hash) location.reload(); }
  }
};
if (waiting) {
  const go = () => { const pages = waiting; waiting = null; pages.forEach(p => p()); }, file = document.createElement('script');
  file.src = `js/lang/${lang}.js`;
  /* If the file does not load, the page still opens, in English. */
  file.onload = file.onerror = () => document.readyState === 'complete' ? go() : addEventListener('load', go, { once: true });
  document.head.append(file);
}
})();

/* Menu words and page names. */
DATA.words = {
en:{n:'English',menu:'Menu',close:'Close menu',explore:'Explore',language:'Language',proto:'Imminent is an educational prototype, not immigration or legal advice.'},
es:{n:'Español',menu:'Menú',close:'Cerrar menú',explore:'Explorar',language:'Idioma',proto:'Imminent es un prototipo educativo, no asesoría legal ni migratoria.'},
ko:{n:'한국어',menu:'메뉴',close:'메뉴 닫기',explore:'둘러보기',language:'언어',proto:'Imminent는 교육용 시제품이며 이민 또는 법률 자문을 제공하지 않습니다.'},
zh:{n:'中文',menu:'菜单',close:'关闭菜单',explore:'浏览',language:'语言',proto:'Imminent 是一个教育用原型，不提供移民或法律建议。'}};
DATA.pageNames = {
  home:{en:'Home',es:'Inicio',ko:'홈',zh:'首页'},
  timeline:{en:'Build your journey',es:'Arme su recorrido',ko:'내 여정 만들기',zh:'规划你的旅程'},
  journey:{en:'My Journey',es:'Mi recorrido',ko:'내 여정',zh:'我的旅程'},
  imm:{en:'Immigration Support',es:'Apoyo migratorio',ko:'이민 지원',zh:'移民支持'},
  lang:{en:'Language Learning',es:'Aprendizaje de idiomas',ko:'언어 학습',zh:'语言学习'},
  com:{en:'Communities',es:'Comunidades',ko:'커뮤니티',zh:'社区'},
  ice:{en:'ICE information',es:'Información sobre ICE',ko:'ICE 정보',zh:'ICE 信息'},
  circle:{en:'Community Circle',es:'Círculo comunitario',ko:'커뮤니티 모임',zh:'社区交流'},
  acc:{en:'Profile',es:'Perfil',ko:'프로필',zh:'个人资料'},
  more:{en:'More',es:'Más',ko:'더 보기',zh:'更多'}};
