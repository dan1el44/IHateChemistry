'use strict';
/* Автономные тесты парсера и расчёта молярной массы. Запуск: node tests/test_molar_mass.js */
const assert = require('assert');
const fs = require('fs');
const path = require('path');
const vm = require('vm');

const ROOT = path.resolve(__dirname, '..');
const sandbox = { window: {}, console };
vm.createContext(sandbox);
vm.runInContext(fs.readFileSync(path.join(ROOT, 'dist', 'atomic_weights.js'), 'utf8'), sandbox);
vm.runInContext(fs.readFileSync(path.join(ROOT, 'dist', 'molar_mass.js'), 'utf8'), sandbox);

const table = sandbox.window.ATOMIC_WEIGHTS;
const M = sandbox.window.MolarMass;
let passed = 0;

function test(name, fn) {
  try {
    fn();
    passed++;
    console.log('ok - ' + name);
  } catch (err) {
    console.error('FAIL - ' + name);
    throw err;
  }
}

function plain(value) {
  return JSON.parse(JSON.stringify(value));
}

function ok(formula) {
  const r = M.calculate(formula);
  assert.strictEqual(r.ok, true, formula + ' должен считаться: ' + (r.message || r.code));
  return plain(r);
}

function bad(formula, code) {
  const r = M.calculate(formula);
  assert.strictEqual(r.ok, false, formula + ' должен быть отклонён');
  if (code) assert.strictEqual(r.code, code, formula + ': ожидался код ' + code + ', получен ' + r.code + ' (' + r.message + ')');
  assert.ok(typeof r.message === 'string' && r.message.length > 5, formula + ': нужно понятное сообщение');
  return r;
}

function almost(actual, expected, eps = 1e-9) {
  assert.ok(Math.abs(actual - expected) <= eps, actual + ' != ' + expected + ' (±' + eps + ')');
}

test('таблица: 118 элементов, 84 численных, 34 без стандартной массы', () => {
  assert.strictEqual(Object.keys(table.elements).length, 118);
  const all = Object.values(table.elements);
  assert.strictEqual(all.filter(e => e.standard).length, 84);
  assert.strictEqual(all.filter(e => !e.standard).length, 34);
  for (const e of all) {
    if (e.standard) assert.ok(typeof e.weight === 'number' && e.weight > 0);
    else {
      assert.strictEqual(e.weight, null);
      assert.ok(/не установлена/i.test(e.note));
    }
  }
  assert.strictEqual(table.id, 'iupac-ciaaw-abridged-2024');
  assert.strictEqual(M.getAtomicMass('H'), 1.008);
  assert.strictEqual(M.getAtomicMass('O'), 15.999);
  assert.strictEqual(M.getAtomicMass('Tc'), null);
  assert.strictEqual(M.getAtomicMass('Og'), null);
});

test('H2O = 18,015 г/моль; H — 2,016; O — 15,999; 11,19 % + 88,81 %', () => {
  const r = ok('H2O');
  almost(r.molarMass, 18.015);
  assert.strictEqual(r.molarMassText, '18,015');
  assert.deepStrictEqual(r.elements.map(e => [e.symbol, e.count, e.contribution, e.percent]), [
    ['H', 2, 2.016, 11.19],
    ['O', 1, 15.999, 88.81],
  ]);
  assert.strictEqual(r.elements[0].contributionText, '2,016');
  assert.strictEqual(r.elements[1].percentText, '88,81');
  assert.strictEqual(r.percentSumUnits, 10000);
});

test('H2SO4 = 98,072 г/моль; Al2(SO4)3 = 342,132 г/моль', () => {
  const a = ok('H2SO4');
  almost(a.molarMass, 98.072);
  almost(a.molarMass, 2 * 1.008 + 32.06 + 4 * 15.999);
  assert.deepStrictEqual(a.elements.map(e => [e.symbol, e.count]), [['H', 2], ['S', 1], ['O', 4]]);
  assert.strictEqual(a.percentSumUnits, 10000);
  const b = ok('Al2(SO4)3');
  almost(b.molarMass, 342.132);
  almost(b.molarMass, 2 * 26.982 + 3 * (32.06 + 4 * 15.999));
  assert.deepStrictEqual(b.elements.map(e => [e.symbol, e.count]), [['Al', 2], ['S', 3], ['O', 12]]);
  assert.deepStrictEqual(b.elements.map(e => e.percentText), ['15,77', '28,11', '56,12']);
  assert.strictEqual(b.percentSumUnits, 10000);
});

test('CuSO4·5H2O = 249,677 г/моль; все элементы гидрата учтены', () => {
  const r = ok('CuSO4·5H2O');
  almost(r.molarMass, 249.677);
  almost(r.molarMass, 63.546 + 32.06 + 9 * 15.999 + 10 * 1.008);
  assert.deepStrictEqual(r.elements.map(e => [e.symbol, e.count]), [['Cu', 1], ['S', 1], ['O', 9], ['H', 10]]);
  assert.deepStrictEqual(r.elements.map(e => e.percentText), ['25,45', '12,84', '57,67', '4,04']);
  assert.strictEqual(r.percentSumUnits, 10000);
  assert.strictEqual(r.totalAtoms, 21);
});

test('гидраты через * и . и Unicode-подстрочные цифры дают тот же результат', () => {
  const base = ok('CuSO4·5H2O');
  for (const f of ['CuSO4*5H2O', 'CuSO4.5H2O', 'CuSO₄·5H₂O', 'CuSO₄*5H₂O', 'CuSO4 ⋅ 5 H2O']) {
    const r = ok(f);
    almost(r.molarMass, base.molarMass);
    assert.deepStrictEqual(r.elements.map(e => [e.symbol, e.count]), [['Cu', 1], ['S', 1], ['O', 9], ['H', 10]], f);
    assert.strictEqual(r.percentSumUnits, 10000, f);
  }
});

test('CO (28,010) и Co (58,933) — разные вещества', () => {
  const co = ok('CO');
  const cobalt = ok('Co');
  almost(co.molarMass, 28.010);
  almost(cobalt.molarMass, 58.933);
  assert.notStrictEqual(co.molarMass, cobalt.molarMass);
  assert.deepStrictEqual(co.elements.map(e => e.symbol), ['C', 'O']);
  assert.deepStrictEqual(cobalt.elements.map(e => e.symbol), ['Co']);
  assert.strictEqual(cobalt.elements[0].count, 1);
  assert.strictEqual(cobalt.elements[0].percentUnits, 10000);
  bad('co', 'lowercase');
});

test('вложенные и разные скобки, комплексные ионы, несколько гидратных частей', () => {
  assert.deepStrictEqual(ok('Ca(OH)2').elements.map(e => [e.symbol, e.count]), [['Ca', 1], ['O', 2], ['H', 2]]);
  assert.deepStrictEqual(ok('K4[Fe(CN)6]').elements.map(e => [e.symbol, e.count]), [['K', 4], ['Fe', 1], ['C', 6], ['N', 6]]);
  assert.deepStrictEqual(ok('[Zn(NH3)2]Cl2').elements.map(e => [e.symbol, e.count]), [['Zn', 1], ['N', 2], ['H', 6], ['Cl', 2]]);
  almost(ok('{Ca3[Fe(CN)6]2}').molarMass, ok('Ca3Fe2C12N12').molarMass);
  const multi = ok('CuSO4·5H2O·2H2O');
  almost(multi.molarMass, 63.546 + 32.06 + 11 * 15.999 + 14 * 1.008);
  assert.deepStrictEqual(multi.elements.map(e => [e.symbol, e.count]), [['Cu', 1], ['S', 1], ['O', 11], ['H', 14]]);
});

test('распространённые формулы считаются и дают сумму долей 100,00 %', () => {
  const formulas = [
    'CO2', 'CH4', 'NaCl', 'CaCO3', 'CH3COOH', 'C6H12O6', 'Fe2(SO4)3', 'Ca3(PO4)2',
    'KMnO4', 'Na2CO3·10H2O', '(NH4)2Cr2O7', 'K2Cr2O7', 'H2O2', 'O3', 'P4', 'S8', 'C60',
    'NH4NO3', 'Al(OH)3', 'NaHCO3', 'Fe3O4', 'SiO2', 'HClO4', 'BaSO4', 'AgNO3',
  ];
  for (const f of formulas) {
    const r = ok(f);
    assert.ok(r.molarMass > 0, f);
    assert.ok(r.elements.length >= 1, f);
    assert.strictEqual(r.percentSumUnits, 10000, f + ': сумма в сотых долях процента');
    almost(r.elements.reduce((s, e) => s + e.percent, 0), 100, 1e-9);
    for (const e of r.elements) {
      assert.ok(e.count > 0 && e.count === Math.round(e.count), f);
      assert.ok(typeof e.contribution === 'number' && e.contribution > 0, f);
      assert.strictEqual(e.contributionText, M.formatNumber(e.contribution, 3, true), f + ' ' + e.symbol);
    }
  }
});

test('округление долей методом наибольших остатков всегда даёт ровно 100,00 %', () => {
  assert.deepStrictEqual(Array.from(M.roundPercentUnits([1 / 3 * 10000, 1 / 3 * 10000, 1 / 3 * 10000])), [3334, 3333, 3333]);
  assert.deepStrictEqual(Array.from(M.roundPercentUnits([10000])), [10000]);
  assert.deepStrictEqual(Array.from(M.roundPercentUnits([5000, 5000])), [5000, 5000]);
  const units = M.roundPercentUnits([0.00005 * 10000, 0.00005 * 10000, 0.9999 * 10000]);
  assert.deepStrictEqual(Array.from(units), [1, 0, 9999]);
  assert.strictEqual(units.reduce((a, b) => a + b, 0), 10000);
  for (const f of ['H2O', 'H2SO4', 'Al2(SO4)3', 'CuSO4·5H2O', 'C60H122', 'U238']) {
    const r = M.calculate(f);
    if (r.ok) assert.strictEqual(r.percentSumUnits, 10000, f);
  }
});

test('элементы без стандартной атомной массы корректно помечаются, а не считаются по выдуманной массе', () => {
  for (const f of ['Tc', 'Pm', 'Po', 'Og', 'H2TcO4', 'U238']) {
    const r = M.calculate(f);
    if (f === 'U238') { assert.strictEqual(r.ok, true); continue; }
    assert.strictEqual(r.ok, false, f);
    assert.strictEqual(r.code, 'no_standard_weight', f);
    assert.ok(/не установлена IUPAC/i.test(r.message), f);
    assert.ok(Array.isArray(r.missing) && r.missing.length >= 1, f);
    assert.strictEqual(r.molarMass, undefined, f);
  }
  assert.strictEqual(ok('ThO2').ok, true);
});

test('невалидный ввод отклоняется с понятными сообщениями', () => {
  bad('', 'empty');
  bad('   ', 'empty');
  bad('H2O + CO2', 'equation');
  bad('2H2 + O2 = 2H2O', 'equation');
  bad('H2 + O2 → H2O', 'equation');
  bad('2H2O ⇌ 2H2 + O2', 'equation');
  bad('2H2O', 'coefficient');
  bad('2 H2O', 'coefficient');
  bad('2(H2O)', 'coefficient');
  bad('H2O)', 'extra-bracket');
  bad('Ca(OH2', 'unclosed-bracket');
  bad('Ca(OH]', 'bracket-mismatch');
  bad('Ca(OH]2', 'bracket-mismatch');
  bad('Ca()2', 'empty-brackets');
  bad('Ca(OH)0', 'subscript');
  bad('Ca(OH)02', 'subscript');
  bad('Fe0', 'subscript');
  bad('Xx', 'unknown-element');
  bad('H2Q', 'unknown-element');
  bad('h2o', 'lowercase');
  bad('CuSO4·', 'hydrate-trailing');
  bad('·5H2O', 'hydrate-leading');
  bad('CuSO4··5H2O', 'hydrate-empty');
  bad('CuSO4·5', 'hydrate-coefficient');
  bad('CuSO4·0H2O', 'hydrate-coefficient');
  bad('H2O-', 'invalid-char');
  bad('H2O^2+', 'equation');
  bad('Н2О', 'cyrillic');
  bad('H2O/2', 'invalid-char');
  bad('H2O,5', 'invalid-char');
});

test('пробелы внутри формулы допустимы и не меняют состав', () => {
  const r = ok(' H 2 O ');
  almost(r.molarMass, 18.015);
  assert.deepStrictEqual(r.elements.map(e => [e.symbol, e.count]), [['H', 2], ['O', 1]]);
  const nested = ok('(H2O)2');
  almost(nested.molarMass, 2 * 18.015);
  assert.deepStrictEqual(nested.elements.map(e => [e.symbol, e.count]), [['H', 4], ['O', 2]]);
});

test('parseFormula возвращает структуру без DOM и не бросает исключение', () => {
  const p = plain(M.parseFormula('Al2(SO4)3'));
  assert.strictEqual(p.ok, true);
  assert.deepStrictEqual(p.order, ['Al', 'S', 'O']);
  assert.deepStrictEqual(p.counts, { Al: 2, S: 3, O: 12 });
  assert.strictEqual(p.totalAtoms, 17);
  const e = plain(M.parseFormula('Xx2'));
  assert.strictEqual(e.ok, false);
  assert.strictEqual(e.code, 'unknown-element');
});

console.log('\nALL MOLAR MASS TESTS PASSED (' + passed + ')');
