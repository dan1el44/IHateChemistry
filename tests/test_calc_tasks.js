'use strict';

/*
 * Автономные тесты банка расчётных задач (dist/calc_tasks.js).
 * Запуск: node tests/test_calc_tasks.js
 *
 * Для каждого шаблона проверяются все три уровня сложности на нескольких
 * seed'ах: условие/подсказка/шаги без NaN, четыре шага решения, корректность
 * ответа по независимой формуле из params, разумные физические диапазоны,
 * разбор запятой/точки, допуск и отклонение неверного ввода.
 */

const C = require('../dist/calc_tasks.js');

let checks = 0;
const failures = [];
function ok(cond, msg) {
  checks++;
  if (!cond) {
    failures.push(msg);
    console.log('FAIL: ' + msg);
  }
}

function near(a, b, eps) {
  return Math.abs(a - b) <= (eps == null ? 1e-7 : eps);
}

// ---------------------------------------------------------------------------
// 1. Структура
// ---------------------------------------------------------------------------

ok(C.version === 1, 'версия банка задач');
ok(Array.isArray(C.levels) && C.levels.length === 3, 'три уровня сложности');
ok(C.levels.map(l => l.id).join(',') === 'easy,medium,hard', 'id уровней easy/medium/hard');
ok(Array.isArray(C.topics) && C.topics.length === 6, 'шесть тем');
ok(C.topics.map(t => t.id).join(',') === 'stoich,solutions,gases,thermo,equilibrium,electro', 'id шести тем');

const TEMPLATE_COUNT = C.templates.length;
ok(TEMPLATE_COUNT === 19, 'всего 19 шаблонов (получено ' + TEMPLATE_COUNT + ')');
ok(C.templateCount === TEMPLATE_COUNT, 'templateCount совпадает');

const ids = new Set();
for (const topic of C.topics) {
  ok(topic.templates.length >= 3, `в теме «${topic.title}» минимум 3 шаблона`);
  ok(!!topic.title && !!topic.description, `у темы «${topic.id}» есть название и описание`);
  for (const tpl of topic.templates) {
    ok(!ids.has(tpl.id), 'id шаблона уникален: ' + tpl.id);
    ids.add(tpl.id);
    ok(!!tpl.title && typeof tpl.generate === 'function', 'шаблон ' + tpl.id + ' имеет title и generate');
    ok(tpl.topic === topic.id, 'шаблон ' + tpl.id + ' привязан к своей теме');
  }
}
ok(ids.size === TEMPLATE_COUNT, 'все id шаблонов уникальны');
ok(TEMPLATE_COUNT >= 6 * 3, 'минимум по три шаблона на тему');

// ---------------------------------------------------------------------------
// 2. Независимая проверка ответа по params
// ---------------------------------------------------------------------------

function sumSide(list) {
  return (list || []).reduce((acc, s) => acc + s.coef * s.dhf, 0);
}

function verifyParams(id, p) {
  const problems = [];
  const positive = (v, name) => { if (!(Number.isFinite(v) && v > 0)) problems.push(name + '=' + v); };
  let expected = NaN;

  switch (id) {
    case 'stoich-mass-product':
      positive(p.mMetal, 'mMetal'); positive(p.Mm, 'Mm'); positive(p.Mo, 'Mo');
      positive(p.cm, 'cm'); positive(p.co, 'co');
      expected = p.mMetal / p.Mm * (p.co / p.cm) * p.Mo;
      break;
    case 'stoich-yield':
      positive(p.mMetal, 'mMetal'); positive(p.Mm, 'Mm'); positive(p.Mo, 'Mo');
      positive(p.yieldPct, 'yieldPct');
      if (!(p.yieldPct > 0 && p.yieldPct <= 100)) problems.push('yieldPct вне (0;100]');
      expected = p.mMetal / p.Mm * (p.co / p.cm) * p.Mo * p.yieldPct / 100;
      break;
    case 'stoich-gas-volume':
      positive(p.mMass, 'mMass'); positive(p.Ms, 'Ms'); positive(p.cs, 'cs'); positive(p.cg, 'cg');
      if (!p.gas) problems.push('нет газа');
      expected = p.mMass / p.Ms * (p.cg / p.cs) * C.constants.VM;
      break;
    case 'solutions-mass-fraction':
      positive(p.mWater, 'mWater'); positive(p.mSalt, 'mSalt');
      expected = p.mSalt / (p.mWater + p.mSalt) * 100;
      if (!(expected > 0 && expected < 16)) problems.push('массовая доля вне физичного диапазона: ' + expected);
      break;
    case 'solutions-dilution':
      positive(p.mSolution, 'mSolution'); positive(p.omega1, 'omega1'); positive(p.vWater, 'vWater');
      expected = (p.mSolution * p.omega1 / 100) / (p.mSolution + p.vWater) * 100;
      if (!(p.omega1 > 0 && p.omega1 <= 15.01)) problems.push('omega1 вне (0;15]: ' + p.omega1);
      if (!(expected > 0 && expected < p.omega1)) problems.push('omega2 не меньше omega1');
      break;
    case 'solutions-molarity':
      positive(p.mass, 'mass'); positive(p.MM, 'MM'); positive(p.volumeMl, 'volumeMl');
      expected = (p.mass / p.MM) / (p.volumeMl / 1000);
      if (!(expected > 0 && expected <= 1.1)) problems.push('молярная концентрация вне разумного диапазона: ' + expected);
      break;
    case 'gases-volume-from-mass':
      positive(p.mass, 'mass'); positive(p.MM, 'MM');
      expected = p.mass / p.MM * C.constants.VM;
      break;
    case 'gases-clapeyron':
      positive(p.mass, 'mass'); positive(p.MM, 'MM'); positive(p.volumeL, 'volumeL');
      if (!(p.tempC + 273 > 0)) problems.push('отрицательная температура в кельвинах');
      expected = (p.mass / p.MM) * C.constants.R_KPA * (p.tempC + 273) / p.volumeL;
      if (!(expected >= 30 && expected <= 450)) problems.push('давление вне 30–450 кПа: ' + expected);
      break;
    case 'gases-combined':
      positive(p.v1, 'v1'); positive(p.p1, 'p1'); positive(p.p2, 'p2');
      if (!(p.t1 + 273 > 0 && p.t2 + 273 > 0)) problems.push('температура ниже абсолютного нуля');
      expected = p.v1 * p.p1 * (p.t2 + 273) / (p.p2 * (p.t1 + 273));
      if (!(expected > 0 && expected <= 250)) problems.push('V2 вне разумного диапазона: ' + expected);
      break;
    case 'gases-mixture':
      positive(p.phi1, 'phi1'); positive(p.M1, 'M1'); positive(p.M2, 'M2');
      if (!(p.phi1 > 0 && p.phi1 < 100)) problems.push('phi1 вне (0;100)');
      expected = (p.phi1 * p.M1 + (100 - p.phi1) * p.M2) / 100;
      break;
    case 'thermo-combustion-heat':
      positive(p.mass, 'mass'); positive(p.MM, 'MM'); positive(p.Qeq, 'Qeq'); positive(p.coef, 'coef');
      expected = p.mass / p.MM * p.Qeq / p.coef;
      break;
    case 'thermo-heating-water':
      positive(p.mass, 'mass'); positive(p.c, 'c');
      if (!(p.t2 > p.t1)) problems.push('t2 <= t1');
      if (!(p.t1 > 0 && p.t2 <= 100)) problems.push('вода вне жидкого диапазона температур: ' + p.t1 + '–' + p.t2);
      expected = p.mass * p.c * (p.t2 - p.t1) / 1000;
      break;
    case 'thermo-hess':
      if (!Array.isArray(p.left) || !Array.isArray(p.right)) problems.push('нет левой/правой части Гесса');
      expected = sumSide(p.right) - sumSide(p.left);
      if (!(p.scale >= 1)) problems.push('scale < 1');
      break;
    case 'kinetics-rate-change':
      positive(p.deltaC, 'deltaC'); positive(p.tSec, 'tSec');
      if (!(p.c0 > p.c1 && p.c1 > 0)) problems.push('концентрации должны уменьшаться и быть > 0');
      if (!near(p.c0 - p.c1, p.deltaC, 1e-9)) problems.push('deltaC не совпадает с c0-c1');
      expected = p.deltaC / p.tSec;
      break;
    case 'kinetics-rate-law':
      positive(p.k, 'k'); positive(p.cA, 'cA'); positive(p.cB, 'cB');
      expected = p.k * p.cA * p.cA * p.cB;
      break;
    case 'equilibrium-constant':
      positive(p.h2, 'h2'); positive(p.i2, 'i2'); positive(p.hi, 'hi');
      expected = p.hi * p.hi / (p.h2 * p.i2);
      break;
    case 'electro-faraday-mass':
      positive(p.MM, 'MM'); positive(p.n, 'n'); positive(p.current, 'current'); positive(p.timeMin, 'timeMin');
      expected = p.MM * p.current * p.timeMin * 60 / (p.n * C.constants.F_CONST);
      break;
    case 'electro-faraday-gas':
      positive(p.current, 'current'); positive(p.timeMin, 'timeMin');
      expected = (p.current * p.timeMin * 60 / C.constants.F_CONST / 2) * C.constants.VM;
      break;
    case 'electro-emf':
      if (!(p.phiC > p.phiA)) problems.push('катод не положительнее анода');
      if (!p.cathode || !p.anode || p.cathode === p.anode) problems.push('электроды не определены');
      expected = p.phiC - p.phiA;
      if (!(expected > 0)) problems.push('ЭДС <= 0');
      break;
    default:
      problems.push('нет независимой проверки для ' + id);
  }
  return { expected, problems };
}

// ---------------------------------------------------------------------------
// 3. Прогон каждого шаблона × уровня × нескольких seed'ов
// ---------------------------------------------------------------------------

const SEEDS = [1, 2, 3, 7, 13, 29, 97, 271, 1009, 2027, 7919, 65537, 1234567, 42424242, 987654321, 3141592653, 2718281828, 3735928559, 1618033988, 2147483647];
const promptSets = {};
let generated = 0;

for (const topic of C.topics) {
  for (const tpl of topic.templates) {
    const key = tpl.id;
    const variants = { easy: new Set(), medium: new Set(), hard: new Set() };
    const answers = { easy: new Set(), medium: new Set(), hard: new Set() };
    for (const level of C.levels) {
      for (let k = 0; k < SEEDS.length; k++) {
        const seed = (SEEDS[k] ^ (k * 0x9E3779B1)) >>> 0;
        let task;
        try {
          task = tpl.generate(level.id, C.createRng(seed));
        } catch (err) {
          ok(false, `${key}/${level.id} seed=${seed}: исключение ${err.message}`);
          continue;
        }
        generated++;
        const tag = `${key}/${level.id} seed=${seed}`;
        ok(task && typeof task === 'object', tag + ': результат — объект');
        if (!task) continue;

        // Четыре шага: формула, подстановка, расчёт, ответ.
        ok(Array.isArray(task.steps) && task.steps.length === 4, tag + ': четыре шага решения');
        if (Array.isArray(task.steps)) {
          ok(task.steps.map(s => s.kind).join(',') === 'formula,substitution,calculation,answer', tag + ': порядок шагов');
          ok(task.steps.map(s => s.label).join(',') === 'Формула,Подстановка,Расчёт,Ответ', tag + ': подписи шагов');
          ok(task.steps.every(s => typeof s.text === 'string' && s.text.trim().length > 0), tag + ': шаги не пустые');
        }

        // Текст без NaN/undefined/Infinity.
        const texts = [task.prompt, task.hint].concat((task.steps || []).map(s => s.text));
        ok(texts.every(x => typeof x === 'string' && x.trim().length > 0), tag + ': тексты не пустые');
        ok(texts.every(x => !/NaN|undefined|Infinity|null/.test(x)), tag + ': нет NaN/undefined в текстах');

        // Ответ и допуск.
        const ans = task.answer;
        ok(!!ans && Number.isFinite(ans.value), tag + ': числовой ответ');
        ok(!!ans && Number.isInteger(ans.decimals) && ans.decimals >= 0 && ans.decimals <= 6, tag + ': decimals');
        ok(!!ans && typeof ans.unit === 'string', tag + ': unit — строка');
        ok(!!ans && Number.isFinite(ans.tolerance) && ans.tolerance > 0, tag + ': положительный допуск');
        if (ans) {
          const expectTol = Math.max(0.5 * Math.pow(10, -ans.decimals), Math.abs(ans.value) * 0.005);
          ok(near(ans.tolerance, expectTol, 1e-9), tag + ': допуск = max(½ последнего разряда, 0,5 %)');
          ok(task.steps && task.steps[3] && task.steps[3].text.indexOf(C.formatAnswer(ans)) !== -1, tag + ': шаг ответа содержит ответ с единицами и округлением');
          ok(/Ответ округли до /.test(task.prompt), tag + ': условие содержит требование округления');
          if (ans.unit) ok(task.prompt.indexOf(ans.unit) !== -1, tag + ': единица ответа указана в условии');
          ok(task.hint.indexOf(C.formatAnswer(ans)) === -1, tag + ': подсказка не раскрывает ответ');
          ok(C.checkAnswer(task, C.formatNumber(ans.value, ans.decimals)).ok, tag + ': эталонный ответ принимается');
        }

        // Независимая арифметика и физическая осмысленность.
        const v = verifyParams(key, task.params || {});
        ok(v.problems.length === 0, tag + ': физические ограничения — ' + v.problems.join('; '));
        if (ans && Number.isFinite(v.expected)) {
          const rounded = C.roundTo(v.expected, ans.decimals);
          ok(near(rounded, ans.value, 1e-8), `${tag}: ответ ${ans.value} не совпадает с пересчётом ${rounded}`);
        }

        if (k < 12) {
          variants[level.id].add(task.prompt);
          answers[level.id].add(C.formatAnswer(ans));
        }
      }
    }
    promptSets[key] = variants;
    for (const level of C.levels) {
      ok(variants[level.id].size >= 3, `${key}/${level.id}: несколько разных вариантов (${variants[level.id].size})`);
    }
    // Сложность должна реально менять пространство вариантов.
    const hardOnly = Array.from(variants.hard).filter(p => !variants.easy.has(p));
    ok(hardOnly.length > 0, `${key}: сложный уровень даёт варианты, отличные от лёгкого`);
  }
}

ok(generated === TEMPLATE_COUNT * 3 * SEEDS.length, `сгенерировано ${generated} задач (ожидалось ${TEMPLATE_COUNT * 3 * SEEDS.length})`);

// ---------------------------------------------------------------------------
// 4. Публичный generate(): тема, уровень, метаданные
// ---------------------------------------------------------------------------

for (const topic of C.topics) {
  for (const level of C.levels) {
    const t = C.generate(topic.id, level.id, 20261216);
    ok(!!t && t.topicId === topic.id && t.levelId === level.id, `generate(${topic.id}, ${level.id}) возвращает выбранные тему и уровень`);
    ok(!!t && topic.templates.some(x => x.id === t.templateId), 'generate выбирает шаблон только из выбранной темы');
    ok(!!t && t.topicTitle === topic.title && t.levelTitle === level.title && !!t.templateTitle, 'generate заполняет метаданные');
    ok(!!t && /^\d+$/.test(String(t.seed)), 'generate сохраняет seed');
  }
}
{
  const a = C.generate('solutions', 'medium', 555);
  const b = C.generate('solutions', 'medium', 555);
  ok(JSON.stringify(a) === JSON.stringify(b), 'generate с одним seed детерминирован');
  const c = C.generate('solutions', 'medium', 556);
  ok(a.id !== c.id || JSON.stringify(a.params) !== JSON.stringify(c.params), 'разные seed дают разные варианты');
  const d = C.generate('нет-такой-темы', 'нет-такого-уровня', 5);
  ok(!!d && d.topicId === C.topics[0].id && d.levelId === 'easy', 'неизвестные тема/уровень подменяются значениями по умолчанию');
  ok(C.generate('gases', 'medium') !== null, 'generate без seed использует Math.random');
}

// ---------------------------------------------------------------------------
// 5. Ввод ответа: запятая, точка, пробелы, минус, мусор, допуск
// ---------------------------------------------------------------------------

function parse(raw) { return C.parseAnswer(raw); }
ok(parse('12,5').ok && parse('12,5').value === 12.5, 'запятая принимается');
ok(parse('12.5').ok && parse('12.5').value === 12.5, 'точка принимается');
ok(parse('  12,5  ').ok && parse('  12,5  ').value === 12.5, 'пробелы по краям игнорируются');
ok(parse('1 234,5').ok && parse('1 234,5').value === 1234.5, 'пробел-разделитель тысяч игнорируется');
ok(parse('1\u00A0234,5').ok && parse('1\u00A0234,5').value === 1234.5, 'неразрывный пробел игнорируется');
ok(parse('\u221292,5').ok && parse('\u221292,5').value === -92.5, 'типографский минус принимается');
ok(parse('-92.5').ok && parse('-92.5').value === -92.5, 'ASCII-минус принимается');
ok(parse('.5').ok && parse('.5').value === 0.5, 'ведущая точка принимается');
ok(parse('5,').ok && parse('5,').value === 5, 'запятая без дробной части принимается');
for (const bad of ['', '   ', 'abc', '12,5,3', '12.5.3', '12,5 г', '1e3', '--1', '+', '.']) {
  const p = parse(bad);
  ok(!p.ok && (p.status === 'empty' || p.status === 'invalid') && typeof p.message === 'string', 'некорректный ввод отклонён: ' + JSON.stringify(bad));
}
ok(parse('').status === 'empty', 'пустой ввод — статус empty');
ok(parse('12,5 г').status === 'invalid', 'единицы в поле ввода — статус invalid');

let checkedInput = 0;
for (const tpl of C.templates) {
  const task = tpl.generate('medium', C.createRng(777));
  const ans = task.answer;
  const comma = C.formatNumber(ans.value, ans.decimals);
  const dot = Number(ans.value).toFixed(ans.decimals);
  const r1 = C.checkAnswer(task, comma);
  const r2 = C.checkAnswer(task, dot.replace('-', '\u2212'));
  ok(r1.ok && r1.status === 'correct', tpl.id + ': ответ с запятой принят');
  ok(r2.ok && r2.status === 'correct', tpl.id + ': ответ с точкой (и минусом) принят');
  const nearOk = Number((ans.value + ans.tolerance * 0.9).toPrecision(12));
  const far = Number((ans.value + ans.tolerance * 1.6).toPrecision(12));
  const nearNeg = Number((ans.value - ans.tolerance * 0.9).toPrecision(12));
  ok(C.checkAnswer(task, String(nearOk)).ok, tpl.id + ': внутри допуска принимается');
  ok(C.checkAnswer(task, String(nearNeg)).ok, tpl.id + ': внутри допуска снизу принимается');
  const wrong = C.checkAnswer(task, String(far));
  ok(!wrong.ok && wrong.status === 'wrong', tpl.id + ': за границей допуска отклоняется');
  const obviously = C.checkAnswer(task, String(Number((ans.value * 1.3 + 5).toPrecision(12))));
  ok(!obviously.ok && obviously.status === 'wrong', tpl.id + ': грубо неверный ответ отклоняется');
  const empty = C.checkAnswer(task, '');
  ok(!empty.ok && empty.status === 'empty', tpl.id + ': пустой ответ не засчитывается');
  const invalid = C.checkAnswer(task, '12,5,0');
  ok(!invalid.ok && invalid.status === 'invalid', tpl.id + ': мусор не засчитывается');
  ok(C.formatTolerance(ans).indexOf('±') === 0, tpl.id + ': допуск выводится со знаком ±');
  if (ans.unit) ok(C.formatTolerance(ans).indexOf(ans.unit) !== -1, tpl.id + ': допуск выводится с единицами');
  checkedInput++;
}
ok(checkedInput === TEMPLATE_COUNT, 'проверка ввода пройдена для каждого шаблона');

// Форматирование
ok(C.formatNumber(1234.5, 2) === '1\u00A0234,50', 'formatNumber: разряды и запятая');
ok(C.formatNumber(-92, 0) === '\u221292', 'formatNumber: минус');
ok(C.formatShort(12.50, 2) === '12,5', 'formatShort убирает хвостовые нули');
ok(C.roundingText(0) === 'до целых' && C.roundingText(1) === 'до десятых' && C.roundingText(2) === 'до сотых' && C.roundingText(3) === 'до тысячных', 'названия округления');
ok(C.formatAnswer({ value: 1.5, decimals: 2, unit: 'г' }) === '1,50\u00A0г', 'formatAnswer: число и единицы');
ok(C.formatAnswer({ value: 2.5, decimals: 2, unit: '' }) === '2,50', 'formatAnswer: безразмерный ответ');
ok(C.roundTo(1.005, 2) === 1.01, 'roundTo округляет до сотых');

// ---------------------------------------------------------------------------
// Итог
// ---------------------------------------------------------------------------

if (failures.length) {
  console.log('\n' + failures.length + ' FAILED, ' + checks + ' checks');
  process.exit(1);
}
console.log('ALL CALC TASK TESTS PASSED (' + checks + ' checks, ' + TEMPLATE_COUNT + ' templates × 3 levels × ' + SEEDS.length + ' seeds = ' + generated + ' generated tasks)');
