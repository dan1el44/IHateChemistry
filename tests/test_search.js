'use strict';

/* Автономные Node-тесты локального поиска (dist/search.js + реальные данные сайта).
   Запуск: node tests/test_search.js */

const fs = require('fs');
const path = require('path');
const vm = require('vm');

const DIST = path.join(__dirname, '..', 'dist');
const ctx = { window: {}, console };
vm.createContext(ctx);
[
  'search.js',
  'data.js',
  'study_pack.js',
  'reference/cheatsheets.js',
  'reference/formulas.js',
  'reference/reactions.js',
  'reference/terms.js',
  'reference/compounds.js',
].forEach(file => {
  vm.runInContext(fs.readFileSync(path.join(DIST, file), 'utf8'), ctx, { filename: file });
});

const w = ctx.window;
const S = w.CHEM_SEARCH;
let checks = 0;
function check(cond, msg, extra) {
  checks++;
  if (!cond) {
    console.error('FAIL: ' + msg + (extra !== undefined ? ' :: ' + JSON.stringify(extra) : ''));
    throw new Error(msg);
  }
}
function same(a, b) { return JSON.stringify(a) === JSON.stringify(b); }

const index = S.buildSiteIndex({
  formulas: w.CHEM_FORMULAS,
  compounds: w.CHEM_COMPOUNDS,
  reactions: w.CHEM_REACTIONS,
  terms: w.CHEM_TERMS,
  cheatsheets: w.CHEAT_SHEETS,
  summaries: w.STUDY_PACK.topic_summaries,
  cards: w.TICKETS_DATA,
});
const counts = {};
for (const r of index.records) counts[r.type] = (counts[r.type] || 0) + 1;

check(w.CHEM_COMPOUNDS.length === 20, '20 карточек формул веществ');
check(counts.formula === w.CHEM_FORMULAS.length + w.CHEM_COMPOUNDS.length, 'все формулы и вещества в индексе', counts);
check(counts.reaction === w.CHEM_REACTIONS.length && counts.reaction === 56, '56 реакций', counts.reaction);
check(counts.term === w.CHEM_TERMS.length && counts.term === 131, '131 термин', counts.term);
check(counts.cheatsheet === 10, '10 шпаргалок', counts.cheatsheet);
check(counts.summary === 10, '10 конспектов', counts.summary);
check(counts.card === 106, '106 карточек', counts.card);
check(index.records.length === 419, 'всего 419 записей', index.records.length);

// Нормализация текста и формул
check(S.normalizeQuery('  H₂SO₄  ') === 'h2so4', 'Unicode-подстрочные индексы нормализуются к ASCII');
check(S.normalizeQuery('  СЕРНАЯ   КИСЛОТА ') === 'серная кислота', 'регистр и лишние пробелы нормализуются');
check(S.normalizeQuery('Ёжик  в  ТУМАНЕ') === 'ежик в тумане', 'ё/е и пробелы нормализуются');
check(S.plainText('$H_2SO_4$') === 'H2SO4', 'LaTeX с нижним индексом превращается в H2SO4', S.plainText('$H_2SO_4$'));
check(S.plainText('$\\mathrm{H_2SO_4}$') === 'H2SO4', '\\mathrm{H_2SO_4} превращается в H2SO4', S.plainText('$\\mathrm{H_2SO_4}$'));
check(/Δ\s*G/.test(S.plainText('$\\Delta G = \\Delta H - T\\Delta S$')), 'греческие символы LaTeX сохраняются', S.plainText('$\\Delta G = \\Delta H - T\\Delta S$'));
check(S.foldSearch('H₂SO₄').length === 'H₂SO₄'.length, 'foldSearch сохраняет длину строки для DOM-подсветки');
check(same(S.chemicalTokens('Co и CO и CO₂ и Cox и CH3COOH'), ['Co', 'CO', 'CO2', 'CH3COOH']), 'химические токены различают Co, CO, CO₂, Cox и CH3COOH', S.chemicalTokens('Co и CO и CO₂ и Cox и CH3COOH'));

// H2SO4 / H₂SO₄ / серная кислота
const rH2 = S.search(index, 'H2SO4');
const rH2sub = S.search(index, 'H₂SO₄');
const rName = S.search(index, 'серная кислота');
check(rH2.mode === 'exact' && rH2sub.mode === 'exact', 'H2SO4 и H₂SO₄ ищутся как формулы (exact)');
check(rH2.total === rH2sub.total && rH2.total >= 10, 'H2SO4 и H₂SO₄ дают одинаковый результат', [rH2.total, rH2sub.total]);
const h2Formula = rH2.groups.find(g => g.type === 'formula');
check(h2Formula && h2Formula.items[0].id === 'c-h2so4' && h2Formula.items[0].title === 'Серная кислота', 'первая формула по H2SO4 — карточка серной кислоты', h2Formula && h2Formula.items[0]);
check(h2Formula.items[0].topic === 'Растворы', 'у результата показана тема');
check(h2Formula.items[0].snippetHtml.includes('<mark class="gs-hit">H2SO4</mark>'), 'фрагмент содержит безопасную подсветку H2SO4');
check(h2Formula.items[0].href === '#reference?section=formulas&item=c-h2so4', 'постоянная ссылка на карточку вещества');
check(same(rH2.groups.map(g => g.type), ['formula', 'reaction', 'term', 'cheatsheet', 'summary', 'card']), 'результаты сгруппированы по типам в фиксированном порядке', rH2.groups.map(g => g.type));
check(rName.groups.some(g => g.type === 'formula' && g.items.some(i => i.id === 'c-h2so4')), '«серная кислота» находит ту же формулу');
check(rH2.flat.every(i => i.titleHtml !== undefined && i.snippetHtml !== undefined && i.topic && i.href), 'у каждого результата есть название, фрагмент, тема и ссылка');
check(S.search(index, '  СЕРНАЯ   КИСЛОТА ').groups.some(g => g.items.some(i => i.id === 'c-h2so4')), 'регистр и пробелы в запросе не мешают');
check(S.search(index, 'H2SO4').flat[0].id === 'c-h2so4', 'точное совпадение формулы в приоритете');

// Реакции: реагент, продукт, название, тип
const rPb = S.search(index, 'PbSO4');
const rPbReactions = rPb.groups.find(g => g.type === 'reaction');
check(rPbReactions && rPbReactions.items.some(i => i.id === 'r-electrochem-lead-sulfation'), 'реакция находится по продукту PbSO4');
check(rH2.groups.find(g => g.type === 'reaction').items.some(i => i.id === 'r-electrochem-lead-sulfation'), 'реакция с H2SO4 находится по реагенту');
check(S.search(index, 'Сульфатация оксида свинца').flat.some(i => i.type === 'reaction' && i.id === 'r-electrochem-lead-sulfation'), 'реакция находится по названию');
const rType = S.search(index, 'образование сульфата свинца');
check(rType.groups.some(g => g.type === 'reaction' && g.items.some(i => i.id === 'r-electrochem-lead-sulfation')), 'реакция находится по типу');
const rReaction = rPb.flat.find(i => i.id === 'r-electrochem-lead-sulfation');
check(rReaction.href === '#reference?section=reactions&item=r-electrochem-lead-sulfation', 'постоянная ссылка на реакцию');
check(rReaction.snippetHtml.includes('<mark class="gs-hit">PbSO4</mark>'), 'подсветка продукта во фрагменте реакции');

// Термины: синонимы
const rSyn = S.search(index, 'схлопывание золя');
check(rSyn.groups.length === 1 && rSyn.groups[0].type === 'term' && rSyn.groups[0].items[0].id === 't-colloid-coagulation', 'термин находится по синониму «схлопывание золя»', rSyn.flat.map(i => i.id));
check(rSyn.flat[0].title === 'Коагуляция' && rSyn.flat[0].snippetHtml.includes('<mark class="gs-hit">схлопывание золя</mark>'), 'в результате — термин и подсвеченный синоним');
check(rSyn.flat[0].href === '#reference?section=terms&item=t-colloid-coagulation', 'постоянная ссылка на термин');
const synTerm = w.CHEM_TERMS.find(t => t.term === 'Адсорбтив');
const syn = synTerm.synonyms.find(s => s && s.toLowerCase() !== synTerm.term.toLowerCase());
check(S.search(index, syn).flat.some(i => i.type === 'term' && i.id === synTerm.id), 'любой синоним термина из данных находит термин', syn);

// Регистр формул: CO ≠ Co
const rCO = S.search(index, 'CO');
const rCo = S.search(index, 'Co');
const coIds = rCO.groups.find(g => g.type === 'formula').items.map(i => i.id);
const coElementIds = rCo.flat.map(i => i.id);
check(coIds.includes('c-co') && !coIds.includes('c-co-element'), 'CO находит оксид углерода(II), а не кобальт', coIds);
check(coElementIds.includes('c-co-element') && !coElementIds.includes('c-co') && !coElementIds.includes('c-co2'), 'Co находит только кобальт, не CO/CO₂', coElementIds);
check(!rCo.flat.some(i => /Уравнение Нернста/.test(i.title) || i.id === 't-electrochem-nernst'), 'Co не находит «Cox» в уравнении Нернста', rCo.flat.map(i => i.title));
check(rCO.total < 25 && rCo.total <= 3, 'точечные совпадения формул не раздувают выдачу', [rCO.total, rCo.total]);
const rCoLower = S.search(index, 'co');
check(rCoLower.groups.some(g => g.items.some(i => i.id === 'c-co')) && rCoLower.groups.some(g => g.items.some(i => i.id === 'c-co-element')), 'строчный запрос co может давать дополнительные совпадения без учёта регистра');
check(coIds.every(id => id !== 'c-ch3cooh' && id !== 'c-na2co3'), 'CO не смешивается с формулами, где буквы CO — часть другой формулы', coIds);

// Ё/е
const rYo1 = S.search(index, 'твёрдого тела');
const rYo2 = S.search(index, 'твердого тела');
check(rYo1.total > 0 && rYo1.total === rYo2.total, 'поиск не зависит от ё/е', [rYo1.total, rYo2.total]);

// Шпаргалки, конспекты, карточки и ссылки
const rCheat = S.search(index, 'электрохимия потенциалы электролиз');
const cheat = rCheat.flat.find(i => i.type === 'cheatsheet');
check(!!cheat && cheat.href.startsWith('#reference?section=cheatsheets&item=cheat-'), 'шпаргалка находится и имеет постоянную ссылку', cheat && cheat.href);
const rSummary = S.search(index, 'энтропия');
check(rSummary.groups.some(g => g.type === 'summary' && g.items.some(i => i.href.startsWith('#summaries?topic='))), 'конспект находится и имеет постоянную ссылку');
const cardHit = rH2.groups.find(g => g.type === 'card').items[0];
check(cardHit && cardHit.href.startsWith('#cards?card=') && cardHit.href.includes('reveal=1'), 'карточка находится и имеет постоянную ссылку с раскрытием', cardHit && cardHit.href);
check(cardHit.snippetHtml.includes('<mark class="gs-hit">') || cardHit.titleHtml.includes('<mark class="gs-hit">'), 'у карточки подсвечено совпадение');

// Пустой результат
const rEmpty = S.search(index, 'жжжъыъ');
check(rEmpty.total === 0 && rEmpty.groups.length === 0 && rEmpty.flat.length === 0 && !rEmpty.tooShort, 'пустой результат корректен');
check(S.search(index, ' ').tooShort === true && S.search(index, 'x').tooShort === true, 'слишком короткий запрос не ищется');

// Безопасность подсветки: запрос и данные не вставляются как HTML
const xss = '<img src=x onerror=alert(1)>';
const h = S.highlightHtml('Текст ' + xss + ' конец', xss);
check(!h.includes('<img') && h.includes('&lt;img') && h.includes('<mark class="gs-hit">'), 'highlightHtml экранирует опасный текст');
const hs = S.highlightSnippet('Текст <script>alert(1)</script> и <b>жирный</b>', 'script');
check(!hs.includes('<script>') && hs.includes('&lt;') && hs.includes('&gt;') && hs.includes('<mark class="gs-hit">script</mark>'), 'highlightSnippet не вставляет HTML из данных');
const rXss = S.search(index, xss);
check(!JSON.stringify(rXss.groups).includes('<img') && rXss.flat.every(i => !i.titleHtml.includes('<img') && !i.snippetHtml.includes('<img')), 'результаты поиска не содержат неэкранированный запрос');
const rQuote = S.search(index, '" onmouseover="alert(1)');
check(!JSON.stringify(rQuote.groups).includes('onmouseover="alert'), 'кавычки в запросе не ломают разметку');
const normSnip = S.highlightSnippet('  Много   пробелов   и ЁЖИК  ', 'много пробелов и ежик');
check(normSnip.includes('<mark class="gs-hit">') && normSnip.includes('ЁЖИК'), 'подсветка учитывает пробелы и ё/е, сохраняя исходный текст');

console.log('ALL SEARCH TESTS PASSED (' + checks + ' checks, ' + index.records.length + ' indexed records)');
