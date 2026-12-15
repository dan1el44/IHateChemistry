/* IHateChemistry — локальный поисковый движок.
   Без DOM, без сети и без внешних зависимостей: используется в dist/app.js и в Node-тестах.
   Текст нормализуется (регистр, ё/е, пробелы, Unicode-индексы), а точные совпадения
   формул (H2SO4 / CO / Co) проверяются с учётом регистра. */
(function (root, factory) {
  var api = factory();
  if (typeof module === 'object' && module.exports) module.exports = api;
  if (root) root.CHEM_SEARCH = api;
})(typeof window !== 'undefined' ? window : (typeof globalThis !== 'undefined' ? globalThis : this), function () {
  'use strict';

  var SYMBOL_FOLD = {
    '₀': '0', '₁': '1', '₂': '2', '₃': '3', '₄': '4',
    '₅': '5', '₆': '6', '₇': '7', '₈': '8', '₉': '9',
    '⁰': '0', '¹': '1', '²': '2', '³': '3', '⁴': '4',
    '⁵': '5', '⁶': '6', '⁷': '7', '⁸': '8', '⁹': '9',
    '⁺': '+', '⁻': '-', '−': '-', '–': '-',
    '\u00A0': ' ', '\u2007': ' ', '\u2009': ' ', '\u202F': ' ', '\u2028': ' ', '\u2029': ' '
  };

  var LATEX_SYMBOLS = {
    alpha: 'α', beta: 'β', gamma: 'γ', Gamma: 'Γ', delta: 'δ', Delta: 'Δ',
    epsilon: 'ε', varepsilon: 'ε', zeta: 'ζ', eta: 'η', theta: 'θ', vartheta: 'ϑ',
    kappa: 'κ', lambda: 'λ', mu: 'μ', nu: 'ν', xi: 'ξ', pi: 'π', Pi: 'Π',
    rho: 'ρ', sigma: 'σ', Sigma: 'Σ', tau: 'τ', upsilon: 'υ', phi: 'φ',
    varphi: 'φ', Phi: 'Φ', chi: 'χ', psi: 'ψ', omega: 'ω', Omega: 'Ω',
    times: '×', cdot: '·', div: '÷', pm: '±', mp: '∓',
    to: '→', rightarrow: '→', longrightarrow: '⟶', leftarrow: '←',
    leftrightarrow: '↔', rightleftharpoons: '⇌', xrightleftharpoons: '⇌',
    approx: '≈', sim: '~', neq: '≠', ne: '≠', le: '≤', leq: '≤', ge: '≥', geq: '≥',
    ll: '≪', gg: '≫', infty: '∞', sum: 'Σ', prod: 'Π', int: '∫',
    partial: '∂', nabla: '∇', degree: '°', circ: '°', ldots: '…', dots: '…', cdots: '⋯'
  };

  var TYPE_GROUPS = [
    { type: 'formula', label: 'Формулы' },
    { type: 'reaction', label: 'Реакции' },
    { type: 'term', label: 'Термины' },
    { type: 'cheatsheet', label: 'Шпаргалки' },
    { type: 'summary', label: 'Конспекты' },
    { type: 'card', label: 'Карточки' }
  ];

  function escapeHtml(s) {
    return String(s == null ? '' : s)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function foldSearchChar(ch) {
    var mapped = Object.prototype.hasOwnProperty.call(SYMBOL_FOLD, ch) ? SYMBOL_FOLD[ch] : ch;
    var low = mapped.toLowerCase();
    if (low.length !== 1) low = mapped;
    if (low === 'ё') low = 'е';
    return low;
  }

  // Построчное (1:1 по длине) преобразование для поиска и подсветки в DOM.
  function foldSearch(str) {
    var s = String(str == null ? '' : str);
    var out = '';
    for (var i = 0; i < s.length; i++) out += foldSearchChar(s[i]);
    return out;
  }

  // Как foldSearch, но сохраняет регистр латиницы: для точных формул (CO ≠ Co).
  function foldCase(str) {
    var s = String(str == null ? '' : str);
    var out = '';
    for (var i = 0; i < s.length; i++) {
      var ch = s[i];
      out += Object.prototype.hasOwnProperty.call(SYMBOL_FOLD, ch) ? SYMBOL_FOLD[ch] : ch;
    }
    return out;
  }

  function normalizeQuery(raw) {
    return foldSearch(raw).replace(/\s+/g, ' ').trim();
  }

  function normalizeFormula(raw) {
    return foldCase(String(raw == null ? '' : raw).replace(/\s+/g, ''));
  }

  function isFormulaLike(raw) {
    var f = normalizeFormula(raw);
    return f.length >= 2 && f.length <= 40 && /^[A-Za-z][A-Za-z0-9()\[\]+\-·.*]*$/.test(f) && /[A-Za-z]/.test(f);
  }

  // Химические формулы в тексте: максимальные «молекулярные» токены с учётом
  // регистра. Нужны, чтобы Co не находилось внутри Cox, а CO — внутри CH3COOH.
  function chemicalTokens(text) {
    var s = foldCase(String(text == null ? '' : text));
    var out = [];
    var re = /[A-Z][a-z]?\d*(?:[A-Z][a-z]?\d*|\((?:[^()]*)\)\d*|\[(?:[^\[\]]*)\]\d*|[·.*]\d*)*(?![a-z])/g;
    var m;
    while ((m = re.exec(s)) !== null) {
      if (m[0].length >= 2) out.push(m[0]);
      if (!m[0].length) re.lastIndex++;
    }
    return out;
  }

  // Нормализованная строка + карта позиций обратно в исходный текст.
  function normalizeWithMap(str) {
    var s = String(str == null ? '' : str);
    var chars = [];
    var map = [];
    for (var i = 0; i < s.length; i++) {
      var f = foldSearchChar(s[i]);
      if (/\s/.test(f)) {
        if (chars.length && chars[chars.length - 1] !== ' ') {
          chars.push(' ');
          map.push(i);
        }
      } else {
        chars.push(f);
        map.push(i);
      }
    }
    while (chars.length && chars[chars.length - 1] === ' ') { chars.pop(); map.pop(); }
    return { text: chars.join(''), map: map };
  }

  // LaTeX и Markdown → читаемый плоский текст для индекса и сниппетов.
  function mathToPlain(src) {
    var s = String(src == null ? '' : src).replace(/\r/g, '');
    for (var g = 0; g < 4; g++) {
      var prev = s;
      s = s.replace(/\\(?:mathrm|mathbf|mathit|mathsf|mathtt|operatorname|text|textbf|textit|textnormal|ce|underline|overline)\s*\{([^{}]*)\}/g, '$1');
      s = s.replace(/\\(?:left|right|Big|big|Bigg|bigg)\b/g, '');
      if (s === prev) break;
    }
    for (var f = 0; f < 4; f++) {
      var before = s;
      s = s.replace(/\\[dt]?frac\s*\{([^{}]*)\}\s*\{([^{}]*)\}/g, '($1)/($2)');
      if (s === before) break;
    }
    s = s.replace(/\\sqrt\s*\{([^{}]*)\}/g, '√($1)');
    s = s.replace(/\\[,;:! ]/g, ' ');
    s = s.replace(/\\(?:quad|qquad|enspace|thinspace|hspace\*?\{[^{}]*\})/g, ' ');
    s = s.replace(/\\([A-Za-z]+)/g, function (m, name) {
      return Object.prototype.hasOwnProperty.call(LATEX_SYMBOLS, name) ? LATEX_SYMBOLS[name] : ' ';
    });
    s = s.replace(/[_^]\s*\{([^{}]*)\}/g, '$1');
    s = s.replace(/[_^]/g, '');
    s = s.replace(/\$/g, ' ');
    s = s.replace(/\\[()\[\]]/g, ' ');
    s = s.replace(/[{}]/g, ' ');
    s = s.replace(/\\/g, ' ');
    s = s.replace(/\s+/g, ' ');
    return s.trim();
  }

  function plainText(src) {
    var s = mathToPlain(src);
    s = s.replace(/!\[([^\]]*)\]\([^)]*\)/g, '$1 ');
    s = s.replace(/\[([^\]]+)\]\([^)]*\)/g, '$1');
    s = s.replace(/<[^>]*>/g, ' ');
    s = s.replace(/^#{1,6}\s+/gm, '');
    s = s.replace(/^\s*>\s?/gm, '');
    s = s.replace(/^\s*[-*+]\s+/gm, '');
    s = s.replace(/^\s*\d+[.)]\s+/gm, '');
    s = s.replace(/`([^`\n]+?)`/g, '$1');
    s = s.replace(/\*\*([^*]+?)\*\*/g, '$1');
    s = s.replace(/__([^_]+?)__/g, '$1');
    s = s.replace(/^\s*\|?[\s:|-]+\|?\s*$/gm, ' ');
    s = s.replace(/\|/g, ' ');
    s = s.replace(/[ \t]+/g, ' ').replace(/\s*\n+\s*/g, ' ').trim();
    return s;
  }

  function shorten(text, maxLen) {
    var t = String(text == null ? '' : text);
    if (t.length <= maxLen) return t;
    return t.slice(0, maxLen).replace(/\s+\S*$/, '') + '…';
  }

  function findRanges(hay, query, tokens) {
    var ranges = [];
    var q = query || '';
    if (q) {
      var at = 0;
      while ((at = hay.indexOf(q, at)) !== -1) {
        ranges.push({ start: at, end: at + q.length });
        at += Math.max(1, q.length);
      }
    }
    if (!ranges.length && tokens && tokens.length > 1) {
      for (var ti = 0; ti < tokens.length; ti++) {
        var tok = tokens[ti];
        if (!tok) continue;
        var pos = 0;
        while ((pos = hay.indexOf(tok, pos)) !== -1) {
          ranges.push({ start: pos, end: pos + tok.length });
          pos += tok.length;
        }
      }
      ranges.sort(function (a, b) { return a.start - b.start || b.end - a.end; });
      var merged = [];
      for (var i = 0; i < ranges.length; i++) {
        var r = ranges[i];
        var last = merged[merged.length - 1];
        if (last && r.start <= last.end) last.end = Math.max(last.end, r.end);
        else merged.push({ start: r.start, end: r.end });
      }
      ranges = merged;
    }
    return ranges;
  }

  function highlightHtml(text, query) {
    var t = String(text == null ? '' : text);
    var q = normalizeQuery(query);
    if (q.length < 2 || !t) return escapeHtml(t);
    var tokens = q.split(' ').filter(Boolean);
    var nm = normalizeWithMap(t);
    var ranges = findRanges(nm.text, q, tokens);
    if (!ranges.length) return escapeHtml(t);
    var html = '';
    var last = 0;
    for (var i = 0; i < ranges.length; i++) {
      var s = nm.map[ranges[i].start];
      var e = nm.map[ranges[i].end - 1] + 1;
      if (s < last) continue;
      html += escapeHtml(t.slice(last, s)) + '<mark class="gs-hit">' + escapeHtml(t.slice(s, e)) + '</mark>';
      last = e;
    }
    html += escapeHtml(t.slice(last));
    return html;
  }

  function highlightSnippet(text, query, maxLen) {
    var t = String(text == null ? '' : text);
    var limit = maxLen || 190;
    var q = normalizeQuery(query);
    if (q.length < 2 || !t) return escapeHtml(shorten(t, limit));
    var tokens = q.split(' ').filter(Boolean);
    var nm = normalizeWithMap(t);
    var ranges = findRanges(nm.text, q, tokens);
    if (!ranges.length) return escapeHtml(shorten(t, limit));
    var first = ranges[0];
    var winStart = Math.max(0, first.start - 58);
    var winEnd = Math.min(nm.text.length, winStart + limit);
    if (winEnd - first.end < 50) winEnd = Math.min(nm.text.length, first.end + 50);
    if (winEnd - winStart < limit) winStart = Math.max(0, winEnd - limit);
    var origStart = nm.map[winStart];
    var origEnd = nm.map[Math.max(winStart, winEnd - 1)] + 1;
    var html = winStart > 0 ? '…' : '';
    var last = origStart;
    for (var i = 0; i < ranges.length; i++) {
      var ms = nm.map[ranges[i].start];
      var me = nm.map[ranges[i].end - 1] + 1;
      if (me <= origStart) continue;
      if (ms >= origEnd) break;
      var cs = Math.max(ms, origStart);
      var ce = Math.min(me, origEnd);
      if (cs > last) html += escapeHtml(t.slice(last, cs));
      html += '<mark class="gs-hit">' + escapeHtml(t.slice(cs, ce)) + '</mark>';
      last = ce;
    }
    html += escapeHtml(t.slice(last, origEnd));
    if (origEnd < t.length) html += '…';
    return html;
  }

  function slugifyTopic(name) {
    var map = {
      'а': 'a', 'б': 'b', 'в': 'v', 'г': 'g', 'д': 'd', 'е': 'e', 'ё': 'e', 'ж': 'zh', 'з': 'z',
      'и': 'i', 'й': 'y', 'к': 'k', 'л': 'l', 'м': 'm', 'н': 'n', 'о': 'o', 'п': 'p', 'р': 'r',
      'с': 's', 'т': 't', 'у': 'u', 'ф': 'f', 'х': 'h', 'ц': 'ts', 'ч': 'ch', 'ш': 'sh',
      'щ': 'sch', 'ъ': '', 'ы': 'y', 'ь': '', 'э': 'e', 'ю': 'yu', 'я': 'ya'
    };
    var s = String(name || '').toLowerCase();
    var out = '';
    for (var i = 0; i < s.length; i++) {
      var ch = s[i];
      out += Object.prototype.hasOwnProperty.call(map, ch) ? map[ch] : (/[a-z0-9]/.test(ch) ? ch : '-');
    }
    return out.replace(/-+/g, '-').replace(/^-|-$/g, '') || 'topic';
  }

  function speciesText(sp) {
    var coef = Number(sp && sp.coef) || 1;
    var q = Number(sp && sp.charge) || 0;
    var charge = q ? (Math.abs(q) === 1 ? '' : Math.abs(q)) + (q > 0 ? '+' : '-') : '';
    return (coef !== 1 ? coef : '') + String(sp && sp.formula != null ? sp.formula : '') + charge;
  }

  function reactionEquationText(r) {
    var left = (Array.isArray(r && r.reactants) ? r.reactants : []).map(speciesText).join(' + ');
    var right = (Array.isArray(r && r.products) ? r.products : []).map(speciesText).join(' + ');
    return left + (r && r.reversible ? ' ⇌ ' : ' → ') + right;
  }

  function buildSiteIndex(data) {
    var d = data || {};
    var records = [];

    (Array.isArray(d.formulas) ? d.formulas : []).forEach(function (f) {
      if (!f) return;
      var title = plainText(f.name || f.id || '');
      var aliases = (Array.isArray(f.aliases) ? f.aliases : []).filter(Boolean).join(' · ');
      var symbols = (Array.isArray(f.symbols) ? f.symbols : []).filter(Boolean).join(' · ');
      var body = [
        'Запись: ' + String(f.plain || ''),
        aliases ? 'Синонимы: ' + aliases : '',
        plainText(f.purpose || ''),
        plainText(symbols),
        plainText(f.conditions || '')
      ].filter(Boolean).join(' · ');
      records.push({
        type: 'formula', subtype: 'formula', id: String(f.id || ''), topic: String(f.topic || ''),
        title: title || String(f.id || ''), snippetText: body,
        keywords: [String(f.plain || ''), aliases].filter(Boolean).join(' · '),
        formulaHay: [String(f.name || ''), String(f.plain || ''), aliases].join(' · '),
        href: '#reference?section=formulas&item=' + encodeURIComponent(String(f.id || ''))
      });
    });

    (Array.isArray(d.compounds) ? d.compounds : []).forEach(function (c) {
      if (!c) return;
      var syn = (Array.isArray(c.synonyms) ? c.synonyms : []).filter(Boolean).join(' · ');
      var body = [
        'Химическая формула: ' + String(c.formula || ''),
        syn ? 'Синонимы: ' + syn : '',
        plainText(c.note || c.description || '')
      ].filter(Boolean).join(' · ');
      records.push({
        type: 'formula', subtype: 'compound', id: String(c.id || ''), topic: String(c.topic || ''),
        title: plainText(c.name || c.formula || c.id || ''), snippetText: body,
        keywords: [String(c.formula || ''), syn].filter(Boolean).join(' · '),
        formula: String(c.formula || ''),
        formulaHay: [String(c.formula || ''), syn].filter(Boolean).join(' · '),
        href: '#reference?section=formulas&item=' + encodeURIComponent(String(c.id || ''))
      });
    });

    (Array.isArray(d.reactions) ? d.reactions : []).forEach(function (r) {
      if (!r) return;
      var eq = reactionEquationText(r);
      var speciesList = [];
      (Array.isArray(r.reactants) ? r.reactants : []).concat(Array.isArray(r.products) ? r.products : []).forEach(function (sp) {
        if (sp && sp.formula) speciesList.push(String(sp.formula));
      });
      var body = [
        'Уравнение: ' + eq,
        r.type ? 'Тип: ' + plainText(r.type) : '',
        r.conditions ? 'Условия: ' + plainText(r.conditions) : '',
        r.note ? 'Примечание: ' + plainText(r.note) : ''
      ].filter(Boolean).join(' · ');
      records.push({
        type: 'reaction', id: String(r.id || ''), topic: String(r.topic || ''),
        title: plainText(r.title || r.id || ''), snippetText: body,
        keywords: [eq, speciesList.join(' '), r.reversible ? 'обратимая' : 'необратимая'].filter(Boolean).join(' · '),
        formulaHay: eq + ' ' + speciesList.join(' '),
        href: '#reference?section=reactions&item=' + encodeURIComponent(String(r.id || ''))
      });
    });

    (Array.isArray(d.terms) ? d.terms : []).forEach(function (t) {
      if (!t) return;
      var syn = (Array.isArray(t.synonyms) ? t.synonyms : []).filter(Boolean).join(' · ');
      var body = [
        syn ? 'Синонимы: ' + syn : '',
        'Определение: ' + plainText(t.definition || '')
      ].filter(Boolean).join(' · ');
      records.push({
        type: 'term', id: String(t.id || ''), topic: String(t.topic || ''),
        title: plainText(t.term || t.id || ''), snippetText: body,
        keywords: syn, formulaHay: '',
        href: '#reference?section=terms&item=' + encodeURIComponent(String(t.id || ''))
      });
    });

    (Array.isArray(d.cheatsheets) ? d.cheatsheets : []).forEach(function (s) {
      if (!s) return;
      var defs = (Array.isArray(s.keyDefinitions) ? s.keyDefinitions : []).map(function (x) {
        return plainText((x && x.term ? x.term + ' — ' : '') + (x && x.definition ? x.definition : ''));
      }).filter(Boolean).join(' · ');
      var pitfalls = (Array.isArray(s.pitfalls) ? s.pitfalls : []).map(plainText).filter(Boolean).join(' · ');
      var self = s.selfCheck || {};
      var body = [
        plainText(s.mainIdea || ''), defs, pitfalls,
        plainText([self.question || '', self.answer || ''].join(' '))
      ].filter(Boolean).join(' · ');
      records.push({
        type: 'cheatsheet', id: String(s.id || ''), topic: String(s.topic || ''),
        title: plainText(s.title || s.topic || s.id || ''), snippetText: body,
        keywords: String(s.topic || ''), formulaHay: '',
        href: '#reference?section=cheatsheets&item=' + encodeURIComponent(String(s.id || ''))
      });
    });

    (Array.isArray(d.summaries) ? d.summaries : []).forEach(function (s) {
      if (!s) return;
      var formulas = (Array.isArray(s.key_formulas) ? s.key_formulas : []).map(function (f) {
        return plainText([f && f.formula ? f.formula : '', f && f.meaning ? f.meaning : ''].join(' '));
      }).filter(Boolean).join(' · ');
      var mistakes = (Array.isArray(s.common_mistakes) ? s.common_mistakes : []).map(plainText).filter(Boolean).join(' · ');
      var body = [
        plainText(s.overview || ''),
        'Простыми словами: ' + plainText(s.simple_explanation || ''),
        formulas ? 'Формулы: ' + formulas : '',
        mistakes ? 'Типичные ошибки: ' + mistakes : ''
      ].filter(Boolean).join(' · ');
      var topic = String(s.topic || '');
      records.push({
        type: 'summary', id: 'sum-' + slugifyTopic(topic), topic: topic,
        title: plainText(topic), snippetText: body,
        keywords: topic, formulaHay: '',
        href: '#summaries?topic=' + encodeURIComponent(topic)
      });
    });

    (Array.isArray(d.cards) ? d.cards : []).forEach(function (t) {
      if (!t) return;
      var traps = (Array.isArray(t.lecturer_traps) ? t.lecturer_traps : []).map(plainText).filter(Boolean).join(' · ');
      var body = [
        plainText(t.short_answer || ''),
        plainText(t.simple_explanation || ''),
        plainText(t.clean_notes || ''),
        t.fixed_typos ? 'Исправления: ' + plainText(t.fixed_typos) : '',
        traps,
        plainText(t.text || '')
      ].filter(Boolean).join(' · ');
      records.push({
        type: 'card', id: String(t.file || ''), topic: String(t.topic || ''),
        title: plainText(t.title || t.file || ''), snippetText: body,
        keywords: [String(t.topic || ''), String(t.file || '')].join(' · '),
        formulaHay: '',
        href: '#cards?card=' + encodeURIComponent(String(t.file || '')) + '&reveal=1'
      });
    });

    return buildIndex(records);
  }

  function buildIndex(rawRecords) {
    var records = (Array.isArray(rawRecords) ? rawRecords : []).map(function (r, i) {
      var rec = {};
      for (var k in r) if (Object.prototype.hasOwnProperty.call(r, k)) rec[k] = r[k];
      var title = String(rec.title || '');
      var snippet = String(rec.snippetText || '');
      var keywords = String(rec.keywords || '');
      var bodyAll = snippet + (keywords ? ' · ' + keywords : '');
      rec.title = title;
      rec.snippetText = snippet;
      rec.keywords = keywords;
      rec.order = typeof rec.order === 'number' ? rec.order : i;
      rec.titleNorm = normalizeQuery(title);
      rec.bodyNorm = normalizeQuery(bodyAll);
      rec.keywordsNorm = normalizeQuery(keywords);
      rec.caseHay = foldCase(title + ' ' + bodyAll).replace(/\s+/g, ' ');
      rec.titleCase = foldCase(title);
      rec.formulaCompact = rec.type === 'formula' ? foldCase(rec.formulaHay || (title + ' ' + keywords)).replace(/\s+/g, '') : '';
      rec.formulaValue = rec.formula ? foldCase(rec.formula).replace(/\s+/g, '') : '';
      rec.chemTokens = chemicalTokens(title + ' ' + bodyAll);
      rec.titleTokens = chemicalTokens(title);
      return rec;
    });
    return { records: records };
  }

  function recordFoldMatch(rec, q, tokens) {
    var tn = rec.titleNorm, bn = rec.bodyNorm, kn = rec.keywordsNorm;
    if (tn.indexOf(q) !== -1 || bn.indexOf(q) !== -1 || (kn && kn.indexOf(q) !== -1)) return true;
    if (tokens.length > 1) {
      for (var i = 0; i < tokens.length; i++) {
        var tok = tokens[i];
        if (tn.indexOf(tok) === -1 && bn.indexOf(tok) === -1 && !(kn && kn.indexOf(tok) !== -1)) return false;
      }
      return true;
    }
    return false;
  }

  function foldScore(rec, q, tokens) {
    var score = 0;
    var tn = rec.titleNorm, bn = rec.bodyNorm, kn = rec.keywordsNorm;
    if (tn === q) score += 140;
    else if (tn.indexOf(q) === 0) score += 85;
    else if (tn.indexOf(q) !== -1) score += 60;
    if (kn) {
      if (kn === q) score += 100;
      else if (kn.indexOf(q) !== -1) score += 35;
    }
    if (tn.indexOf(q) !== -1 || bn.indexOf(q) !== -1) score += bn.indexOf(q) === 0 ? 25 : 16;
    else if (tokens.length > 1) score += 7;
    if (tokens.indexOf(q) !== -1) score += 20;
    if (tokens.length > 1) {
      var allTitle = true;
      for (var i = 0; i < tokens.length; i++) if (tn.indexOf(tokens[i]) === -1) { allTitle = false; break; }
      if (allTitle) score += 12;
    }
    return score;
  }

  function search(index, rawQuery) {
    var raw = String(rawQuery == null ? '' : rawQuery);
    var q = normalizeQuery(raw);
    var emptyResult = {
      query: raw, norm: q, tokens: [], tooShort: q.length < 2, total: 0, mode: '',
      groups: [], flat: []
    };
    if (!index || !Array.isArray(index.records) || q.length < 2) return emptyResult;
    var tokens = q.split(' ').filter(Boolean);
    var formulaQuery = isFormulaLike(raw) ? normalizeFormula(raw) : '';
    var matched = [];
    var exactMode = false;

    if (formulaQuery) {
      var lowerFormula = normalizeQuery(formulaQuery);
      for (var i = 0; i < index.records.length; i++) {
        var rec = index.records[i];
        if (!rec.chemTokens || rec.chemTokens.indexOf(formulaQuery) === -1) continue;
        var sc = 20 + foldScore(rec, lowerFormula, [lowerFormula]);
        if (rec.type === 'formula') {
          if (rec.formulaValue === formulaQuery) sc += 250;
          else sc += 70;
        }
        if (rec.titleTokens && rec.titleTokens.indexOf(formulaQuery) !== -1) sc += 60;
        matched.push({ rec: rec, score: sc });
      }
      if (matched.length) exactMode = true;
    }

    if (!exactMode) {
      matched = [];
      for (var j = 0; j < index.records.length; j++) {
        var r2 = index.records[j];
        if (!recordFoldMatch(r2, q, tokens)) continue;
        matched.push({ rec: r2, score: foldScore(r2, q, tokens) });
      }
    }

    matched.sort(function (a, b) { return b.score - a.score || a.rec.order - b.rec.order; });

    var flat = [];
    var groups = [];
    TYPE_GROUPS.forEach(function (g) {
      var items = [];
      for (var k = 0; k < matched.length; k++) {
        if (matched[k].rec.type !== g.type) continue;
        var rec = matched[k].rec;
        items.push({
          type: rec.type,
          subtype: rec.subtype || '',
          typeLabel: g.label,
          id: rec.id,
          topic: rec.topic,
          title: rec.title,
          titleHtml: highlightHtml(rec.title, raw),
          snippetHtml: highlightSnippet(rec.snippetText, raw, 190),
          href: rec.href,
          score: matched[k].score
        });
      }
      if (!items.length) return;
      for (var n = 0; n < items.length; n++) {
        items[n].index = flat.length;
        flat.push(items[n]);
      }
      groups.push({ type: g.type, label: g.label, items: items });
    });

    return {
      query: raw, norm: q, tokens: tokens, tooShort: false,
      total: matched.length, mode: exactMode ? 'exact' : 'fold',
      groups: groups, flat: flat
    };
  }

  return {
    TYPE_GROUPS: TYPE_GROUPS,
    foldSearch: foldSearch,
    foldCase: foldCase,
    normalizeQuery: normalizeQuery,
    normalizeFormula: normalizeFormula,
    isFormulaLike: isFormulaLike,
    normalizeWithMap: normalizeWithMap,
    plainText: plainText,
    mathToPlain: mathToPlain,
    buildIndex: buildIndex,
    buildSiteIndex: buildSiteIndex,
    search: search,
    highlightHtml: highlightHtml,
    highlightSnippet: highlightSnippet,
    chemicalTokens: chemicalTokens,
    reactionEquationText: reactionEquationText,
    slugifyTopic: slugifyTopic,
    escapeHtml: escapeHtml
  };
});
