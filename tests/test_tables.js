'use strict';
/* IHateChemistry — автономные тесты данных периодической таблицы и таблицы растворимости.
   Запуск: node tests/test_tables.js */

const fs = require('fs');
const path = require('path');
const assert = require('assert');

const dist = path.join(__dirname, '..', 'dist');
function loadWindow(files) {
  const window = {};
  for (const f of files) {
    const src = fs.readFileSync(path.join(dist, f), 'utf8');
    new Function('window', src + '\nreturn window;')(window);
  }
  return window;
}

const win = loadWindow(['atomic_weights.js', 'periodic_data.js', 'solubility_data.js']);
const AW = win.ATOMIC_WEIGHTS;
const PD = win.PERIODIC_DATA;
const SD = win.SOLUBILITY_DATA;
let passed = 0;
function ok(name, fn) {
  fn();
  passed++;
  console.log('ok - ' + name);
}

// ---------------------------------------------------------------------------
// Периодическая таблица
// ---------------------------------------------------------------------------
ok('в таблице 118 элементов, Z 1…118, символы уникальны', () => {
  const syms = Object.keys(PD.elements);
  assert.strictEqual(syms.length, 118);
  assert.strictEqual(new Set(syms).size, 118);
  const zs = syms.map(s => AW.elements[s].z).sort((a, b) => a - b);
  assert.deepStrictEqual(zs, Array.from({ length: 118 }, (_, i) => i + 1));
});

ok('каждый элемент имеет период, группу, блок, категорию и позицию', () => {
  for (const [sym, el] of Object.entries(PD.elements)) {
    assert.ok(el.category, sym);
    assert.ok(Number.isInteger(el.period) && el.period >= 1 && el.period <= 7, sym);
    assert.ok(Number.isInteger(el.group) && el.group >= 1 && el.group <= 18, sym);
    assert.ok(['s', 'p', 'd', 'f'].includes(el.block), sym);
    assert.ok(['main', 'lanthanides', 'actinides'].includes(el.row), sym);
    assert.ok(Number.isInteger(el.layoutRow) && Number.isInteger(el.layoutCol), sym);
    assert.ok(el.layoutCol >= 1 && el.layoutCol <= 18, sym);
    assert.ok(PD.categories.some(c => c.id === el.category), sym);
  }
});

ok('периоды: 2, 8, 8, 18, 18, 32, 32 элемента', () => {
  const expected = { 1: 2, 2: 8, 3: 8, 4: 18, 5: 18, 6: 32, 7: 32 };
  for (let p = 1; p <= 7; p++) {
    const list = Object.values(PD.elements).filter(e => e.period === p);
    assert.strictEqual(list.length, expected[p], 'период ' + p);
  }
});

ok('ключевые позиции: H/He, Li/B/Ne, K/Fe/Kr, Ag/I/Xe, Cs/Hf/Hg/Rn, Fr/Rf/Og', () => {
  const pos = {
    H: [1, 1], He: [1, 18],
    Li: [2, 1], Be: [2, 2], B: [2, 13], Ne: [2, 18],
    Na: [3, 1], Mg: [3, 2], Al: [3, 13], Ar: [3, 18],
    K: [4, 1], Ca: [4, 2], Fe: [4, 8], Kr: [4, 18],
    Rb: [5, 1], Ag: [5, 11], I: [5, 17], Xe: [5, 18],
    Cs: [6, 1], Ba: [6, 2], La: [6, 3], Hf: [6, 4], Hg: [6, 12], Rn: [6, 18],
    Fr: [7, 1], Ra: [7, 2], Ac: [7, 3], Rf: [7, 4], Og: [7, 18],
  };
  for (const [sym, [period, group]] of Object.entries(pos)) {
    const e = PD.elements[sym];
    assert.strictEqual(e.period, period, sym + ' период');
    assert.strictEqual(e.group, group, sym + ' группа');
  }
});

ok('группы основной сетки: у каждой из 18 групп правильное число элементов', () => {
  const main = Object.values(PD.elements).filter(e => e.row === 'main');
  const byGroup = {};
  for (const e of main) byGroup[e.group] = (byGroup[e.group] || 0) + 1;
  for (let g = 1; g <= 18; g++) {
    let expected;
    if (g === 1) expected = 7;       // H, Li, Na, K, Rb, Cs, Fr
    else if (g === 2) expected = 6;  // Be…Ra
    else if (g === 3) expected = 2;  // Sc, Y (лантаноиды и актиноиды — отдельные ряды)
    else if (g <= 12) expected = 4;  // d-блок
    else if (g <= 17) expected = 6;  // p-блок
    else expected = 7;               // He + Ne…Og
    assert.strictEqual(byGroup[g], expected, 'группа ' + g);
  }
  assert.strictEqual(main.length, 88);
});

ok('лантаноиды (57–71) и актиноиды (89–103) — отдельные ряды по 15 элементов', () => {
  const lan = Object.values(PD.elements).filter(e => e.row === 'lanthanides');
  const act = Object.values(PD.elements).filter(e => e.row === 'actinides');
  assert.strictEqual(lan.length, 15);
  assert.strictEqual(act.length, 15);
  const lanSyms = Object.keys(PD.elements).filter(s => PD.elements[s].row === 'lanthanides');
  const actSyms = Object.keys(PD.elements).filter(s => PD.elements[s].row === 'actinides');
  const lanSorted = lanSyms.slice().sort((a, b) => AW.elements[a].z - AW.elements[b].z);
  const actSorted = actSyms.slice().sort((a, b) => AW.elements[a].z - AW.elements[b].z);
  assert.deepStrictEqual(lanSorted, ['La', 'Ce', 'Pr', 'Nd', 'Pm', 'Sm', 'Eu', 'Gd', 'Tb', 'Dy', 'Ho', 'Er', 'Tm', 'Yb', 'Lu']);
  assert.deepStrictEqual(actSorted, ['Ac', 'Th', 'Pa', 'U', 'Np', 'Pu', 'Am', 'Cm', 'Bk', 'Cf', 'Es', 'Fm', 'Md', 'No', 'Lr']);
  lanSorted.forEach((sym, i) => {
    const e = PD.elements[sym];
    assert.strictEqual(e.period, 6, sym);
    assert.strictEqual(e.group, 3, sym);
    assert.strictEqual(e.block, 'f', sym);
    assert.strictEqual(e.layoutRow, 8, sym);
    assert.strictEqual(e.layoutCol, 3 + i, sym);
  });
  actSorted.forEach((sym, i) => {
    const e = PD.elements[sym];
    assert.strictEqual(e.period, 7, sym);
    assert.strictEqual(e.group, 3, sym);
    assert.strictEqual(e.block, 'f', sym);
    assert.strictEqual(e.layoutRow, 9, sym);
    assert.strictEqual(e.layoutCol, 3 + i, sym);
  });
});

ok('в сетке нет двух элементов в одной позиции (layoutRow, layoutCol)', () => {
  const seen = new Set();
  for (const [sym, e] of Object.entries(PD.elements)) {
    const key = e.layoutRow + ':' + e.layoutCol;
    assert.ok(!seen.has(key), 'дубль позиции ' + key + ' у ' + sym);
    seen.add(key);
  }
});

ok('категории: 10 категорий, суммарно 118, совпадают с подсчётом по элементам', () => {
  assert.strictEqual(PD.categories.length, 10);
  assert.strictEqual(PD.categories.reduce((s, c) => s + c.count, 0), 118);
  for (const c of PD.categories) {
    const actual = Object.values(PD.elements).filter(e => e.category === c.id).length;
    assert.strictEqual(c.count, actual, c.id);
    assert.ok(c.label && c.short, c.id);
  }
  const expected = { alkali: 6, alkaline: 6, transition: 38, post: 11, metalloid: 7, nonmetal: 7, halogen: 6, noble: 7, lanthanide: 15, actinide: 15 };
  for (const [id, n] of Object.entries(expected)) {
    assert.strictEqual(PD.categories.find(c => c.id === id).count, n, id);
  }
});

ok('атомные массы берутся из общего ATOMIC_WEIGHTS, названия — русские', () => {
  const els = AW.elements;
  let numeric = 0, nulls = 0;
  for (const [sym, w] of Object.entries(els)) {
    assert.strictEqual(PD.elements[sym].z, w.z);
    if (w.weight === null) nulls++;
    else {
      assert.ok(Number.isFinite(w.weight) && w.weight > 0, sym);
      assert.strictEqual(w.standard, true, sym);
      numeric++;
    }
    assert.ok(/[А-Яа-яЁё]/.test(w.name), sym + ' имя не на русском: ' + w.name);
  }
  assert.strictEqual(numeric, 84);
  assert.strictEqual(nulls, 34);
  const awText = fs.readFileSync(path.join(dist, 'periodic_data.js'), 'utf8');
  assert.ok(!/"weight"/.test(awText), 'в periodic_data.js не должно быть дублированных масс');
  assert.ok(/2024/.test(PD.source.weights.title), 'источник масс');
  assert.ok(/PubChem/.test(PD.source.categories.title), 'источник категорий');
});

// ---------------------------------------------------------------------------
// Растворимость
// ---------------------------------------------------------------------------
const CATION_IDS = ['H', 'NH4', 'Li', 'Na', 'K', 'Ag', 'Mg', 'Ca', 'Sr', 'Ba', 'Al', 'Zn', 'Fe2', 'Fe3', 'Cu', 'Pb'];
const ANION_IDS = ['OH', 'Cl', 'Br', 'I', 'S', 'SO3', 'SO4', 'CO3', 'SiO3', 'NO3', 'PO4', 'CH3COO'];
const VALID = new Set(['Р', 'М', 'Н', '—']);
const cell = (c, a) => SD.cells[c + '|' + a];

ok('растворимость: 16 катионов и 12 анионов в заданном порядке', () => {
  assert.deepStrictEqual(SD.cations.map(c => c.id), CATION_IDS);
  assert.deepStrictEqual(SD.anions.map(a => a.id), ANION_IDS);
  for (const c of SD.cations) assert.ok(c.html && c.text && c.name && c.charge > 0, c.id);
  for (const a of SD.anions) assert.ok(a.html && a.text && a.name && a.charge < 0, a.id);
});

ok('ровно 192 клетки; у каждой формула, название, значение и примечание', () => {
  assert.strictEqual(Object.keys(SD.cells).length, 192);
  const formulas = new Set();
  for (const c of CATION_IDS) {
    for (const a of ANION_IDS) {
      const x = cell(c, a);
      assert.ok(x, 'нет клетки ' + c + '|' + a);
      assert.ok(x.f && x.n && x.note, 'пустые поля ' + c + '|' + a);
      assert.ok(VALID.has(x.v), 'недопустимое значение ' + x.v + ' в ' + c + '|' + a);
      assert.ok(!formulas.has(x.f), 'дубль формулы ' + x.f);
      formulas.add(x.f);
    }
  }
});

ok('распределение значений: Р 106, М 8, Н 58, — 20', () => {
  const counts = { Р: 0, М: 0, Н: 0, '—': 0 };
  for (const x of Object.values(SD.cells)) counts[x.v]++;
  assert.deepStrictEqual(counts, { Р: 106, М: 8, Н: 58, '—': 20 });
  assert.deepStrictEqual(SD.counts, counts);
});

ok('официальные значения ФИПИ сохранены; «?» и пустая клетка раскрыты отдельно', () => {
  const blankOs = Object.entries(SD.cells).filter(([, x]) => x.off === 'blank');
  const unknownOs = Object.entries(SD.cells).filter(([, x]) => x.off === '?');
  assert.strictEqual(blankOs.length, 1);
  assert.strictEqual(blankOs[0][0], 'H|OH');
  assert.strictEqual(blankOs[0][1].v, '—');
  assert.strictEqual(unknownOs.length, 11);
  for (const [key, x] of unknownOs) {
    assert.ok(/ФИПИ/.test(x.note) && /«\?»/.test(x.note), key + ': нет пометки о «?» ФИПИ');
    assert.ok(VALID.has(x.v), key);
  }
  const unknownAsDash = unknownOs.filter(([, x]) => x.v === '—').length;
  const unknownAsInsol = unknownOs.filter(([, x]) => x.v === 'Н').length;
  assert.strictEqual(unknownAsDash, 9);
  assert.strictEqual(unknownAsInsol, 2);
});

ok('выборочные значения: растворимые, малорастворимые, нерастворимые и разлагающиеся', () => {
  const expected = {
    'Na|Cl': 'Р', 'Na|NO3': 'Р', 'Na|CO3': 'Р', 'Na|CH3COO': 'Р', 'NH4|Cl': 'Р', 'K|SO4': 'Р', 'Li|CO3': 'Р',
    'Ag|NO3': 'Р', 'Ag|CH3COO': 'Р', 'H|SO4': 'Р', 'H|NO3': 'Р', 'H|S': 'Р', 'H|SO3': 'Р', 'H|CO3': 'Р',
    'Ca|OH': 'М', 'Sr|OH': 'М', 'Ca|SO4': 'М', 'Ag|SO4': 'М', 'Pb|Cl': 'М', 'Pb|Br': 'М', 'Mg|SO3': 'М', 'Zn|SO3': 'М',
    'Ag|Cl': 'Н', 'Ag|Br': 'Н', 'Ag|I': 'Н', 'Ag|S': 'Н', 'Ba|SO4': 'Н', 'Sr|SO4': 'Н', 'Pb|SO4': 'Н',
    'Ca|CO3': 'Н', 'Ba|CO3': 'Н', 'Mg|OH': 'Н', 'Fe2|OH': 'Н', 'Fe3|OH': 'Н', 'Al|OH': 'Н', 'Cu|OH': 'Н',
    'Zn|OH': 'Н', 'H|SiO3': 'Н', 'Li|PO4': 'Н', 'Al|PO4': 'Н',
    'Cu|S': 'Н', 'Pb|S': 'Н', 'Zn|S': 'Н', 'Pb|I': 'Н', 'Ba|SiO3': 'Н', 'Ag|PO4': 'Н',
    'Ag|OH': '—', 'Fe3|I': '—', 'Cu|I': '—', 'Al|S': '—', 'Fe3|S': '—', 'Al|CO3': '—', 'Fe3|CO3': '—',
    'Al|CH3COO': '—', 'Fe3|CH3COO': '—', 'NH4|PO4': '—', 'H|OH': '—', 'Al|SiO3': '—', 'Fe3|SiO3': '—',
    'Al|SO3': '—', 'Fe3|SO3': '—', 'Cu|SO3': '—', 'NH4|SiO3': '—',
    'Ag|SiO3': 'Н', 'Cu|SiO3': 'Н',
  };
  for (const [key, v] of Object.entries(expected)) {
    const [c, a] = key.split('|');
    assert.strictEqual(cell(c, a).v, v, key + ' (' + cell(c, a).f + ')');
  }
});

ok('формулы и названия: кислота, основание, соль, аммоний, ацетат', () => {
  const eq = (c, a, f, namePart) => {
    assert.strictEqual(cell(c, a).f, f, c + '|' + a + ' формула');
    assert.ok(cell(c, a).n.includes(namePart), c + '|' + a + ' название: ' + cell(c, a).n);
  };
  eq('H', 'S', 'H2S', 'сероводород');
  eq('H', 'CH3COO', 'CH3COOH', 'уксусная кислота');
  eq('H', 'OH', 'H2O', 'вода');
  eq('NH4', 'OH', 'NH3·H2O', 'аммония');
  eq('NH4', 'SO4', '(NH4)2SO4', 'сульфат аммония');
  eq('Al', 'SO4', 'Al2(SO4)3', 'сульфат алюминия');
  eq('Fe2', 'PO4', 'Fe3(PO4)2', 'фосфат железа(II)');
  eq('Fe3', 'PO4', 'FePO4', 'фосфат железа(III)');
  eq('Pb', 'NO3', 'Pb(NO3)2', 'нитрат свинца(II)');
  eq('Na', 'CH3COO', 'CH3COONa', 'ацетат натрия');
  eq('Cu', 'CH3COO', 'Cu(CH3COO)2', 'ацетат меди(II)');
  eq('Al', 'OH', 'Al(OH)3', 'гидроксид алюминия');
  eq('H', 'SiO3', 'H2SiO3', 'кремниевая кислота');
});

ok('источник и условия указаны в данных', () => {
  assert.ok(SD.source.title.includes('ФИПИ') && SD.source.title.includes('2026'));
  assert.ok(SD.source.pageUrl.startsWith('https://fipi.ru/'));
  assert.strictEqual(SD.source.pdfUrl, 'https://doc.fipi.ru/ege/demoversii-specifikacii-kodifikatory/2026/hi_11_2026.zip');
  assert.ok(SD.conditions.includes('20–25 °C'));
  assert.strictEqual(SD.legend.length, 4);
  assert.deepStrictEqual(SD.legend.map(x => x.symbol), ['Р', 'М', 'Н', '—']);
  assert.ok(SD.source.note.includes('H⁺/OH⁻') || SD.source.note.includes('H⁺'));
  assert.ok(SD.source.crossCheck.some(x => x.includes('Рабинович')));
  assert.ok(SD.source.crossCheck.some(x => x.includes('IUPAC')));
});

console.log('\nALL TABLE DATA TESTS PASSED (' + passed + ')');
