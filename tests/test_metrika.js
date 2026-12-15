'use strict';

/* Автономные Node-тесты необязательной интеграции Яндекс Метрики (dist/metrika.js).
   Проверяют пустой/неверный ID (скрипт не загружается), один init с нужными
   опциями, безопасный trackGoal и белый список параметров.
   Запуск: node tests/test_metrika.js */

const fs = require('fs');
const path = require('path');
const vm = require('vm');

const code = fs.readFileSync(path.join(__dirname, '..', 'dist', 'metrika.js'), 'utf8');
let checks = 0;
function check(cond, msg, extra) {
  checks++;
  if (!cond) {
    console.error('FAIL: ' + msg + (extra !== undefined ? ' :: ' + JSON.stringify(extra) : ''));
    throw new Error(msg);
  }
}
function same(a, b) { return JSON.stringify(a) === JSON.stringify(b); }

function makeDoc() {
  const appended = [];
  const scripts = [];
  return {
    readyState: 'complete',
    _appended: appended,
    _scripts: scripts,
    head: { appendChild(el) { appended.push(el); return el; } },
    documentElement: { appendChild(el) { appended.push(el); return el; } },
    getElementsByTagName(tag) { return tag === 'script' ? scripts : []; },
    createElement(tag) { return { tagName: String(tag).toUpperCase(), src: '', async: false }; },
    addEventListener() {}
  };
}

function boot(cfg, opts) {
  const options = opts || {};
  const win = { CHEM_CONFIG: cfg };
  const doc = makeDoc();
  if (options.ym) win.ym = options.ym;
  const ctx = { window: win, document: doc, console };
  ctx.globalThis = ctx;
  vm.createContext(ctx);
  vm.runInContext(code, ctx, { filename: 'metrika.js' });
  return { win, doc, api: win.CHEM_METRIKA };
}

// --- Пустой ID: ничего не загружаем и не вызываем -------------------------
{
  const calls = [];
  const b = boot({ yandexMetrikaId: '' }, { ym: function () { calls.push(Array.from(arguments)); } });
  check(b.api.enabled === false && b.api.id === '', 'пустой ID отключает интеграцию');
  check(b.doc._appended.length === 0, 'при пустом ID скрипт Метрики не вставляется');
  check(calls.length === 0, 'при пустом ID пользовательская заглушка ym не вызывается');
  check(b.api.trackGoal('molar_mass_calculated') === false, 'trackGoal безопасен без счётчика');
  check(b.api.isInitialized() === false, 'счётчик не инициализирован');
}

// --- Неверные ID -----------------------------------------------------------
for (const bad of ['abc', '12abc', '<script>', '000123', '-5', '123 45', '12345678901234567890', '12;alert(1)']) {
  const calls = [];
  const b = boot({ yandexMetrikaId: bad }, { ym: function () { calls.push(Array.from(arguments)); } });
  check(b.api.enabled === false && b.api.id === '', 'неверный ID отклонён: ' + JSON.stringify(bad));
  check(b.doc._appended.length === 0 && calls.length === 0, 'для неверного ID нет загрузки и вызовов: ' + JSON.stringify(bad));
}
{
  const b = boot({});
  check(b.api.enabled === false && b.doc._appended.length === 0, 'отсутствующий yandexMetrikaId эквивалентен пустому');
}

// --- Валидный ID: один init, один скрипт, нужные опции ---------------------
{
  const calls = [];
  const b = boot({ yandexMetrikaId: ' 12345678 ' }, { ym: function () { calls.push(Array.from(arguments)); } });
  check(b.api.enabled === true && b.api.id === '12345678', 'числовой ID с пробелами по краям принимается');
  check(calls.length === 1 && calls[0][0] === '12345678' && calls[0][1] === 'init', 'ровно один init для счётчика', calls);
  check(same(calls[0][2], { clickmap: true, trackLinks: true, accurateTrackBounce: true, webvisor: false }), 'опции init точно соответствуют ТЗ', calls[0][2]);
  check(calls.every(c => c[1] !== 'hit'), 'init не добавляет pageview-hit');
  check(b.doc._appended.length === 1 && b.doc._appended[0].async === true, 'загружается один async-скрипт');
  check(b.doc._appended[0].src === 'https://mc.yandex.ru/metrika/tag.js?id=12345678', 'URL скрипта содержит только валидный ID', b.doc._appended[0].src);
  b.api.init();
  b.api.init();
  check(calls.length === 1 && b.doc._appended.length === 1, 'повторный init не создаёт второй счётчик');

  // Цели и белый список параметров
  calls.length = 0;
  b.api.trackGoal('molar_mass_calculated', { formula: 'H2SO4', answer: '98,072', mass: 98 });
  check(calls.length === 1 && same(calls[0], ['12345678', 'reachGoal', 'molar_mass_calculated']), 'molar_mass_calculated не передаёт формулу и результат', calls[0]);
  check(!JSON.stringify(calls[0]).includes('H2SO4'), 'в вызове цели нет формулы');

  calls.length = 0;
  const okSearch = b.api.trackGoal('global_search_performed', { query: 'серная кислота', query_length: 14, result_count: 2, results: ['secret'] });
  check(okSearch === true && same(calls[0], ['12345678', 'reachGoal', 'global_search_performed', { query_length: 14, result_count: 2 }]), 'global_search_performed передаёт только query_length и result_count', calls[0]);
  check(!JSON.stringify(calls[0]).includes('серная'), 'текст поискового запроса не уходит в Метрику');

  calls.length = 0;
  b.api.trackGoal('global_search_result_opened', { result_type: 'formula', result_id: 'c-h2so4', query: 'H2SO4', formula: 'H2SO4' });
  check(same(calls[0], ['12345678', 'reachGoal', 'global_search_result_opened', { result_type: 'formula', result_id: 'c-h2so4' }]), 'у перехода из поиска только result_type и result_id', calls[0]);

  calls.length = 0;
  b.api.trackGoal('element_details_opened', { atomic_number: 27, name: 'Кобальт' });
  check(same(calls[0], ['12345678', 'reachGoal', 'element_details_opened', { atomic_number: 27 }]), 'element_details_opened передаёт только atomic_number', calls[0]);

  calls.length = 0;
  b.api.trackGoal('solubility_cell_opened', { cation: 'Na', anion: 'Cl', formula: 'NaCl' });
  check(same(calls[0], ['12345678', 'reachGoal', 'solubility_cell_opened', { cation: 'Na', anion: 'Cl' }]), 'solubility_cell_opened передаёт только cation и anion', calls[0]);

  calls.length = 0;
  b.api.trackGoal('cheatsheet_opened', { topic_id: 'cheat-electrochem', text: '...' });
  check(same(calls[0], ['12345678', 'reachGoal', 'cheatsheet_opened', { topic_id: 'cheat-electrochem' }]), 'cheatsheet_opened передаёт только topic_id', calls[0]);

  calls.length = 0;
  b.api.trackGoal('cheatsheet_printed', { scope: 'cheatsheets', html: '...' });
  check(same(calls[0], ['12345678', 'reachGoal', 'cheatsheet_printed', { scope: 'cheatsheets' }]), 'cheatsheet_printed передаёт только scope', calls[0]);

  calls.length = 0;
  b.api.trackGoal('calculation_task_started', { answer: '42', prompt: '...' });
  b.api.trackGoal('calculation_task_solved');
  b.api.trackGoal('calculation_solution_revealed');
  b.api.trackGoal('periodic_table_opened');
  b.api.trackGoal('solubility_table_opened');
  b.api.trackGoal('global_search_opened');
  check(calls.length === 6 && calls.every(c => c.length === 3), 'цели без параметров вызываются без четвёртого аргумента', calls);

  calls.length = 0;
  check(b.api.trackGoal('unknown_goal', { query: 'x' }) === false && calls.length === 0, 'неизвестная цель не отправляется');
  check(b.api.trackGoal('global_search_performed', 'not-an-object') === true && calls.length === 1 && calls[0].length === 3, 'мусорные параметры отбрасываются без ошибки');
  check(same(b.api.goals.slice().sort(), [
    'calculation_solution_revealed', 'calculation_task_solved', 'calculation_task_started',
    'cheatsheet_opened', 'cheatsheet_printed', 'element_details_opened',
    'global_search_opened', 'global_search_performed', 'global_search_result_opened',
    'molar_mass_calculated', 'periodic_table_opened', 'solubility_cell_opened',
    'solubility_table_opened'
  ]), 'зарегистрированы все 13 целей', b.api.goals);

  const throwing = boot({ yandexMetrikaId: '777' }, { ym: function () { throw new Error('boom'); } });
  check(throwing.api.trackGoal('molar_mass_calculated') === false, 'исключение заглушки ym не ломает сайт');
}

// --- Без заглушки ym создаётся очередь-заглушка, как в штатном сниппете ---
{
  const b = boot({ yandexMetrikaId: '55555' });
  check(typeof b.win.ym === 'function' && Array.isArray(b.win.ym.a) && b.win.ym.a.length === 1, 'без готового ym создаётся очередь с одним init');
  const initCall = Array.from(b.win.ym.a[0]);
  check(initCall[0] === '55555' && initCall[1] === 'init' && initCall[2].webvisor === false, 'в очереди лежит корректный init');
  check(b.api.trackGoal('global_search_opened') === true && b.win.ym.a.length === 2, 'цель попадает в очередь ym');
}

// --- Числовой ID тоже принимается ------------------------------------------
{
  const b = boot({ yandexMetrikaId: 9876543210 });
  check(b.api.enabled === true && b.api.id === '9876543210', 'числовой ID приводится к строке');
  check(b.doc._appended[0].src.includes('tag.js?id=9876543210'), 'URL содержит числовой ID');
}

console.log('ALL METRIKA TESTS PASSED (' + checks + ' checks)');
