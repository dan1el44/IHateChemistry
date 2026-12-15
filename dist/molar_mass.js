/* IHateChemistry — локальный разбор формул и расчёт молярной массы.
   Использует общий window.ATOMIC_WEIGHTS; сетевых запросов нет. */
(function (root) {
  'use strict';

  var SUBSCRIPTS = {
    '₀': '0', '₁': '1', '₂': '2', '₃': '3', '₄': '4',
    '₅': '5', '₆': '6', '₇': '7', '₈': '8', '₉': '9',
  };
  var HYDRATE_SEPARATORS = /[·⋅•∙*.]/;
  var HYDRATE_SEPARATORS_G = /[·⋅•∙*.]/g;
  var OPEN_TO_CLOSE = { '(': ')', '[': ']', '{': '}' };
  var MAX_COUNT = 100000;
  var MAX_SEGMENTS = 24;
  var PERCENT_SCALE = 10000; // 100.00 % в сотых долях процента

  function getTable() {
    var table = root.ATOMIC_WEIGHTS;
    if (!table || !table.elements) {
      throw new Error('Таблица атомных масс не загружена (atomic_weights.js).');
    }
    return table;
  }

  function ParserError(code, message) {
    this.name = 'FormulaError';
    this.code = code;
    this.message = message;
  }
  ParserError.prototype = Object.create(Error.prototype);

  function fail(code, message) {
    throw new ParserError(code, message);
  }

  function normalizeInput(input) {
    return String(input == null ? '' : input)
      .replace(/[₀₁₂₃₄₅₆₇₈₉]/g, function (ch) { return SUBSCRIPTS[ch]; })
      .replace(/\s+/g, '');
  }

  function parseOrThrow(input) {
    var raw = String(input == null ? '' : input);
    var text = normalizeInput(raw);
    if (!text) fail('empty', 'Введите формулу вещества, например H2O или Al2(SO4)3.');
    if (/[=→⇌⇄↔⟶⟷]|->|=>/.test(text)) {
      fail('equation', 'Это уравнение реакции. Калькулятор принимает формулу одного вещества — без «=», стрелок и коэффициентов.');
    }
    if (text.indexOf('+') !== -1) {
      fail('equation', 'Знак «+» в формуле недопустим: введите состав одного вещества, например Al2(SO4)3.');
    }
    if (/^[0-9]/.test(text)) {
      fail('coefficient', 'Перед формулой нельзя ставить коэффициент. Введите состав вещества, например H2O.');
    }
    if (/[А-Яа-яЁё]/.test(text)) {
      fail('cyrillic', 'Используйте латинские обозначения элементов: например, H2O, а не Н2О.');
    }
    if (/^[·⋅•∙*.]/.test(text)) {
      fail('hydrate-leading', 'Формула не может начинаться со знака гидрата. Начните с вещества, например CuSO4·5H2O.');
    }
    if (/[·⋅•∙*.]$/.test(text)) {
      fail('hydrate-trailing', 'После знака гидрата нужна формула, например ·5H2O.');
    }
    if (/[·⋅•∙*.]{2,}/.test(text)) {
      fail('hydrate-empty', 'Между знаками гидрата пропущена формула. Пример: CuSO4·5H2O.');
    }

    var table = getTable();
    var segments = text.split(HYDRATE_SEPARATORS);
    if (segments.length > MAX_SEGMENTS) fail('limit', 'Слишком много частей гидрата для одного расчёта.');

    var total = {};
    var order = [];
    var totalAtoms = 0;

    function add(symbol, count, multiplier) {
      var n = count * multiplier;
      if (!Number.isFinite(n) || n <= 0) fail('subscript', 'Индекс атомов должен быть положительным целым числом.');
      if (totalAtoms + n > 1000000) fail('limit', 'Слишком много атомов для одного расчёта.');
      if (!Object.prototype.hasOwnProperty.call(total, symbol)) {
        total[symbol] = 0;
        order.push(symbol);
      }
      total[symbol] += n;
      totalAtoms += n;
    }

    function parseSegment(segment, index) {
      var pos = 0;
      var len = segment.length;
      var multiplier = 1;

      // Коэффициент перед формулой разрешён только после знака гидрата.
      if (index > 0) {
        var digitStart = pos;
        while (pos < len && textCharIsDigit(segment[pos])) pos++;
        if (pos > digitStart) {
          var multText = segment.slice(digitStart, pos);
          if (/^0/.test(multText)) fail('hydrate-coefficient', 'Коэффициент гидрата должен быть положительным целым числом без ведущего нуля.');
          multiplier = Number(multText);
          if (!Number.isSafeInteger(multiplier) || multiplier <= 0 || multiplier > MAX_COUNT) {
            fail('limit', 'Слишком большой коэффициент гидрата.');
          }
        }
        if (pos >= len) fail('hydrate-coefficient', 'После коэффициента гидрата нужна формула, например ·5H2O.');
      }

      function readCount() {
        var start = pos;
        while (pos < len && textCharIsDigit(segment[pos])) pos++;
        if (pos === start) return 1;
        var digits = segment.slice(start, pos);
        if (/^0+$/.test(digits)) fail('subscript', 'Индекс атомов должен быть положительным целым числом — ноль недопустим.');
        if (digits.length > 1 && digits.charAt(0) === '0') fail('subscript', 'Индекс атомов не должен начинаться с нуля.');
        if (digits.length > 7) fail('limit', 'Слишком большой индекс атомов.');
        var value = Number(digits);
        if (!Number.isSafeInteger(value) || value <= 0) fail('subscript', 'Некорректный индекс атомов.');
        if (value > MAX_COUNT) fail('limit', 'Слишком большой индекс атомов (допустимо до ' + MAX_COUNT + ').');
        return value;
      }

      function parseSequence(expectedClose) {
        var counts = {};
        var any = false;
        while (pos < len) {
          var ch = segment[pos];
          if (expectedClose && ch === expectedClose) {
            if (!any) fail('empty-brackets', 'Пустые скобки недопустимы.');
            pos++;
            return counts;
          }
          if (ch === ')' || ch === ']' || ch === '}') {
            if (expectedClose) {
              fail('bracket-mismatch', 'Закрывающая скобка «' + ch + '» не совпадает с открывающей «' + expectedOpenFor(expectedClose) + '».');
            }
            fail('extra-bracket', 'Лишняя закрывающая скобка «' + ch + '».');
          }
          if (OPEN_TO_CLOSE[ch]) {
            var close = OPEN_TO_CLOSE[ch];
            pos++;
            var inner = parseSequence(close);
            var innerCount = readCount();
            Object.keys(inner).forEach(function (sym) { addTo(counts, sym, inner[sym] * innerCount); });
            any = true;
            continue;
          }
          if (/[A-Z]/.test(ch)) {
            var symbol = ch;
            pos++;
            if (pos < len && /[a-z]/.test(segment[pos])) {
              symbol += segment[pos];
              pos++;
            }
            if (!Object.prototype.hasOwnProperty.call(table.elements, symbol)) {
              fail('unknown-element', 'Неизвестный химический элемент «' + symbol + '». Проверьте написание и регистр: Co — кобальт, CO — оксид углерода(II).');
            }
            var count = readCount();
            addTo(counts, symbol, count);
            any = true;
            continue;
          }
          if (/[a-z]/.test(ch)) {
            fail('lowercase', 'Символ элемента должен начинаться с заглавной буквы: «' + ch + '». Проверьте регистр: Co — кобальт, CO — оксид углерода(II).');
          }
          if (textCharIsDigit(ch)) {
            fail('unexpected-digit', 'Индекс может стоять только после элемента или закрывающей скобки.');
          }
          fail('invalid-char', 'Недопустимый символ «' + ch + '» в формуле.');
        }
        if (expectedClose) fail('unclosed-bracket', 'Не хватает закрывающей скобки «' + expectedClose + '».');
        if (!any) fail('empty', 'Формула пуста.');
        return counts;
      }

      var counts = parseSequence(null);
      Object.keys(counts).forEach(function (sym) { add(sym, counts[sym], multiplier); });
    }

    for (var i = 0; i < segments.length; i++) {
      if (!segments[i]) fail('empty', 'Формула пуста.');
      parseSegment(segments[i], i);
    }

    return {
      ok: true,
      input: raw,
      formula: text.replace(HYDRATE_SEPARATORS_G, '·'),
      counts: total,
      order: order,
      totalAtoms: totalAtoms,
    };
  }

  // Параметр expectedClose всегда один из символов закрывающих скобок.
  // Функция вынесена отдельно, чтобы сообщение о несовпадении было точным.
  function expectedOpenFor(close) {
    if (close === ')') return '(';
    if (close === ']') return '[';
    return '{';
  }

  function addTo(map, key, value) {
    map[key] = (map[key] || 0) + value;
  }

  function textCharIsDigit(ch) {
    return ch >= '0' && ch <= '9';
  }

  function parseFormula(input) {
    try {
      return parseOrThrow(input);
    } catch (err) {
      if (err instanceof ParserError) {
        return { ok: false, code: err.code, message: err.message, input: String(input == null ? '' : input) };
      }
      return { ok: false, code: 'internal', message: 'Не удалось разобрать формулу: ' + (err && err.message ? err.message : String(err)), input: String(input == null ? '' : input) };
    }
  }

  function trimFixed(value, digits) {
    var fixed = Number(value).toFixed(digits);
    return fixed.replace(/\.?0+$/, '');
  }

  function ruNumber(value, digits, trim) {
    var text = trim ? trimFixed(value, digits) : Number(value).toFixed(digits);
    return text.replace('.', ',');
  }

  // Округление долей методом наибольших остатков: сумма отображаемых процентов всегда ровно 100,00.
  function roundPercentUnits(rawUnits) {
    var floors = rawUnits.map(Math.floor);
    var sum = floors.reduce(function (a, b) { return a + b; }, 0);
    var left = PERCENT_SCALE - sum;
    var order = rawUnits.map(function (v, i) { return { i: i, frac: v - Math.floor(v), raw: v }; })
      .sort(function (a, b) {
        if (Math.abs(b.frac - a.frac) > 1e-12) return b.frac - a.frac;
        return a.i - b.i;
      });
    var units = floors.slice();
    for (var k = 0; k < left && order.length; k++) units[order[k % order.length].i] += 1;
    return units;
  }

  function calculate(input) {
    var parsed = parseFormula(input);
    if (!parsed.ok) return parsed;

    var table;
    try { table = getTable(); }
    catch (err) { return { ok: false, code: 'table', message: err.message, input: parsed.input }; }

    var missing = parsed.order.filter(function (sym) { return !table.elements[sym].standard || typeof table.elements[sym].weight !== 'number'; });
    if (missing.length) {
      var names = missing.map(function (sym) {
        var el = table.elements[sym];
        return sym + ' (' + el.name.toLowerCase() + ')';
      }).join(', ');
      return {
        ok: false,
        code: 'no_standard_weight',
        input: parsed.input,
        formula: parsed.formula,
        totalAtoms: parsed.totalAtoms,
        missing: missing.map(function (sym) { return { symbol: sym, name: table.elements[sym].name }; }),
        message: 'Стандартная атомная масса не установлена IUPAC для: ' + names + '. Молярная масса и массовые доли по этой таблице не рассчитываются.',
      };
    }

    var raw = parsed.order.map(function (sym) {
      var el = table.elements[sym];
      var count = parsed.counts[sym];
      var contribution = el.weight * count;
      return { symbol: sym, name: el.name, z: el.z, atomicWeight: el.weight, count: count, contribution: contribution };
    });
    var total = raw.reduce(function (acc, row) { return acc + row.contribution; }, 0);
    var rawUnits = raw.map(function (row) { return total > 0 ? (row.contribution / total) * PERCENT_SCALE : 0; });
    var units = roundPercentUnits(rawUnits);
    var elements = raw.map(function (row, i) {
      var percent = units[i] / 100;
      return Object.assign({}, row, {
        share: row.contribution / total,
        percent: percent,
        percentUnits: units[i],
        percentText: ruNumber(percent, 2, false),
        contributionText: ruNumber(row.contribution, 3, true),
      });
    });

    return {
      ok: true,
      input: parsed.input,
      formula: parsed.formula,
      totalAtoms: parsed.totalAtoms,
      molarMass: total,
      molarMassText: ruNumber(total, 3, true),
      molarMassFixed: ruNumber(total, 3, false),
      percentSumUnits: units.reduce(function (a, b) { return a + b; }, 0),
      elements: elements,
      tableId: table.id,
      tableTitle: table.title,
      precisionNote: 'Молярная масса — до 0,001 г/моль; массовые доли — до 0,01 %. Доли округлены методом наибольших остатков, поэтому их сумма равна 100,00 %.',
    };
  }

  function getAtomicMass(symbol) {
    var table = getTable();
    var el = table.elements[symbol];
    return el ? el.weight : undefined;
  }

  var api = {
    parseFormula: parseFormula,
    calculate: calculate,
    getAtomicMass: getAtomicMass,
    normalizeInput: normalizeInput,
    roundPercentUnits: roundPercentUnits,
    formatNumber: ruNumber,
    PERCENT_SCALE: PERCENT_SCALE,
  };

  root.MolarMass = api;
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
})(typeof window !== 'undefined' ? window : globalThis);
