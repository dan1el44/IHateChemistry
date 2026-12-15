/* IHateChemistry — банк шаблонов расчётных задач по общей химии.
 *
 * Файл не зависит от DOM: его можно подключить в браузере (window.CALC_TASKS)
 * и потребовать из Node (module.exports) для автономных тестов.
 *
 * Каждый шаблон — чистая функция generate(level, rng): условие, ответ,
 * подсказка и шаги решения строятся из одних и тех же параметров.
 * Чтобы добавить тему или шаблон, достаточно расширить TOPIC_DEFS / TEMPLATES.
 */
(function (root, factory) {
  'use strict';
  const api = factory();
  if (typeof module === 'object' && module.exports) module.exports = api;
  if (root) root.CALC_TASKS = api;
})(typeof window !== 'undefined' ? window : (typeof globalThis !== 'undefined' ? globalThis : this), function () {
  'use strict';

  const NBSP = '\u00A0';
  const MINUS = '\u2212'; // типографский минус в тексте условия и решения
  const VM = 22.4; // л/моль, нормальные условия
  const R_KPA = 8.314; // кПа·л/(моль·К) = Дж/(моль·К)
  const F_CONST = 96485; // Кл/моль
  const C_WATER = 4.2; // Дж/(г·°C)

  const LEVELS = [
    { id: 'easy', title: 'Лёгкий', description: 'Небольшие числа, базовый расчёт.' },
    { id: 'medium', title: 'Средний', description: 'Дробные значения и больше шагов.' },
    { id: 'hard', title: 'Сложный', description: 'Тонкие числа, перевод единиц и многозначные ответы.' },
  ];
  const LEVEL_BY_ID = new Map(LEVELS.map(l => [l.id, l]));

  // ======================================================================
  // Форматирование и разбор чисел
  // ======================================================================

  function roundTo(value, decimals) {
    const f = Math.pow(10, decimals);
    return Math.round((value + Number.EPSILON) * f) / f;
  }

  function groupThousands(intStr) {
    return intStr.replace(/\B(?=(\d{3})+(?!\d))/g, NBSP);
  }

  function formatNumber(value, decimals) {
    if (!Number.isFinite(value)) return '—';
    const d = Math.max(0, Math.min(8, decimals == null ? 0 : Math.round(decimals)));
    let s = Number(value).toFixed(d);
    let neg = s.charAt(0) === '-';
    if (neg) s = s.slice(1);
    if (Number(s) === 0) neg = false;
    const parts = s.split('.');
    parts[0] = groupThousands(parts[0]);
    return (neg ? MINUS : '') + parts[0] + (parts[1] ? ',' + parts[1] : '');
  }

  function formatShort(value, maxDecimals) {
    if (!Number.isFinite(value)) return '—';
    const d = Math.max(0, Math.min(8, maxDecimals == null ? 2 : Math.round(maxDecimals)));
    let s = Number(value).toFixed(d);
    if (s.indexOf('.') >= 0) s = s.replace(/0+$/, '').replace(/\.$/, '');
    let neg = s.charAt(0) === '-';
    if (neg) s = s.slice(1);
    if (Number(s) === 0) neg = false;
    const parts = s.split('.');
    parts[0] = groupThousands(parts[0]);
    return (neg ? MINUS : '') + parts[0] + (parts[1] ? ',' + parts[1] : '');
  }

  const ROUNDING_WORDS = ['до целых', 'до десятых', 'до сотых', 'до тысячных', 'до десятитысячных', 'до стотысячных', 'до миллионных'];

  function roundingText(decimals) {
    return ROUNDING_WORDS[decimals] || ('до ' + decimals + ' знаков после запятой');
  }

  function toleranceFor(value, decimals, rel) {
    const relative = rel == null ? 0.005 : rel;
    const halfLastDigit = 0.5 * Math.pow(10, -decimals);
    return Math.max(halfLastDigit, Math.abs(value) * relative);
  }

  function formatAnswer(answer) {
    const num = formatNumber(answer.value, answer.decimals);
    return answer.unit ? num + NBSP + answer.unit : num;
  }

  function formatTolerance(answer) {
    const tol = answer.tolerance;
    if (!(tol > 0)) return '±0';
    const mag = Math.floor(Math.log10(tol));
    const dec = Math.max(0, Math.min(8, 1 - mag));
    let s = formatShort(tol, dec);
    if (s === '0' || s === '—') s = formatShort(tol, 8);
    return '±' + s + (answer.unit ? NBSP + answer.unit : '');
  }

  function parseAnswer(raw) {
    let s = String(raw == null ? '' : raw).trim();
    if (!s) return { ok: false, status: 'empty', message: 'Введи числовой ответ — поле пустое.' };
    s = s.replace(/[\s\u00A0\u202F]/g, '').replace(/\u2212/g, '-').replace(/,/g, '.');
    if (!/^[+-]?(?:\d+(?:\.\d*)?|\.\d+)$/.test(s)) {
      return {
        ok: false, status: 'invalid',
        message: 'Это не число. Введи только числовое значение — например, 12,5 или 12.5, без единиц измерения.',
      };
    }
    if (s.replace(/^[+-]/, '').replace('.', '').length > 15) {
      return { ok: false, status: 'invalid', message: 'Слишком длинное число. Проверь, не лишняя ли цифра.' };
    }
    const value = Number(s);
    if (!Number.isFinite(value)) {
      return { ok: false, status: 'invalid', message: 'Не удалось прочитать число. Проверь запись.' };
    }
    return { ok: true, status: 'ok', value };
  }

  function checkAnswer(task, raw) {
    const parsed = parseAnswer(raw);
    if (!parsed.ok) return parsed;
    if (!task || !task.answer) return { ok: false, status: 'invalid', message: 'Задача не загружена.' };
    const diff = Math.abs(parsed.value - task.answer.value);
    const ok = diff <= task.answer.tolerance + 1e-12;
    return {
      ok, status: ok ? 'correct' : 'wrong',
      value: parsed.value, diff,
    };
  }

  // ======================================================================
  // Генератор случайных чисел и утилиты параметров
  // ======================================================================

  function createRng(seed) {
    let a = (seed >>> 0) || 0x9E3779B9;
    return function () {
      a |= 0;
      a = (a + 0x6D2B79F5) | 0;
      let t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  function randInt(rng, min, max) {
    return min + Math.floor(rng() * (max - min + 1));
  }

  function decimalsOf(step) {
    const s = String(step);
    const i = s.indexOf('.');
    return i >= 0 ? s.length - i - 1 : 0;
  }

  function randStep(rng, min, max, step) {
    const count = Math.floor((max - min) / step + 1e-9);
    const idx = randInt(rng, 0, Math.max(0, count));
    return roundTo(min + idx * step, decimalsOf(step));
  }

  function pick(rng, arr) {
    return arr[randInt(rng, 0, arr.length - 1)];
  }

  function shuffleWith(rng, arr) {
    const a = arr.slice();
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(rng() * (i + 1));
      const tmp = a[i]; a[i] = a[j]; a[j] = tmp;
    }
    return a;
  }

  // Единая сборка задачи: ответ округляется один раз, допуск считается от него.
  function makeTask(fields) {
    const a = fields.answer || {};
    const decimals = Number.isInteger(a.decimals) ? a.decimals : 0;
    const value = roundTo(Number(a.value), decimals);
    const unit = a.unit || '';
    const rel = a.rel == null ? 0.005 : a.rel;
    const tolerance = toleranceFor(value, decimals, rel);
    const answer = { value, decimals, unit, tolerance, toleranceRel: rel };
    const answerStr = formatAnswer(answer);
    const label = a.label || 'Ответ';
    const suffix = a.suffix ? '. ' + a.suffix : '';
    const steps = [
      { kind: 'formula', label: 'Формула', text: fields.formula },
      { kind: 'substitution', label: 'Подстановка', text: fields.substitution },
      { kind: 'calculation', label: 'Расчёт', text: fields.calculation },
      { kind: 'answer', label: 'Ответ', text: label + ' = ' + answerStr + suffix },
    ];
    const rounding = 'Ответ округли ' + roundingText(decimals) +
      (unit ? '; единицы ответа — ' + unit + '.' : '; ответ — безразмерное число.');
    return {
      prompt: String(fields.prompt || '').trim() + '\n' + rounding,
      hint: fields.hint,
      steps,
      answer,
      params: fields.params || {},
    };
  }

  // ======================================================================
  // Справочные наборы веществ (учебные округлённые молярные массы)
  // ======================================================================

  const OXIDES = [
    { metal: 'Fe', metalName: 'железо', metalGen: 'железа', oxide: 'Fe₂O₃', oxideName: 'оксид железа(III)', oxideGen: 'оксида железа(III)', eq: '4Fe + 3O₂ → 2Fe₂O₃', cm: 4, co: 2, Mm: 56, Mo: 160 },
    { metal: 'Al', metalName: 'алюминий', metalGen: 'алюминия', oxide: 'Al₂O₃', oxideName: 'оксид алюминия', oxideGen: 'оксида алюминия', eq: '4Al + 3O₂ → 2Al₂O₃', cm: 4, co: 2, Mm: 27, Mo: 102 },
    { metal: 'Mg', metalName: 'магний', metalGen: 'магния', oxide: 'MgO', oxideName: 'оксид магния', oxideGen: 'оксида магния', eq: '2Mg + O₂ → 2MgO', cm: 2, co: 2, Mm: 24, Mo: 40 },
    { metal: 'Zn', metalName: 'цинк', metalGen: 'цинка', oxide: 'ZnO', oxideName: 'оксид цинка', oxideGen: 'оксида цинка', eq: '2Zn + O₂ → 2ZnO', cm: 2, co: 2, Mm: 65, Mo: 81 },
    { metal: 'Cu', metalName: 'медь', metalGen: 'меди', oxide: 'CuO', oxideName: 'оксид меди(II)', oxideGen: 'оксида меди(II)', eq: '2Cu + O₂ → 2CuO', cm: 2, co: 2, Mm: 64, Mo: 80 },
  ];

  const GAS_REACTIONS = [
    { sub: 'Zn', subName: 'цинк', subGen: 'цинка', eq: 'Zn + 2HCl → ZnCl₂ + H₂↑', Ms: 65, cs: 1, gas: 'H₂', gasName: 'водород', cg: 1 },
    { sub: 'Mg', subName: 'магний', subGen: 'магния', eq: 'Mg + 2HCl → MgCl₂ + H₂↑', Ms: 24, cs: 1, gas: 'H₂', gasName: 'водород', cg: 1 },
    { sub: 'Al', subName: 'алюминий', subGen: 'алюминия', eq: '2Al + 6HCl → 2AlCl₃ + 3H₂↑', Ms: 27, cs: 2, gas: 'H₂', gasName: 'водород', cg: 3 },
    { sub: 'Fe', subName: 'железо', subGen: 'железа', eq: 'Fe + 2HCl → FeCl₂ + H₂↑', Ms: 56, cs: 1, gas: 'H₂', gasName: 'водород', cg: 1 },
    { sub: 'CaCO₃', subName: 'карбонат кальция', subGen: 'карбоната кальция', eq: 'CaCO₃ + 2HCl → CaCl₂ + CO₂↑ + H₂O', Ms: 100, cs: 1, gas: 'CO₂', gasName: 'углекислый газ', cg: 1 },
    { sub: 'Na₂CO₃', subName: 'карбонат натрия', subGen: 'карбоната натрия', eq: 'Na₂CO₃ + 2HCl → 2NaCl + CO₂↑ + H₂O', Ms: 106, cs: 1, gas: 'CO₂', gasName: 'углекислый газ', cg: 1 },
  ];

  const SOLUTES = [
    { name: 'хлорид натрия', gen: 'хлорида натрия', formula: 'NaCl', M: 58.5 },
    { name: 'гидроксид натрия', gen: 'гидроксида натрия', formula: 'NaOH', M: 40 },
    { name: 'серная кислота', gen: 'серной кислоты', formula: 'H₂SO₄', M: 98 },
    { name: 'нитрат калия', gen: 'нитрата калия', formula: 'KNO₃', M: 101 },
    { name: 'сульфат меди(II)', gen: 'сульфата меди(II)', formula: 'CuSO₄', M: 160 },
    { name: 'соляная кислота', gen: 'соляной кислоты', formula: 'HCl', M: 36.5 },
    { name: 'карбонат натрия', gen: 'карбоната натрия', formula: 'Na₂CO₃', M: 106 },
    { name: 'глюкоза', gen: 'глюкозы', formula: 'C₆H₁₂O₆', M: 180 },
    { name: 'хлорид кальция', gen: 'хлорида кальция', formula: 'CaCl₂', M: 111 },
    { name: 'гидроксид калия', gen: 'гидроксида калия', formula: 'KOH', M: 56 },
  ];

  const GASES = [
    { formula: 'O₂', name: 'кислород', gen: 'кислорода', M: 32 },
    { formula: 'CO₂', name: 'углекислый газ', gen: 'углекислого газа', M: 44 },
    { formula: 'N₂', name: 'азот', gen: 'азота', M: 28 },
    { formula: 'CH₄', name: 'метан', gen: 'метана', M: 16 },
    { formula: 'H₂', name: 'водород', gen: 'водорода', M: 2 },
    { formula: 'SO₂', name: 'сернистый газ', gen: 'сернистого газа', M: 64 },
    { formula: 'NH₃', name: 'аммиак', gen: 'аммиака', M: 17 },
    { formula: 'Cl₂', name: 'хлор', gen: 'хлора', M: 71 },
    { formula: 'He', name: 'гелий', gen: 'гелия', M: 4 },
    { formula: 'Ar', name: 'аргон', gen: 'аргона', M: 40 },
    { formula: 'CO', name: 'оксид углерода(II)', gen: 'оксида углерода(II)', M: 28 },
  ];

  const FUELS = [
    { name: 'метан', gen: 'метана', formula: 'CH₄', M: 16, eq: 'CH₄ + 2O₂ → CO₂ + 2H₂O + 890 кДж', coef: 1, Qeq: 890 },
    { name: 'пропан', gen: 'пропана', formula: 'C₃H₈', M: 44, eq: 'C₃H₈ + 5O₂ → 3CO₂ + 4H₂O + 2220 кДж', coef: 1, Qeq: 2220 },
    { name: 'этанол', gen: 'этанола', formula: 'C₂H₅OH', M: 46, eq: 'C₂H₅OH + 3O₂ → 2CO₂ + 3H₂O + 1370 кДж', coef: 1, Qeq: 1370 },
    { name: 'углерод', gen: 'углерода', formula: 'C', M: 12, eq: 'C + O₂ → CO₂ + 394 кДж', coef: 1, Qeq: 394 },
    { name: 'сера', gen: 'серы', formula: 'S', M: 32, eq: 'S + O₂ → SO₂ + 297 кДж', coef: 1, Qeq: 297 },
    { name: 'ацетилен', gen: 'ацетилена', formula: 'C₂H₂', M: 26, eq: '2C₂H₂ + 5O₂ → 4CO₂ + 2H₂O + 2610 кДж', coef: 2, Qeq: 2610 },
    { name: 'этан', gen: 'этана', formula: 'C₂H₆', M: 30, eq: '2C₂H₆ + 7O₂ → 4CO₂ + 6H₂O + 3120 кДж', coef: 2, Qeq: 3120 },
  ];

  // Реакции для закона Гесса: dhf — стандартная энтальпия образования, кДж/моль.
  const HESS_REACTIONS = [
    {
      name: 'синтез аммиака',
      left: [{ coef: 1, f: 'N₂(г)', dhf: 0 }, { coef: 3, f: 'H₂(г)', dhf: 0 }],
      right: [{ coef: 2, f: 'NH₃(г)', dhf: -46 }],
    },
    {
      name: 'окисление оксида азота(II)',
      left: [{ coef: 2, f: 'NO(г)', dhf: 90 }, { coef: 1, f: 'O₂(г)', dhf: 0 }],
      right: [{ coef: 2, f: 'NO₂(г)', dhf: 34 }],
    },
    {
      name: 'конверсия CO водяным паром',
      left: [{ coef: 1, f: 'CO(г)', dhf: -111 }, { coef: 1, f: 'H₂O(г)', dhf: -242 }],
      right: [{ coef: 1, f: 'CO₂(г)', dhf: -394 }, { coef: 1, f: 'H₂(г)', dhf: 0 }],
    },
    {
      name: 'горение метана',
      left: [{ coef: 1, f: 'CH₄(г)', dhf: -74 }, { coef: 2, f: 'O₂(г)', dhf: 0 }],
      right: [{ coef: 1, f: 'CO₂(г)', dhf: -394 }, { coef: 2, f: 'H₂O(ж)', dhf: -286 }],
    },
    {
      name: 'разложение карбоната кальция',
      left: [{ coef: 1, f: 'CaCO₃(тв)', dhf: -1207 }],
      right: [{ coef: 1, f: 'CaO(тв)', dhf: -635 }, { coef: 1, f: 'CO₂(г)', dhf: -394 }],
    },
    {
      name: 'паровая конверсия угля',
      left: [{ coef: 1, f: 'C(тв)', dhf: 0 }, { coef: 1, f: 'H₂O(г)', dhf: -242 }],
      right: [{ coef: 1, f: 'CO(г)', dhf: -111 }, { coef: 1, f: 'H₂(г)', dhf: 0 }],
    },
    {
      name: 'сгорание водорода',
      left: [{ coef: 2, f: 'H₂(г)', dhf: 0 }, { coef: 1, f: 'O₂(г)', dhf: 0 }],
      right: [{ coef: 2, f: 'H₂O(ж)', dhf: -286 }],
    },
    {
      name: 'окисление оксида углерода(II)',
      left: [{ coef: 2, f: 'CO(г)', dhf: -111 }, { coef: 1, f: 'O₂(г)', dhf: 0 }],
      right: [{ coef: 2, f: 'CO₂(г)', dhf: -394 }],
    },
  ];

  const DEPOSIT_METALS = [
    { metal: 'Cu', name: 'медь', ion: 'Cu²⁺', n: 2, M: 64, salt: 'CuSO₄', saltName: 'сульфата меди(II)' },
    { metal: 'Ag', name: 'серебро', ion: 'Ag⁺', n: 1, M: 108, salt: 'AgNO₃', saltName: 'нитрата серебра' },
    { metal: 'Ni', name: 'никель', ion: 'Ni²⁺', n: 2, M: 59, salt: 'NiSO₄', saltName: 'сульфата никеля(II)' },
    { metal: 'Zn', name: 'цинк', ion: 'Zn²⁺', n: 2, M: 65, salt: 'ZnSO₄', saltName: 'сульфата цинка' },
    { metal: 'Fe', name: 'железо', ion: 'Fe²⁺', n: 2, M: 56, salt: 'FeSO₄', saltName: 'сульфата железа(II)' },
  ];

  const ELECTRODES = [
    { metal: 'Zn', label: 'Zn²⁺/Zn', phi: -0.76, minLevel: 0 },
    { metal: 'Cu', label: 'Cu²⁺/Cu', phi: 0.34, minLevel: 0 },
    { metal: 'Ag', label: 'Ag⁺/Ag', phi: 0.80, minLevel: 0 },
    { metal: 'Fe', label: 'Fe²⁺/Fe', phi: -0.44, minLevel: 1 },
    { metal: 'Pb', label: 'Pb²⁺/Pb', phi: -0.13, minLevel: 1 },
    { metal: 'Ni', label: 'Ni²⁺/Ni', phi: -0.25, minLevel: 2 },
    { metal: 'Sn', label: 'Sn²⁺/Sn', phi: -0.14, minLevel: 2 },
  ];

  // ======================================================================
  // Шаблоны
  // ======================================================================

  const TEMPLATES = [];

  function template(def) {
    TEMPLATES.push(def);
    return def;
  }

  function niceMoles(rng, level) {
    if (level === 'easy') return randStep(rng, 0.2, 1.2, 0.1);
    if (level === 'medium') return randStep(rng, 0.15, 1.8, 0.05);
    return randStep(rng, 0.12, 2.2, 0.02);
  }

  // ---------- 1. Стехиометрия ----------

  template({
    id: 'stoich-mass-product',
    topic: 'stoich',
    title: 'Масса продукта по уравнению реакции',
    generate(level, rng) {
      const r = pick(rng, OXIDES);
      const nChosen = niceMoles(rng, level);
      const mMetal = roundTo(nChosen * r.Mm, 2);
      const nMetal = roundTo(mMetal / r.Mm, 4);
      const nOxide = roundTo(nMetal * r.co / r.cm, 4);
      const mOxide = nOxide * r.Mo;
      const decimals = level === 'easy' ? 1 : 2;
      const mGiven = formatShort(mMetal, 2);
      const nGiven = formatShort(nMetal, 4);
      const nOx = formatShort(nOxide, 4);
      return makeTask({
        prompt:
          `${r.metalName[0].toUpperCase() + r.metalName.slice(1)} (${r.metal}) полностью окисляется в избытке кислорода по уравнению:\n` +
          `${r.eq}\n` +
          `Какая масса ${r.oxideGen} (${r.oxide}) образуется из ${mGiven} г ${r.metalGen}?`,
        hint: `Начни с количества вещества металла: n(${r.metal}) = m / M. Затем по коэффициентам уравнения найди n(${r.oxide}) и умножь на его молярную массу.`,
        formula:
          `n(${r.metal}) = m(${r.metal}) / M(${r.metal});\n` +
          `n(${r.oxide}) = n(${r.metal}) · ${r.co}/${r.cm};\n` +
          `m(${r.oxide}) = n(${r.oxide}) · M(${r.oxide})`,
        substitution:
          `n(${r.metal}) = ${mGiven} / ${r.Mm} = ${nGiven} моль;\n` +
          `n(${r.oxide}) = ${nGiven} · ${r.co}/${r.cm} = ${nOx} моль;\n` +
          `M(${r.oxide}) = ${r.Mo} г/моль`,
        calculation: `m(${r.oxide}) = ${nOx} · ${r.Mo} = ${formatShort(mOxide, 4)} г`,
        answer: { value: mOxide, decimals, unit: 'г', label: `m(${r.oxide})` },
        params: { reaction: r.metal, mMetal, Mm: r.Mm, Mo: r.Mo, cm: r.cm, co: r.co },
      });
    },
  });

  template({
    id: 'stoich-yield',
    topic: 'stoich',
    title: 'Выход продукта реакции',
    generate(level, rng) {
      const r = pick(rng, OXIDES);
      const nChosen = niceMoles(rng, level);
      const mMetal = roundTo(nChosen * r.Mm, 2);
      const nMetal = roundTo(mMetal / r.Mm, 4);
      const nOxide = roundTo(nMetal * r.co / r.cm, 4);
      const mTheor = nOxide * r.Mo;
      const yieldPct = level === 'easy'
        ? pick(rng, [70, 75, 80, 85, 90])
        : (level === 'medium' ? randInt(rng, 60, 95) : randInt(rng, 55, 98));
      const mPract = mTheor * yieldPct / 100;
      const decimals = level === 'easy' ? 1 : 2;
      const mGiven = formatShort(mMetal, 2);
      const nGiven = formatShort(nMetal, 4);
      const nOx = formatShort(nOxide, 4);
      const th = formatShort(mTheor, 4);
      return makeTask({
        prompt:
          `Из ${mGiven} г ${r.metalGen} по реакции\n` +
          `${r.eq}\n` +
          `получили ${r.oxideName} (${r.oxide}). Выход продукта составил ${formatShort(yieldPct, 2)} % от теоретически возможного. ` +
          `Какая масса ${r.oxideGen} образовалась практически?`,
        hint: 'Сначала найди теоретическую массу продукта по уравнению реакции. Затем умножь её на выход в долях единицы: η / 100 %.',
        formula:
          `n(${r.metal}) = m(${r.metal}) / M(${r.metal});\n` +
          `m_теор(${r.oxide}) = n(${r.metal}) · ${r.co}/${r.cm} · M(${r.oxide});\n` +
          `m_практ = m_теор · η / 100 %`,
        substitution:
          `n(${r.metal}) = ${mGiven} / ${r.Mm} = ${nGiven} моль;\n` +
          `n(${r.oxide}) = ${nGiven} · ${r.co}/${r.cm} = ${nOx} моль;\n` +
          `m_теор = ${nOx} · ${r.Mo} = ${th} г;  η = ${formatShort(yieldPct, 2)} %`,
        calculation: `m_практ = ${th} · ${formatShort(yieldPct, 2)} / 100 = ${formatShort(mPract, 4)} г`,
        answer: { value: mPract, decimals, unit: 'г', label: `m_практ(${r.oxide})` },
        params: { reaction: r.metal, mMetal, Mm: r.Mm, Mo: r.Mo, cm: r.cm, co: r.co, yieldPct },
      });
    },
  });

  template({
    id: 'stoich-gas-volume',
    topic: 'stoich',
    title: 'Объём газа по массе реагента',
    generate(level, rng) {
      const r = pick(rng, GAS_REACTIONS);
      const nChosen = niceMoles(rng, level);
      const mMass = roundTo(nChosen * r.Ms, 2);
      const nSub = roundTo(mMass / r.Ms, 4);
      const nGas = roundTo(nSub * r.cg / r.cs, 4);
      const volume = nGas * VM;
      const decimals = level === 'easy' ? 1 : 2;
      const mGiven = formatShort(mMass, 2);
      const nG = formatShort(nSub, 4);
      const ng = formatShort(nGas, 4);
      return makeTask({
        prompt:
          `${r.subName[0].toUpperCase() + r.subName.slice(1)} (${r.sub}) реагирует с избытком соляной кислоты:\n` +
          `${r.eq}\n` +
          `Какой объём ${r.gasName} (${r.gas}), приведённый к нормальным условиям (н. у.), выделится при использовании ${mGiven} г ${r.subGen}?`,
        hint: `Найди количество вещества реагента по массе, затем по коэффициентам уравнения — количество газа (${r.gas}). При нормальных условиях умножь его на молярный объём Vₘ = 22,4 л/моль.`,
        formula:
          `n(${r.sub}) = m(${r.sub}) / M(${r.sub});\n` +
          `n(${r.gas}) = n(${r.sub}) · ${r.cg}/${r.cs};\n` +
          `V(${r.gas}) = n(${r.gas}) · Vₘ,  Vₘ = 22,4 л/моль (н. у.)`,
        substitution:
          `n(${r.sub}) = ${mGiven} / ${r.Ms} = ${nG} моль;\n` +
          `n(${r.gas}) = ${nG} · ${r.cg}/${r.cs} = ${ng} моль;\n` +
          `V(${r.gas}) = ${ng} · 22,4`,
        calculation: `V(${r.gas}) = ${formatShort(volume, 4)} л`,
        answer: { value: volume, decimals, unit: 'л', label: `V(${r.gas})` },
        params: { reaction: r.sub, mMass, Ms: r.Ms, cs: r.cs, cg: r.cg, gas: r.gas },
      });
    },
  });

  // ---------- 2. Растворы ----------

  template({
    id: 'solutions-mass-fraction',
    topic: 'solutions',
    title: 'Массовая доля растворённого вещества',
    generate(level, rng) {
      const solute = pick(rng, SOLUTES);
      const mWater = level === 'easy' ? randInt(rng, 100, 300) : randInt(rng, 90, 480);
      const target = level === 'easy'
        ? pick(rng, [4, 5, 6, 8, 10, 12, 15])
        : (level === 'medium' ? randStep(rng, 3, 14, 0.5) : randStep(rng, 2.5, 15, 0.2));
      const mSalt = roundTo(mWater * target / (100 - target), 2);
      const solution = roundTo(mWater + mSalt, 2);
      const omega = mSalt / solution * 100;
      const decimals = level === 'easy' ? 1 : 2;
      const wGiven = formatShort(mWater, 2);
      const sGiven = formatShort(mSalt, 2);
      const sol = formatShort(solution, 2);
      return makeTask({
        prompt:
          `В ${wGiven} г воды растворили ${sGiven} г ${solute.gen} (${solute.formula}). ` +
          `Какова массовая доля растворённого вещества в полученном растворе? Ответ вырази в процентах.`,
        hint: 'Масса раствора — это сумма масс воды и растворённого вещества. Массовую долю считают в процентах: ω = m(вещества) / m(раствора) · 100 %.',
        formula:
          'm(р-ра) = m(H₂O) + m(в-ва);\n' +
          'ω = m(в-ва) / m(р-ра) · 100 %',
        substitution:
          `m(р-ра) = ${wGiven} + ${sGiven} = ${sol} г;\n` +
          `ω = ${sGiven} / ${sol} · 100 %`,
        calculation: `ω = ${formatShort(omega, 4)} %`,
        answer: { value: omega, decimals, unit: '%', label: `ω(${solute.formula})` },
        params: { solute: solute.formula, mWater, mSalt },
      });
    },
  });

  template({
    id: 'solutions-dilution',
    topic: 'solutions',
    title: 'Разбавление раствора водой',
    generate(level, rng) {
      const solute = pick(rng, SOLUTES);
      const mSolution = level === 'easy' ? randInt(rng, 80, 300) : (level === 'medium' ? randInt(rng, 90, 420) : randStep(rng, 120, 520, 5));
      const omega1 = level === 'easy'
        ? pick(rng, [6, 8, 10, 12, 15])
        : (level === 'medium' ? randStep(rng, 4, 15, 1) : randStep(rng, 3.5, 15, 0.5));
      const vWater = level === 'easy'
        ? pick(rng, [50, 100, 150, 200, 250])
        : (level === 'medium' ? randStep(rng, 40, 300, 10) : randStep(rng, 35, 350, 5));
      const mSolute = mSolution * omega1 / 100;
      const mNew = mSolution + vWater;
      const omega2 = mSolute / mNew * 100;
      const decimals = level === 'easy' ? 1 : 2;
      const mGiven = formatShort(mSolution, 2);
      const w1 = formatShort(omega1, 2);
      const vw = formatShort(vWater, 2);
      const ms = formatShort(mSolute, 4);
      const mn = formatShort(mNew, 2);
      return makeTask({
        prompt:
          `К ${mGiven} г раствора ${solute.gen} (${solute.formula}) с массовой долей ${w1} % добавили ${vw} мл воды. ` +
          'Плотность воды принять равной 1 г/мл. Какой стала массовая доля вещества в новом растворе? Ответ вырази в процентах.',
        hint: 'При разбавлении масса растворённого вещества не меняется. Найди её через исходный раствор, а новую массу раствора — прибавив массу воды (1 мл воды = 1 г).',
        formula:
          'm(в-ва) = m₁ · ω₁ / 100 %;\n' +
          'm₂ = m₁ + V(H₂O) · 1 г/мл;\n' +
          'ω₂ = m(в-ва) / m₂ · 100 %',
        substitution:
          `m(в-ва) = ${mGiven} · ${w1} / 100 = ${ms} г;\n` +
          `m₂ = ${mGiven} + ${vw} = ${mn} г;\n` +
          `ω₂ = ${ms} / ${mn} · 100 %`,
        calculation: `ω₂ = ${formatShort(omega2, 4)} %`,
        answer: { value: omega2, decimals, unit: '%', label: 'ω₂' },
        params: { solute: solute.formula, mSolution, omega1, vWater },
      });
    },
  });

  template({
    id: 'solutions-molarity',
    topic: 'solutions',
    title: 'Молярная концентрация раствора',
    generate(level, rng) {
      const solute = pick(rng, SOLUTES);
      const targetC = level === 'easy'
        ? randStep(rng, 0.10, 0.80, 0.05)
        : (level === 'medium' ? randStep(rng, 0.05, 0.95, 0.05) : randStep(rng, 0.04, 1.00, 0.02));
      const volumeMl = level === 'easy'
        ? pick(rng, [100, 150, 200, 250, 300, 400, 500])
        : (level === 'medium' ? randStep(rng, 75, 500, 25) : randStep(rng, 60, 480, 15));
      const mass = roundTo(targetC * volumeMl / 1000 * solute.M, 2);
      const n = mass / solute.M;
      const volumeL = volumeMl / 1000;
      const molarity = n / volumeL;
      const mGiven = formatNumber(mass, 2);
      const nDisp = formatShort(n, 5);
      const vDisp = formatShort(volumeL, 3);
      return makeTask({
        prompt:
          `В ${formatShort(volumeMl, 2)} мл раствора содержится ${mGiven} г ${solute.gen} (${solute.formula}). ` +
          'Вычисли молярную концентрацию растворённого вещества (моль/л).',
        hint: 'Переведи объём раствора из миллилитров в литры, найди количество вещества n = m / M и раздели его на объём в литрах: c = n / V.',
        formula:
          'n(в-ва) = m / M;\n' +
          'V(р-ра, л) = V(мл) / 1000;\n' +
          'c = n / V(р-ра, л)',
        substitution:
          `n(${solute.formula}) = ${mGiven} / ${solute.M} = ${nDisp} моль;\n` +
          `V(р-ра) = ${formatShort(volumeMl, 2)} / 1000 = ${vDisp} л;\n` +
          `c = ${nDisp} / ${vDisp}`,
        calculation: `c(${solute.formula}) = ${formatShort(molarity, 5)} моль/л`,
        answer: { value: molarity, decimals: 3, unit: 'моль/л', label: `c(${solute.formula})` },
        params: { solute: solute.formula, MM: solute.M, mass, volumeMl },
      });
    },
  });

  // ---------- 3. Газовые законы ----------

  template({
    id: 'gases-volume-from-mass',
    topic: 'gases',
    title: 'Объём газа при нормальных условиях',
    generate(level, rng) {
      const gas = pick(rng, GASES);
      const nChosen = level === 'easy'
        ? randStep(rng, 0.25, 2.50, 0.25)
        : (level === 'medium' ? randStep(rng, 0.10, 3.00, 0.05) : randStep(rng, 0.06, 4.00, 0.02));
      const mass = roundTo(nChosen * gas.M, 2);
      const n = roundTo(mass / gas.M, 4);
      const volume = n * VM;
      const decimals = level === 'easy' ? 1 : 2;
      const mGiven = formatShort(mass, 2);
      const nDisp = formatShort(n, 4);
      return makeTask({
        prompt: `Какой объём при нормальных условиях (н. у.) займёт ${mGiven} г ${gas.gen} (${gas.formula})?`,
        hint: 'Найди количество вещества газа: n = m / M. При нормальных условиях 1 моль любого газа занимает молярный объём Vₘ = 22,4 л/моль.',
        formula:
          'n = m / M;\n' +
          'V = n · Vₘ,  Vₘ = 22,4 л/моль (н. у.)',
        substitution:
          `n(${gas.formula}) = ${mGiven} / ${gas.M} = ${nDisp} моль;\n` +
          `V(${gas.formula}) = ${nDisp} · 22,4`,
        calculation: `V(${gas.formula}) = ${formatShort(volume, 4)} л`,
        answer: { value: volume, decimals, unit: 'л', label: `V(${gas.formula})` },
        params: { gas: gas.formula, MM: gas.M, mass },
      });
    },
  });

  template({
    id: 'gases-clapeyron',
    topic: 'gases',
    title: 'Уравнение Менделеева — Клапейрона',
    generate(level, rng) {
      const gas = pick(rng, GASES);
      let mass = 0, n = 0, tempC = 0, T = 0, volumeL = 0, pressure = 0, ok = false;
      for (let attempt = 0; attempt < 60 && !ok; attempt++) {
        const nChosen = level === 'easy'
          ? randStep(rng, 0.25, 1.20, 0.05)
          : (level === 'medium' ? randStep(rng, 0.15, 1.40, 0.02) : randStep(rng, 0.10, 1.60, 0.01));
        mass = roundTo(nChosen * gas.M, 2);
        n = roundTo(mass / gas.M, 4);
        tempC = level === 'easy' ? randInt(rng, 20, 90) : (level === 'medium' ? randInt(rng, 10, 110) : randInt(rng, 5, 130));
        T = tempC + 273;
        const targetP = level === 'easy'
          ? randStep(rng, 90, 180, 10)
          : (level === 'medium' ? randStep(rng, 85, 220, 5) : randStep(rng, 70, 250, 1));
        volumeL = roundTo(n * R_KPA * T / targetP, 2);
        if (volumeL < 1 || volumeL > 60) continue;
        pressure = n * R_KPA * T / volumeL;
        if (pressure >= 35 && pressure <= 400) ok = true;
      }
      const decimals = level === 'easy' ? 1 : 2;
      const mGiven = formatShort(mass, 2);
      const vGiven = formatShort(volumeL, 2);
      const nDisp = formatShort(n, 4);
      return makeTask({
        prompt:
          `В сосуде объёмом ${vGiven} л находится ${mGiven} г ${gas.gen} (${gas.formula}) при температуре ${tempC} °C. ` +
          'Какое давление создаёт газ? Универсальная газовая постоянная R = 8,314 кПа·л/(моль·К).',
        hint: 'Переведи температуру в кельвины: T = t + 273. Затем найди количество вещества n = m / M и вырази давление из уравнения Менделеева — Клапейрона: p = nRT / V.',
        formula:
          'pV = nRT  ⇒  p = nRT / V;\n' +
          'n = m / M;\n' +
          'T = t + 273',
        substitution:
          `n(${gas.formula}) = ${mGiven} / ${gas.M} = ${nDisp} моль;\n` +
          `T = ${tempC} + 273 = ${T} К;\n` +
          `p = ${nDisp} · 8,314 · ${T} / ${vGiven}`,
        calculation: `p = ${formatShort(pressure, 4)} кПа`,
        answer: { value: pressure, decimals, unit: 'кПа', label: 'p' },
        params: { gas: gas.formula, MM: gas.M, mass, tempC, volumeL },
      });
    },
  });

  template({
    id: 'gases-combined',
    topic: 'gases',
    title: 'Объединённый газовый закон',
    generate(level, rng) {
      let V1 = 0, p1 = 0, tc1 = 0, tc2 = 0, p2 = 0, V2 = 0, ok = false;
      for (let attempt = 0; attempt < 60 && !ok; attempt++) {
        V1 = level === 'easy' ? randInt(rng, 3, 10) : (level === 'medium' ? randStep(rng, 2, 15, 0.5) : randStep(rng, 2, 18, 0.25));
        p1 = level === 'easy' ? pick(rng, [100, 150, 200]) : (level === 'medium' ? randStep(rng, 90, 240, 10) : randStep(rng, 85, 260, 5));
        tc1 = level === 'easy' ? pick(rng, [20, 27, 40, 50, 60]) : (level === 'medium' ? randInt(rng, 10, 80) : randInt(rng, 5, 90));
        tc2 = level === 'easy'
          ? pick(rng, [0, 10, 25, 50, 75, 100, 120])
          : (level === 'medium' ? randInt(rng, 0, 120) : randInt(rng, -30, 150));
        if (tc2 === tc1) continue;
        p2 = level === 'easy'
          ? pick(rng, [100, 150, 200, 250].filter(x => x !== p1))
          : (level === 'medium' ? randStep(rng, 85, 260, 5) : randStep(rng, 70, 300, 5));
        const T1 = tc1 + 273;
        const T2 = tc2 + 273;
        V2 = V1 * p1 * T2 / (p2 * T1);
        if (V2 >= 0.5 && V2 <= 200) ok = true;
      }
      const T1 = tc1 + 273;
      const T2 = tc2 + 273;
      const decimals = level === 'easy' ? 1 : 2;
      const vGiven = formatShort(V1, 2);
      const p1d = formatShort(p1, 2);
      const p2d = formatShort(p2, 2);
      return makeTask({
        prompt:
          `Некоторое количество газа занимает объём ${vGiven} л при давлении ${p1d} кПа и температуре ${tc1} °C. ` +
          `Каким станет объём этого газа при давлении ${p2d} кПа и температуре ${tc2} °C, если количество вещества не изменяется?`,
        hint: 'Запиши объединённый газовый закон p₁V₁/T₁ = p₂V₂/T₂ и вырази V₂. Температуры обязательно переведи в кельвины: T = t + 273.',
        formula:
          'p₁V₁ / T₁ = p₂V₂ / T₂  ⇒  V₂ = V₁ · p₁ · T₂ / (p₂ · T₁);\n' +
          'T = t + 273',
        substitution:
          `T₁ = ${tc1} + 273 = ${T1} К;  T₂ = ${tc2} + 273 = ${T2} К;\n` +
          `V₂ = ${vGiven} · ${p1d} · ${T2} / (${p2d} · ${T1})`,
        calculation: `V₂ = ${formatShort(V2, 4)} л`,
        answer: { value: V2, decimals, unit: 'л', label: 'V₂' },
        params: { v1: V1, p1, t1: tc1, p2, t2: tc2 },
      });
    },
  });

  template({
    id: 'gases-mixture',
    topic: 'gases',
    title: 'Средняя молярная масса газовой смеси',
    generate(level, rng) {
      const first = pick(rng, GASES);
      const rest = GASES.filter(g => g.formula !== first.formula);
      const second = pick(rng, rest);
      const phi1 = level === 'easy'
        ? pick(rng, [20, 25, 30, 40, 50, 60, 70, 75, 80])
        : (level === 'medium' ? randInt(rng, 15, 85) : randStep(rng, 10, 90, 0.5));
      const phi2 = roundTo(100 - phi1, 2);
      const mAvg = (phi1 * first.M + phi2 * second.M) / 100;
      const f1 = formatShort(phi1, 2);
      const f2 = formatShort(phi2, 2);
      const fr1 = formatShort(phi1 / 100, 4);
      const fr2 = formatShort(phi2 / 100, 4);
      return makeTask({
        prompt:
          `Газовая смесь содержит ${first.name} (${first.formula}) с объёмной долей ${f1} % и ${second.name} (${second.formula}) с объёмной долей ${f2} %. ` +
          'Вычисли среднюю молярную массу смеси. Объёмные доли газов при одинаковых условиях равны их мольным долям.',
        hint: 'Объёмная доля газа в смеси равна его мольной доле. Средняя молярная масса — сумма произведений мольных долей на молярные массы газов.',
        formula:
          'M_ср = φ₁·M₁ + φ₂·M₂ (φ — доли единицы);\n' +
          `φ₁ = ${f1} % / 100 %;  φ₂ = ${f2} % / 100 %;\n` +
          `M(${first.formula}) = ${first.M} г/моль;  M(${second.formula}) = ${second.M} г/моль`,
        substitution:
          `M_ср = ${fr1} · ${first.M} + ${fr2} · ${second.M}`,
        calculation: `M_ср = ${formatShort(mAvg, 4)} г/моль`,
        answer: { value: mAvg, decimals: 2, unit: 'г/моль', label: 'M_ср' },
        params: { phi1, M1: first.M, M2: second.M },
      });
    },
  });

  // ---------- 4. Термохимия ----------

  template({
    id: 'thermo-combustion-heat',
    topic: 'thermo',
    title: 'Теплота по термохимическому уравнению',
    generate(level, rng) {
      const fuel = pick(rng, FUELS);
      const nChosen = level === 'easy'
        ? randStep(rng, 0.10, 0.60, 0.05)
        : (level === 'medium' ? randStep(rng, 0.08, 0.90, 0.02) : randStep(rng, 0.05, 1.20, 0.01));
      const mass = roundTo(nChosen * fuel.M, 2);
      const n = roundTo(mass / fuel.M, 4);
      const heat = n * fuel.Qeq / fuel.coef;
      const mGiven = formatShort(mass, 2);
      const nDisp = formatShort(n, 4);
      const qEq = formatShort(fuel.Qeq, 1);
      return makeTask({
        prompt:
          `Термохимическое уравнение:\n${fuel.eq}\n` +
          `Какое количество теплоты выделится при полном сгорании ${mGiven} г ${fuel.gen} (${fuel.formula})?`,
        hint: 'Найди количество вещества по массе: n = m / M. Теплота в термохимическом уравнении указана на всё уравнение, поэтому учти коэффициент перед веществом.',
        formula:
          `n(${fuel.formula}) = m / M;\n` +
          `Q = n(${fuel.formula}) · Q_ур / ν(${fuel.formula})`,
        substitution:
          `n(${fuel.formula}) = ${mGiven} / ${fuel.M} = ${nDisp} моль;\n` +
          `Q = ${nDisp} · ${qEq} / ${fuel.coef}`,
        calculation: `Q = ${formatShort(heat, 4)} кДж`,
        answer: { value: heat, decimals: 1, unit: 'кДж', label: 'Q' },
        params: { fuel: fuel.formula, mass, Qeq: fuel.Qeq, coef: fuel.coef, MM: fuel.M },
      });
    },
  });

  template({
    id: 'thermo-heating-water',
    topic: 'thermo',
    title: 'Нагревание воды: Q = cmΔt',
    generate(level, rng) {
      const mass = level === 'easy' ? randInt(rng, 2, 10) * 100 : randInt(rng, 150, 1200);
      const t1 = level === 'easy' ? pick(rng, [15, 20, 25, 30]) : (level === 'medium' ? randInt(rng, 10, 35) : randInt(rng, 8, 40));
      const dt = level === 'easy'
        ? pick(rng, [10, 15, 20, 25, 30, 40, 50])
        : (level === 'medium' ? randInt(rng, 8, 60) : randInt(rng, 6, 55));
      const t2 = Math.min(95, t1 + dt);
      const realDt = t2 - t1;
      const qJ = mass * C_WATER * realDt;
      const qKJ = qJ / 1000;
      return makeTask({
        prompt:
          `Сколько килоджоулей теплоты требуется, чтобы нагреть ${mass} г воды от ${t1} °C до ${t2} °C? ` +
          'Удельная теплоёмкость воды c = 4,2 Дж/(г·°C).',
        hint: 'Сначала найди изменение температуры Δt = t₂ − t₁. Затем Q = c·m·Δt даст джоули; переведи результат в килоджоули, разделив на 1000.',
        formula:
          'Δt = t₂ − t₁;\n' +
          'Q = c · m · Δt (Дж);\n' +
          'Q(кДж) = Q(Дж) / 1000',
        substitution:
          `Δt = ${t2} − ${t1} = ${realDt} °C;\n` +
          `Q = 4,2 · ${mass} · ${realDt} = ${formatShort(qJ, 2)} Дж;\n` +
          `Q = ${formatShort(qJ, 2)} / 1000`,
        calculation: `Q = ${formatShort(qKJ, 4)} кДж`,
        answer: { value: qKJ, decimals: 2, unit: 'кДж', label: 'Q' },
        params: { mass, t1, t2, c: C_WATER },
      });
    },
  });

  template({
    id: 'thermo-hess',
    topic: 'thermo',
    title: 'Закон Гесса: энтальпия реакции',
    generate(level, rng) {
      const rxn = pick(rng, HESS_REACTIONS);
      const scale = level === 'easy' ? pick(rng, [1, 2]) : (level === 'medium' ? pick(rng, [1, 2, 3]) : pick(rng, [1, 2, 3, 4]));
      const left = rxn.left.map(s => ({ coef: s.coef * scale, f: s.f, dhf: s.dhf }));
      const right = rxn.right.map(s => ({ coef: s.coef * scale, f: s.f, dhf: s.dhf }));
      const equation = speciesSide(left) + ' = ' + speciesSide(right);
      const seen = new Set();
      const values = [];
      for (const s of rxn.left.concat(rxn.right)) {
        if (seen.has(s.f)) continue;
        seen.add(s.f);
        values.push(`ΔH°f(${s.f}) = ${formatNumber(s.dhf, 0)} кДж/моль`);
      }
      const sumRight = right.reduce((acc, s) => acc + s.coef * s.dhf, 0);
      const sumLeft = left.reduce((acc, s) => acc + s.coef * s.dhf, 0);
      const delta = sumRight - sumLeft;
      const terms = list => {
        const parts = list.filter(s => s.dhf !== 0).map(s => `${s.coef}·(${formatNumber(s.dhf, 0)})`);
        return parts.length ? parts.join(' + ') : '0';
      };
      return makeTask({
        prompt:
          `Используя стандартные энтальпии образования веществ, вычисли энтальпию реакции (${rxn.name}):\n` +
          `${equation}\n` +
          `${values.join('; ')}.`,
        hint: 'По закону Гесса энтальпия реакции — сумма энтальпий образования продуктов минус сумма энтальпий образования исходных веществ. Коэффициенты из уравнения учитывай как множители; для простых веществ ΔH°f = 0.',
        formula: 'ΔH°реакции = Σ ν(продуктов)·ΔH°f(продуктов) − Σ ν(исходных)·ΔH°f(исходных)',
        substitution:
          `ΔH° = [${terms(right)}] − [${terms(left)}] =\n` +
          `= (${formatNumber(sumRight, 0)}) − (${formatNumber(sumLeft, 0)})`,
        calculation: `ΔH° = ${formatNumber(delta, 0)} кДж`,
        answer: {
          value: delta, decimals: 0, unit: 'кДж', label: 'ΔH°',
          suffix: delta < 0 ? 'Реакция экзотермическая.' : 'Реакция эндотермическая.',
        },
        params: { reaction: rxn.name, scale, left, right },
      });
    },
  });

  function speciesSide(list) {
    return list.map(s => (s.coef === 1 ? '' : String(s.coef)) + s.f).join(' + ');
  }

  // ---------- 5. Равновесие и кинетика ----------

  template({
    id: 'kinetics-rate-change',
    topic: 'equilibrium',
    title: 'Средняя скорость реакции по концентрации',
    generate(level, rng) {
      const c0 = level === 'easy' ? randStep(rng, 0.60, 1.50, 0.1) : randStep(rng, 0.40, 2.00, 0.05);
      const maxDelta = Math.min(0.50, c0 - 0.05);
      const deltaC = level === 'easy' ? randStep(rng, 0.05, Math.min(0.30, maxDelta), 0.01)
        : randStep(rng, 0.02, Math.max(0.03, Math.min(0.50, maxDelta)), 0.01);
      const c1 = roundTo(c0 - deltaC, 2);
      const realDelta = roundTo(c0 - c1, 2);
      const useMinutes = level === 'hard';
      const timeInput = useMinutes
        ? randInt(rng, 2, 9)
        : (level === 'easy' ? pick(rng, [10, 15, 20, 30, 40, 60]) : randInt(rng, 8, 90));
      const tSec = useMinutes ? timeInput * 60 : timeInput;
      const rate = realDelta / tSec;
      const c0s = formatShort(c0, 2);
      const c1s = formatShort(c1, 2);
      const del = formatShort(realDelta, 2);
      const timeStr = useMinutes ? `${timeInput} мин` : `${timeInput} с`;
      return makeTask({
        prompt:
          `За ${timeStr} концентрация вещества в реакционной смеси уменьшилась с ${c0s} до ${c1s} моль/л. ` +
          'Вычисли среднюю скорость реакции по этому веществу в моль/(л·с).',
        hint: 'Средняя скорость по веществу равна изменению концентрации за время: v = (c₀ − c₁) / Δt. Если время дано в минутах, переведи его в секунды.',
        formula: 'v_ср = (c₀ − c₁) / Δt',
        substitution:
          (useMinutes ? `Δt = ${timeInput} мин · 60 = ${tSec} с;\n` : `Δt = ${timeInput} с;\n`) +
          `v_ср = (${c0s} − ${c1s}) / ${tSec} = ${del} / ${tSec}`,
        calculation: `v_ср = ${formatShort(rate, 6)} моль/(л·с)`,
        answer: { value: rate, decimals: 4, unit: 'моль/(л·с)', label: 'v_ср' },
        params: { c0, c1, deltaC: realDelta, tSec },
      });
    },
  });

  template({
    id: 'kinetics-rate-law',
    topic: 'equilibrium',
    title: 'Скорость по закону действующих масс',
    generate(level, rng) {
      const k = level === 'easy' ? randStep(rng, 0.10, 1.00, 0.05)
        : (level === 'medium' ? randStep(rng, 0.05, 1.50, 0.02) : randStep(rng, 0.03, 2.00, 0.01));
      const cA = level === 'easy' ? randStep(rng, 0.10, 0.60, 0.05)
        : (level === 'medium' ? randStep(rng, 0.08, 0.80, 0.02) : randStep(rng, 0.05, 0.90, 0.01));
      const cB = level === 'easy' ? randStep(rng, 0.10, 0.50, 0.05)
        : (level === 'medium' ? randStep(rng, 0.08, 0.70, 0.02) : randStep(rng, 0.05, 0.80, 0.01));
      const rate = k * cA * cA * cB;
      const ks = formatShort(k, 3);
      const cas = formatShort(cA, 2);
      const cbs = formatShort(cB, 2);
      return makeTask({
        prompt:
          'Для элементарной стадии реакции 2A + B → продукты кинетическое уравнение имеет вид v = k·c²(A)·c(B). ' +
          `Константа скорости k = ${ks} л²/(моль²·с), концентрации c(A) = ${cas} моль/л и c(B) = ${cbs} моль/л. ` +
          'Вычисли скорость реакции.',
        hint: 'Подставь концентрации в кинетическое уравнение. Концентрация A возводится в квадрат, потому что перед A в уравнении стоит коэффициент 2, а концентрация B — в первой степени.',
        formula: 'v = k · c²(A) · c(B)',
        substitution: `v = ${ks} · (${cas})² · ${cbs}`,
        calculation: `v = ${formatShort(rate, 6)} моль/(л·с)`,
        answer: { value: rate, decimals: 5, unit: 'моль/(л·с)', label: 'v' },
        params: { k, cA, cB },
      });
    },
  });

  template({
    id: 'equilibrium-constant',
    topic: 'equilibrium',
    title: 'Константа равновесия по концентрациям',
    generate(level, rng) {
      let h2 = 0, i2 = 0, hi = 0, K = 0, ok = false;
      for (let attempt = 0; attempt < 30 && !ok; attempt++) {
        h2 = level === 'easy' ? randStep(rng, 0.10, 0.60, 0.05)
          : (level === 'medium' ? randStep(rng, 0.08, 0.80, 0.02) : randStep(rng, 0.06, 0.90, 0.01));
        i2 = level === 'easy' ? randStep(rng, 0.10, 0.60, 0.05)
          : (level === 'medium' ? randStep(rng, 0.08, 0.80, 0.02) : randStep(rng, 0.06, 0.90, 0.01));
        hi = level === 'easy' ? randStep(rng, 0.30, 1.50, 0.05)
          : (level === 'medium' ? randStep(rng, 0.20, 1.80, 0.02) : randStep(rng, 0.15, 2.20, 0.01));
        K = hi * hi / (h2 * i2);
        if (K >= 0.3 && K <= 300) ok = true;
      }
      const hs = formatShort(h2, 2);
      const is = formatShort(i2, 2);
      const his = formatShort(hi, 2);
      return makeTask({
        prompt:
          'В состоянии равновесия реакции H₂(г) + I₂(г) ⇌ 2HI(г) молярные концентрации веществ равны: ' +
          `[H₂] = ${hs} моль/л, [I₂] = ${is} моль/л, [HI] = ${his} моль/л. Вычисли константу равновесия Kс.`,
        hint: 'Запиши выражение константы равновесия: концентрации продуктов в степенях коэффициентов делят на концентрации исходных веществ в степенях коэффициентов. Для этой реакции Kс = [HI]² / ([H₂]·[I₂]).',
        formula: 'Kс = [HI]² / ([H₂]·[I₂])',
        substitution: `Kс = (${his})² / (${hs} · ${is}) = ${formatShort(hi * hi, 4)} / ${formatShort(h2 * i2, 4)}`,
        calculation: `Kс = ${formatShort(K, 4)}`,
        answer: { value: K, decimals: 2, unit: '', label: 'Kс' },
        params: { h2, i2, hi },
      });
    },
  });

  // ---------- 6. Электрохимия ----------

  template({
    id: 'electro-faraday-mass',
    topic: 'electro',
    title: 'Масса металла по закону Фарадея',
    generate(level, rng) {
      const m = pick(rng, DEPOSIT_METALS);
      const current = level === 'easy'
        ? pick(rng, [1, 1.5, 2, 2.5, 3])
        : (level === 'medium' ? randStep(rng, 0.5, 4.0, 0.1) : randStep(rng, 0.3, 5.0, 0.05));
      const timeMin = level === 'easy'
        ? pick(rng, [10, 15, 20, 25, 30, 40, 45, 60])
        : (level === 'medium' ? randInt(rng, 5, 90) : randInt(rng, 4, 120));
      const tSec = timeMin * 60;
      const mass = m.M * current * tSec / (m.n * F_CONST);
      const I = formatShort(current, 2);
      return makeTask({
        prompt:
          `При электролизе раствора ${m.saltName} (${m.salt}) током силой ${I} А в течение ${timeMin} мин на катоде восстанавливается ${m.name}: ` +
          `${m.ion} + ${m.n}e⁻ → ${m.metal}. Какая масса металла выделится? Выход по току принять 100 %. F = 96 485 Кл/моль.`,
        hint: 'Переведи время в секунды и подставь в объединённый закон Фарадея: m = M·I·t / (n·F), где n — число электронов в полуреакции восстановления, F = 96 485 Кл/моль.',
        formula:
          'm = M · I · t / (n · F);\n' +
          't(с) = t(мин) · 60;\n' +
          `${m.ion} + ${m.n}e⁻ → ${m.metal}  (n = ${m.n})`,
        substitution:
          `t = ${timeMin} · 60 = ${tSec} с;\n` +
          `m = ${m.M} · ${I} · ${tSec} / (${m.n} · 96 485)`,
        calculation: `m(${m.metal}) = ${formatShort(mass, 5)} г`,
        answer: { value: mass, decimals: 3, unit: 'г', label: `m(${m.metal})` },
        params: { metal: m.metal, MM: m.M, n: m.n, current, timeMin },
      });
    },
  });

  template({
    id: 'electro-faraday-gas',
    topic: 'electro',
    title: 'Объём водорода при электролизе воды',
    generate(level, rng) {
      const current = level === 'easy'
        ? pick(rng, [2, 2.5, 3, 4, 5])
        : (level === 'medium' ? randStep(rng, 1.5, 6.0, 0.1) : randStep(rng, 1.0, 8.0, 0.05));
      const timeMin = level === 'easy'
        ? pick(rng, [20, 30, 40, 45, 60])
        : (level === 'medium' ? randInt(rng, 15, 90) : randInt(rng, 20, 150));
      const tSec = timeMin * 60;
      const charge = current * tSec;
      const nElectrons = charge / F_CONST;
      const nH2 = nElectrons / 2;
      const volume = nH2 * VM;
      const I = formatShort(current, 2);
      const Q = formatShort(charge, 1);
      const ne = formatShort(nElectrons, 5);
      const nh = formatShort(nH2, 5);
      return makeTask({
        prompt:
          `При электролизе воды током силой ${I} А в течение ${timeMin} мин на катоде выделяется водород. ` +
          'Какой объём водорода (н. у.) образуется? Выход по току принять 100 %. F = 96 485 Кл/моль, Vₘ = 22,4 л/моль.',
        hint: 'Найди заряд Q = I·t (время в секундах), затем количество электронов Q/F. По полуреакции 2H₂O + 2e⁻ → H₂ + 2OH⁻ на 1 моль H₂ нужно 2 моль электронов.',
        formula:
          'Q = I · t;\n' +
          'n(e⁻) = Q / F;\n' +
          '2H₂O + 2e⁻ → H₂ + 2OH⁻  ⇒  n(H₂) = n(e⁻) / 2;\n' +
          'V(H₂) = n(H₂) · Vₘ,  Vₘ = 22,4 л/моль',
        substitution:
          `t = ${timeMin} · 60 = ${tSec} с;\n` +
          `Q = ${I} · ${tSec} = ${Q} Кл;\n` +
          `n(e⁻) = ${Q} / 96 485 = ${ne} моль;\n` +
          `n(H₂) = ${ne} / 2 = ${nh} моль`,
        calculation: `V(H₂) = ${nh} · 22,4 = ${formatShort(volume, 5)} л`,
        answer: { value: volume, decimals: 3, unit: 'л', label: 'V(H₂)' },
        params: { current, timeMin },
      });
    },
  });

  template({
    id: 'electro-emf',
    topic: 'electro',
    title: 'ЭДС гальванического элемента',
    generate(level, rng) {
      const minLevel = level === 'easy' ? 0 : (level === 'medium' ? 1 : 2);
      const pool = ELECTRODES.filter(e => e.minLevel <= minLevel);
      let a = null, b = null;
      for (let attempt = 0; attempt < 40 && !a; attempt++) {
        const pair = shuffleWith(rng, pool).slice(0, 2);
        if (pair.length === 2 && pair[0].phi !== pair[1].phi) { a = pair[0]; b = pair[1]; }
      }
      const cathode = a.phi > b.phi ? a : b;
      const anode = a.phi > b.phi ? b : a;
      const emf = cathode.phi - anode.phi;
      return makeTask({
        prompt:
          `Стандартные электродные потенциалы: φ°(${a.label}) = ${formatNumber(a.phi, 2)} В; φ°(${b.label}) = ${formatNumber(b.phi, 2)} В. ` +
          'Вычисли стандартную ЭДС гальванического элемента, составленного из этих электродов.',
        hint: 'ЭДС равна разности потенциалов катода и анода: E° = φ°(катода) − φ°(анода). Катод — электрод с бо́льшим (более положительным) потенциалом.',
        formula: 'E° = φ°(катода) − φ°(анода);\nкатод — электрод с бо́льшим φ°',
        substitution: `E° = φ°(${cathode.label}) − φ°(${anode.label}) = ${formatNumber(cathode.phi, 2)} − (${formatNumber(anode.phi, 2)})`,
        calculation: `E° = ${formatShort(emf, 3)} В`,
        answer: {
          value: emf, decimals: 2, unit: 'В', label: 'E°',
          suffix: `Катод — ${cathode.metal}, анод — ${anode.metal}.`,
        },
        params: { phiC: cathode.phi, phiA: anode.phi, cathode: cathode.metal, anode: anode.metal },
      });
    },
  });

  // ======================================================================
  // Темы и публичный API
  // ======================================================================

  const TOPIC_DEFS = [
    {
      id: 'stoich', title: 'Стехиометрия', short: 'Стехиометрия',
      description: 'Массы продуктов и реагентов, выход реакции, объёмы газов по уравнению.',
      templateIds: ['stoich-mass-product', 'stoich-yield', 'stoich-gas-volume'],
    },
    {
      id: 'solutions', title: 'Растворы', short: 'Растворы',
      description: 'Массовая доля, разбавление, молярная концентрация.',
      templateIds: ['solutions-mass-fraction', 'solutions-dilution', 'solutions-molarity'],
    },
    {
      id: 'gases', title: 'Газовые законы', short: 'Газовые законы',
      description: 'Молярный объём, уравнение Менделеева — Клапейрона, объединённый газовый закон, газовые смеси.',
      templateIds: ['gases-volume-from-mass', 'gases-clapeyron', 'gases-combined', 'gases-mixture'],
    },
    {
      id: 'thermo', title: 'Термохимия', short: 'Термохимия',
      description: 'Теплота сгорания, нагревание воды, закон Гесса.',
      templateIds: ['thermo-combustion-heat', 'thermo-heating-water', 'thermo-hess'],
    },
    {
      id: 'equilibrium', title: 'Равновесие и кинетика', short: 'Равновесие и кинетика',
      description: 'Средняя скорость, закон действующих масс, константа равновесия.',
      templateIds: ['kinetics-rate-change', 'kinetics-rate-law', 'equilibrium-constant'],
    },
    {
      id: 'electro', title: 'Электрохимия', short: 'Электрохимия',
      description: 'Закон Фарадея: масса металла и объём водорода; ЭДС гальванического элемента.',
      templateIds: ['electro-faraday-mass', 'electro-faraday-gas', 'electro-emf'],
    },
  ];

  const TEMPLATE_BY_ID = new Map(TEMPLATES.map(t => [t.id, t]));
  const TOPICS = TOPIC_DEFS.map(def => {
    const templates = def.templateIds.map(id => {
      const t = TEMPLATE_BY_ID.get(id);
      if (!t) throw new Error('calc_tasks: неизвестный шаблон ' + id);
      return t;
    });
    return {
      id: def.id, title: def.title, short: def.short, description: def.description,
      templates,
    };
  });
  const TOPIC_BY_ID = new Map(TOPICS.map(t => [t.id, t]));
  const ALL_TEMPLATES = TOPICS.reduce((acc, t) => acc.concat(t.templates), []);

  function resolveSeed(seed) {
    if (seed != null && Number.isFinite(Number(seed))) return (Number(seed) >>> 0);
    return ((Math.floor(Math.random() * 0x100000000) ^ (Date.now() & 0xffffffff)) >>> 0);
  }

  function generate(topicId, levelId, seed) {
    const topic = TOPIC_BY_ID.get(topicId) || TOPICS[0];
    const level = LEVEL_BY_ID.get(levelId) || LEVELS[0];
    const numericSeed = resolveSeed(seed);
    const rng = createRng(numericSeed);
    const tpl = topic.templates[randInt(rng, 0, topic.templates.length - 1)];
    const base = tpl.generate(level.id, rng);
    return Object.assign({}, base, {
      templateId: tpl.id,
      templateTitle: tpl.title,
      topicId: topic.id,
      topicTitle: topic.title,
      levelId: level.id,
      levelTitle: level.title,
      seed: numericSeed,
      id: topic.id + ':' + tpl.id + ':' + numericSeed,
    });
  }

  return {
    version: 1,
    levels: LEVELS,
    topics: TOPICS,
    templates: ALL_TEMPLATES,
    templateCount: ALL_TEMPLATES.length,
    generate,
    createRng,
    checkAnswer,
    parseAnswer,
    toleranceFor,
    formatNumber,
    formatShort,
    formatAnswer,
    formatTolerance,
    roundingText,
    roundTo,
    constants: { VM, R_KPA, F_CONST, C_WATER },
  };
});
