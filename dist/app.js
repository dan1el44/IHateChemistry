/* IHateChemistry — автономный тренажёр по общей химии */
(() => {
  'use strict';

  // ======================================================================
  // 1. Данные
  // ======================================================================

  const TICKETS = Array.isArray(window.TICKETS_DATA) ? window.TICKETS_DATA : [];
  const PACK = window.STUDY_PACK && typeof window.STUDY_PACK === 'object' ? window.STUDY_PACK : {};
  const SUMMARIES = Array.isArray(PACK.topic_summaries) ? PACK.topic_summaries : [];
  const QUIZZES = Array.isArray(PACK.quizzes) ? PACK.quizzes : [];
  const RAW_DRILLS = PACK.drills && typeof PACK.drills === 'object' ? PACK.drills : {};
  const DRILL_SPOT = Array.isArray(RAW_DRILLS.spot_the_error) ? RAW_DRILLS.spot_the_error : [];
  const DRILL_BLITZ = Array.isArray(RAW_DRILLS.lecturer_blitz) ? RAW_DRILLS.lecturer_blitz : [];
  const DRILL_MATCH = Array.isArray(RAW_DRILLS.formula_match) ? RAW_DRILLS.formula_match : [];
  const CHEAT_SHEETS = Array.isArray(window.CHEAT_SHEETS) ? window.CHEAT_SHEETS : [];
  const FORMULAS = Array.isArray(window.CHEM_FORMULAS) ? window.CHEM_FORMULAS : [];
  const COMPOUNDS = Array.isArray(window.CHEM_COMPOUNDS) ? window.CHEM_COMPOUNDS : [];
  const REACTIONS = Array.isArray(window.CHEM_REACTIONS) ? window.CHEM_REACTIONS : [];
  const TERMS = Array.isArray(window.CHEM_TERMS) ? window.CHEM_TERMS : [];
  const FORMULA_BY_ID = new Map(FORMULAS.map(f => [String(f.id), f]));
  const COMPOUND_BY_ID = new Map(COMPOUNDS.map(c => [String(c.id), c]));
  const REACTION_BY_ID = new Map(REACTIONS.map(r => [String(r.id), r]));
  const TERM_BY_ID = new Map(TERMS.map(t => [String(t.id), t]));
  const CHEAT_BY_ID = new Map(CHEAT_SHEETS.map(c => [String(c.id), c]));
  const SEARCH = window.CHEM_SEARCH && typeof window.CHEM_SEARCH === 'object' ? window.CHEM_SEARCH : null;

  // Банк расчётных задач (dist/calc_tasks.js). Без него остальные вкладки работают как раньше.
  const CALC = window.CALC_TASKS && typeof window.CALC_TASKS === 'object' ? window.CALC_TASKS : null;
  const CALC_TOPICS = CALC && Array.isArray(CALC.topics) ? CALC.topics : [];
  const CALC_LEVELS = CALC && Array.isArray(CALC.levels) ? CALC.levels : [];
  const CALC_TOPIC_BY_ID = new Map(CALC_TOPICS.map(t => [String(t.id), t]));
  const CALC_LEVEL_BY_ID = new Map(CALC_LEVELS.map(l => [String(l.id), l]));
  const CALC_TEMPLATE_COUNT = CALC_TOPICS.reduce((n, t) => n + (Array.isArray(t.templates) ? t.templates.length : 0), 0);

  const TOPIC_META = {
    'Коллоидная химия': { short: 'Коллоидная химия', abbr: 'КХ' },
    'Химия твёрдого тела': { short: 'Химия твёрдого тела', abbr: 'ТТ' },
    'Стехиометрия': { short: 'Стехиометрия', abbr: 'СХ' },
    'Химическая термодинамика': { short: 'Термодинамика', abbr: 'ТД' },
    'Строение вещества и химическая связь': { short: 'Строение вещества', abbr: 'СВ' },
    'Химическое равновесие': { short: 'Равновесие', abbr: 'ХР' },
    'Фазовые равновесия и диаграммы состояния': { short: 'Фазовые равновесия', abbr: 'ФР' },
    'Химическая кинетика': { short: 'Кинетика', abbr: 'КН' },
    'Растворы': { short: 'Растворы', abbr: 'РС' },
    'Электрохимия': { short: 'Электрохимия', abbr: 'ЭХ' },
  };
  const FALLBACK_META = { short: 'Раздел', abbr: 'ХХ' };

  // Полные видеолекции МГУ (открытый лекторий teach-in.ru) по темам конспектов.
  const TOPIC_VIDEOS = {
    'Строение вещества и химическая связь': [
      { title: 'Электронное строение атома. Периодический закон', meta: 'Лекция 8 · 1:25:18 · Неорганическая химия. Часть 1', url: 'https://teach-in.ru/lecture/09-23-Gudilin' },
      { title: 'Химическая связь. Часть 1', meta: 'Лекция 9 · 1:29:25 · Неорганическая химия. Часть 1', url: 'https://teach-in.ru/lecture/09-27-Gudilin' },
      { title: 'Химическая связь. Часть 2', meta: 'Лекция 10 · 1:04:22 · Неорганическая химия. Часть 1', url: 'https://teach-in.ru/lecture/10-04-Gudilin' },
    ],
    'Стехиометрия': [
      { title: 'Основные понятия химии', meta: 'Лекция 1 · 1:15:28 · Общая химия', url: 'https://teach-in.ru/lecture/02-07-Eremin' },
    ],
    'Растворы': [
      { title: 'Растворы. Часть 1', meta: 'Лекция 5 · 1:23:49 · Неорганическая химия. Часть 1', url: 'https://teach-in.ru/lecture/09-13-Gudilin' },
      { title: 'Растворы. Часть 2. Кинетика', meta: 'Лекция 6 · 1:24:37 · Неорганическая химия. Часть 1', url: 'https://teach-in.ru/lecture/09-16-Gudilin' },
      { title: 'Растворы. Закон Генри и закон Рауля', meta: 'Лекция 13 · 1:23:06 · Физическая химия', url: 'https://teach-in.ru/lecture/2024-10-10-Borshevskiy' },
    ],
    'Химическая термодинамика': [
      { title: 'Энергетика химических превращений. Первый закон термодинамики', meta: 'Лекция 1 · 1:20:14 · Неорганическая химия. Часть 1', url: 'https://teach-in.ru/lecture/2021-06-29-Gudilin-1' },
      { title: 'Второй закон термодинамики', meta: 'Лекция 2 · 1:26:33 · Неорганическая химия. Часть 1', url: 'https://teach-in.ru/lecture/09-02-Gudilin' },
      { title: 'Термохимия', meta: 'Лекция 5 · 1:29:12 · Физическая химия', url: 'https://teach-in.ru/lecture/2024-09-12-Borshevskiy' },
    ],
    'Химическое равновесие': [
      { title: 'Химическое равновесие', meta: 'Лекция 3 · 1:26:18 · Неорганическая химия. Часть 1', url: 'https://teach-in.ru/lecture/09-06-Gudilin' },
      { title: 'Химические реакции. Химическая переменная. Константа равновесия. Закон действующих масс', meta: 'Лекция 17 · 1:26:08 · Физическая химия', url: 'https://teach-in.ru/lecture/2024-10-24-Borshevskiy' },
      { title: 'Химические реакции. Изотерма химической реакции. Электрохимия. Растворы электролитов', meta: 'Лекция 18 · 1:18:15 · Физическая химия', url: 'https://teach-in.ru/lecture/2024-10-30-Borshevskiy' },
    ],
    'Фазовые равновесия и диаграммы состояния': [
      { title: 'Фазовые равновесия, диаграммы', meta: 'Лекция 4 · 1:32:09 · Неорганическая химия. Часть 1', url: 'https://teach-in.ru/lecture/09-09-Gudilin' },
      { title: 'Фазовые диаграммы. Фазовые переходы второго рода', meta: 'Лекция 11 · 1:21:26 · Физическая химия', url: 'https://teach-in.ru/lecture/2024-10-03-Borshevskiy' },
      { title: 'Фазовое равновесие в двухкомпонентных системах', meta: 'Лекция 16 · 1:16:46 · Физическая химия', url: 'https://teach-in.ru/lecture/2024-10-23-Borshevskiy' },
    ],
    'Химическая кинетика': [
      { title: 'Скорость химической реакции. Формальная кинетика', meta: 'Лекция 1 · 1:19:33 · Физическая химия. Часть 2', url: 'https://teach-in.ru/lecture/02-07-Korobov' },
      { title: 'Кинетика необратимой реакции нулевого порядка и порядка n. Кинетика реакций второго порядка. Автокатализ', meta: 'Лекция 2 · 1:16:44 · Физическая химия. Часть 2', url: 'https://teach-in.ru/lecture/02-11-Korobov' },
      { title: 'Зависимость константы скорости от температуры. Уравнение Аррениуса. Теория активных столкновений', meta: 'Лекция 9 · 1:27:20 · Физическая химия. Часть 2', url: 'https://teach-in.ru/lecture/03-15-Korobov' },
    ],
    'Электрохимия': [
      { title: 'Электрохимия. Электрохимические реакции', meta: 'Лекция 21 · 1:27:46 · Физическая химия', url: 'https://teach-in.ru/lecture/2024-11-07-Borshevskiy' },
      { title: 'Химические реакции. Изотерма химической реакции. Электрохимия. Растворы электролитов', meta: 'Лекция 18 · 1:18:15 · Физическая химия', url: 'https://teach-in.ru/lecture/2024-10-30-Borshevskiy' },
      { title: 'Окислительно-восстановительные процессы', meta: 'Лекция 5 · 42:51 · Общая и неорганическая химия. Лекции', url: 'https://teach-in.ru/lecture/2021-09-29-Rumyantseva' },
    ],
    'Химия твёрдого тела': [
      { title: 'Кристаллическое и электронное строение твердых тел', meta: 'Лекция 11 · 1:11:56 · Неорганическая химия. Часть 1', url: 'https://teach-in.ru/lecture/10-07-Gudilin' },
      { title: 'Введение в химию твердого тела', meta: 'Лекция 21 · 1:16:45 · Неорганическая химия. Часть 2', url: 'https://teach-in.ru/lecture/05-15-Shevelkov-Gudilin' },
    ],
    'Коллоидная химия': [
      { title: 'Коллоидная химия как наука. Предмет изучения', meta: 'Лекция 1 · 1:27:20 · Коллоидная химия', url: 'https://teach-in.ru/lecture/2019-02-09-Matveenko-1' },
      { title: 'Поверхностное натяжение', meta: 'Лекция 2 · 1:29:49 · Коллоидная химия', url: 'https://teach-in.ru/lecture/2019-02-09-Matveenko-2' },
      { title: 'Термодинамика поверхностных явлений', meta: 'Лекция 4 · 1:26:29 · Коллоидная химия', url: 'https://teach-in.ru/lecture/2019-02-12-Matveenko' },
      { title: 'Поверхностно-активные вещества', meta: 'Лекция 5 · 1:16:49 · Коллоидная химия', url: 'https://teach-in.ru/lecture/2019-02-26-Matveenko' },
    ],
  };

  const topicMap = new Map();
  const topicOrder = [];
  function ensureTopic(name) {
    if (!topicMap.has(name)) {
      const meta = Object.assign({ short: name, abbr: FALLBACK_META.abbr }, TOPIC_META[name] || {});
      const t = { name, short: meta.short, abbr: meta.abbr, summary: null, cards: [], questions: [] };
      topicMap.set(name, t);
      topicOrder.push(t);
    }
    return topicMap.get(name);
  }
  SUMMARIES.forEach(s => { if (s && s.topic) ensureTopic(s.topic).summary = s; });
  TICKETS.forEach(t => { if (t && t.topic) ensureTopic(t.topic).cards.push(t); });
  QUIZZES.forEach(q => { if (q && q.topic) ensureTopic(q.topic).questions.push(q); });
  const TOPICS = topicOrder;
  const TICKET_BY_FILE = new Map();
  const TICKET_INDEX = new Map();
  TICKETS.forEach((t, i) => { TICKET_BY_FILE.set(t.file, t); TICKET_INDEX.set(t.file, i); });

  // ---- Распределение карточек по билетам и вопросам ----
  // Основная серия скриншотов: photo_1..24 — билеты 6..20 (часть билетов
  // занимает 2–3 скрина), photo_25..100 — вопросы 21..96 (номер = photo − 4).
  // Малая серия 22-03-34: photo_1..6 — билеты 1..5 (билет 1 занимает два скрина).
  const TICKET_SMALL_MAP = [1, 1, 2, 3, 4, 5];
  const TICKET_MAIN_MAP = [6, 7, 8, 8, 9, 10, 10, 11, 12, 12, 12, 13, 14, 14, 15, 15, 16, 16, 17, 19, 19, 20, 20, 20];
  const PHOTO_RE = /^photo_(\d+)_\d{4}-\d{2}-\d{2}_(\d{2})-(\d{2})-(\d{2})\.jpg$/;

  function parseTicketMeta(file) {
    const m = PHOTO_RE.exec(String(file || ''));
    if (!m) return null;
    const num = Number(m[1]);
    const series = m[2] + '-' + m[3] + '-' + m[4];
    let ticket;
    let order;
    if (series === '22-03-34') {
      if (num < 1 || num > TICKET_SMALL_MAP.length) return null;
      ticket = TICKET_SMALL_MAP[num - 1];
      order = num;
    } else if (num >= 1 && num <= TICKET_MAIN_MAP.length) {
      ticket = TICKET_MAIN_MAP[num - 1];
      order = 100 + num;
    } else if (num >= 25 && num <= 100) {
      ticket = num - 4;
      order = 100 + num;
    } else {
      return null;
    }
    const kind = ticket <= 20 ? 'Билет' : 'Вопрос';
    return { ticket, kind, base: kind + ' ' + ticket, order };
  }

  const CARD_INFO = new Map();
  const ticketCards = new Map();
  TICKETS.forEach((t, i) => {
    const info = parseTicketMeta(t.file) || { ticket: 0, kind: 'Карточка', base: 'Карточка', order: 500 + i };
    CARD_INFO.set(t.file, Object.assign(info, { part: 0, parts: 1, label: info.base }));
    if (info.ticket) {
      if (!ticketCards.has(info.ticket)) ticketCards.set(info.ticket, []);
      ticketCards.get(info.ticket).push(t);
    }
  });
  ticketCards.forEach(cards => {
    cards.sort((a, b) => CARD_INFO.get(a.file).order - CARD_INFO.get(b.file).order);
    cards.forEach((t, idx) => {
      const info = CARD_INFO.get(t.file);
      info.part = idx;
      info.parts = cards.length;
      info.label = cards.length > 1 ? info.base + ' · ч. ' + (idx + 1) : info.base;
    });
  });
  const TICKET_GROUPS = Array.from(ticketCards.keys())
    .sort((a, b) => a - b)
    .map(num => {
      const cards = ticketCards.get(num);
      const head = CARD_INFO.get(cards[0].file);
      return { ticket: num, kind: head.kind, base: head.base, topic: cards[0].topic, cards };
    })
    .filter(g => !!g.topic);
  const TOPIC_POS = new Map(TOPICS.map((t, i) => [t.name, i]));

  function cardInfo(t) {
    return (t && CARD_INFO.get(t.file)) || { ticket: 0, kind: 'Карточка', base: 'Карточка', order: 0, part: 0, parts: 1, label: 'Карточка' };
  }

  function topicPos(name) {
    return TOPIC_POS.has(name) ? TOPIC_POS.get(name) : 999;
  }

  function sortCardsByTicket(list) {
    return list.slice().sort((a, b) => {
      const ia = cardInfo(a);
      const ib = cardInfo(b);
      const ta = ia.ticket || 9999;
      const tb = ib.ticket || 9999;
      if (ta !== tb) return ta - tb;
      return ia.order - ib.order;
    });
  }

  const XP = { read: 25, card: 2, quiz: 5, exam: 5, drill: 4 };
  const RANKS = [
    { min: 0, name: 'Недопуск', note: 'Всё только начинается: открой конспект и первую карточку' },
    { min: 80, name: 'Первокурсник', note: 'Первые формулы уже в голове' },
    { min: 220, name: 'Знаток формул', note: 'Квизы даются всё легче' },
    { min: 420, name: 'Допущен к экзамену', note: 'Половина пути позади' },
    { min: 650, name: 'Кандидат на автомат', note: 'Осталось только закрепить' },
    { min: 900, name: 'Готов к экзамену', note: 'Экзамен не страшен' },
  ];
  const READY_WEIGHTS = { read: 35, cards: 30, quiz: 35 };
  const EXAM_MIX_SIZE = 15;
  const DRILL_ROUND_SIZE = 10;
  const MATCH_BATCH_SIZE = 5;

  // ======================================================================
  // 2. Утилиты
  // ======================================================================

  const $ = (sel, root) => (root || document).querySelector(sel);

  function escapeHtml(s) {
    return String(s == null ? '' : s)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function clampInt(v, min, max, dflt) {
    const n = Math.round(Number(v));
    if (!Number.isFinite(n)) return dflt;
    return Math.min(max, Math.max(min, n));
  }

  function shuffle(arr) {
    const a = arr.slice();
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      const tmp = a[i]; a[i] = a[j]; a[j] = tmp;
    }
    return a;
  }

  function sample(arr, k) { return shuffle(arr).slice(0, k); }

  function normText(s) {
    return String(s == null ? '' : s).toLowerCase().replace(/ё/g, 'е').replace(/\s+/g, ' ');
  }

  function pct(n, d) { return d > 0 ? Math.round((n / d) * 100) : 0; }

  const svg = (inner, size) =>
    `<svg viewBox="0 0 24 24" width="${size || 18}" height="${size || 18}" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${inner}</svg>`;

  const ICON = {
    chevLeft: svg('<path d="M14.5 5.5L8 11.5l6.5 6.5"/>'),
    chevRight: svg('<path d="M9.5 5.5L16 11.5l-6.5 6.5"/>'),
    arrowLeft: svg('<path d="M19 12H5M11 6l-6 6 6 6"/>'),
    arrowRight: svg('<path d="M5 12h14M13 6l6 6-6 6"/>'),
    check: svg('<path d="M4.5 12.5l5 5 10-11"/>'),
    x: svg('<path d="M6 6l12 12M18 6L6 18"/>'),
    search: svg('<circle cx="11" cy="11" r="6.5"/><path d="M16 16l4.5 4.5"/>'),
    eye: svg('<path d="M2.5 12S6 5.5 12 5.5 21.5 12 21.5 12 18 18.5 12 18.5 2.5 12 2.5 12z"/><circle cx="12" cy="12" r="2.8"/>'),
    image: svg('<rect x="3" y="4.5" width="18" height="15" rx="2.5"/><circle cx="8.5" cy="9.5" r="1.6"/><path d="M21 15.5l-5-4.5-8.5 8.5"/>'),
    flame: svg('<path d="M12 2.8c.4 3.2 4.8 5.3 4.8 10.3a4.8 4.8 0 0 1-9.6 0c0-1.7.8-3 1.7-4 .2 1.3.9 2.1 1.7 2.5-.5-3 .7-6.2 1.4-8.8z"/>'),
    alert: svg('<path d="M12 3.4L2.8 19.4h18.4z"/><path d="M12 9.6v4.6"/><circle cx="12" cy="16.8" r=".9" fill="currentColor" stroke="none"/>'),
    bolt: svg('<path d="M13 2.8L5.5 13.4h5.2l-1 7.8 7.8-10.8h-5.3z"/>'),
    link: svg('<path d="M10 13.5a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1.4 1.4"/><path d="M14 10.5a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1.4-1.4"/>'),
    book: svg('<path d="M4 5.5A2.5 2.5 0 0 1 6.5 3H20v15.5H6.5A2.5 2.5 0 0 0 4 21z"/><path d="M4 18.5A2.5 2.5 0 0 1 6.5 16H20"/>'),
    cards: svg('<rect x="3" y="6.5" width="14" height="14" rx="2.5"/><path d="M7.5 3.5H19A2.5 2.5 0 0 1 21.5 6v11.5"/>'),
    sparkle: svg('<path d="M12 3l1.9 5.1L19 10l-5.1 1.9L12 17l-1.9-5.1L5 10l5.1-1.9z"/>'),
    thumbUp: svg('<path d="M7 10.5v9H4a1 1 0 0 1-1-1v-7a1 1 0 0 1 1-1h3zM7 10.5l4.3-7a1.7 1.7 0 0 1 2.9 1.7L13 9.5h5.4a2 2 0 0 1 2 2.4l-1.2 5.9a2.4 2.4 0 0 1-2.3 1.9H7"/>'),
    thumbDown: svg('<path d="M17 13.5v-9h3a1 1 0 0 1 1 1v7a1 1 0 0 1-1 1h-3zM17 13.5l-4.3 7a1.7 1.7 0 0 1-2.9-1.7l1.2-5.3H5.6a2 2 0 0 1-2-2.4l1.2-5.9A2.4 2.4 0 0 1 7.1 3.5H17"/>'),
    circleCheck: svg('<circle cx="12" cy="12" r="9"/><path d="M8 12.4l2.7 2.7L16.2 9.4"/>'),
    circleX: svg('<circle cx="12" cy="12" r="9"/><path d="M9 9l6 6M15 9l-6 6"/>'),
    circle: svg('<circle cx="12" cy="12" r="9"/>'),
    clock: svg('<circle cx="12" cy="12" r="9"/><path d="M12 7.5V12l3 2"/>'),
    info: svg('<circle cx="12" cy="12" r="9"/><path d="M12 11v5"/><circle cx="12" cy="8" r=".9" fill="currentColor" stroke="none"/>'),
    copy: svg('<rect x="8.5" y="8.5" width="11" height="11" rx="2.2"/><path d="M15.5 8.5V6.8A2.3 2.3 0 0 0 13.2 4.5H6.8A2.3 2.3 0 0 0 4.5 6.8v6.4a2.3 2.3 0 0 0 2.3 2.3h1.7"/>'),
    upload: svg('<path d="M12 16V4M7.5 8.5L12 4l4.5 4.5M4.5 19.5h15"/>'),
    download: svg('<path d="M12 4v12M7.5 11.5L12 16l4.5-4.5M4.5 19.5h15"/>'),
    refresh: svg('<path d="M20 11.5a8 8 0 1 0-2.3 6.3"/><path d="M20 4.5v6h-6"/>'),
    keep: svg('<path d="M5 4.5h14v16l-7-4.2-7 4.2z"/>'),
    medal: svg('<circle cx="12" cy="9" r="6"/><path d="M8.5 14L7 21l5-2.6L17 21l-1.5-7"/>'),
    list: svg('<path d="M8 6.5h12M8 12h12M8 17.5h12"/><circle cx="4" cy="6.5" r="1" fill="currentColor" stroke="none"/><circle cx="4" cy="12" r="1" fill="currentColor" stroke="none"/><circle cx="4" cy="17.5" r="1" fill="currentColor" stroke="none"/>'),
    target: svg('<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1.3" fill="currentColor" stroke="none"/>'),
    inbox: svg('<path d="M3.5 13.5l2.8-8A2 2 0 0 1 8.2 4h7.6a2 2 0 0 1 1.9 1.5l2.8 8"/><path d="M3.5 13.5V18a2 2 0 0 0 2 2h13a2 2 0 0 0 2-2v-4.5h-5.2a1.5 1.5 0 0 1-1.4 1.5h-3.8a1.5 1.5 0 0 1-1.4-1.5z"/>'),
    play: svg('<circle cx="12" cy="12" r="9"/><path d="M10 8.2l6 3.8-6 3.8z" fill="currentColor" stroke="none"/>'),
    print: svg('<path d="M7 8V4.5h10V8M7 16.5H4.5v-8h15v8H17"/><rect x="7" y="13.5" width="10" height="6"/><path d="M16.5 11.2h.01"/>'),
    calculator: svg('<rect x="5" y="3" width="14" height="18" rx="2.5"/><path d="M8.5 7.5h7M8.5 12h1M12 12h1M15.5 12h.01M8.5 16h1M12 16h1M15.5 16h.01"/>'),
  };

  const SITE_FOOTER_HTML = `<footer class="site-footer">
    <p class="site-footer-note">Если заметили ошибку — напишите мне в тг: <a href="https://t.me/danz658" target="_blank" rel="noopener noreferrer">@danz658</a></p>
    <p class="site-footer-privacy">Прогресс хранится только в этом браузере. Для статистики посещений и действий используется Яндекс Метрика — без формул, ответов, поисковых запросов, кодов прогресса и личных данных. <button type="button" class="link-btn site-footer-more" data-action="open-privacy">Подробнее</button></p>
  </footer>`;

  // ======================================================================
  // 3. Markdown + KaTeX
  // ======================================================================

  const KATEX_OPTS = {
    delimiters: [
      { left: '$$', right: '$$', display: true },
      { left: '\\[', right: '\\]', display: true },
      { left: '$', right: '$', display: false },
      { left: '\\(', right: '\\)', display: false },
    ],
    throwOnError: false,
    strict: 'ignore',
    ignoredTags: ['script', 'noscript', 'style', 'textarea', 'pre', 'code', 'option', 'select'],
  };

  let mathRetries = 0;
  let mathRetryTimer = null;

  function renderMath(el) {
    if (!el) return;
    if (typeof window.renderMathInElement === 'function') {
      try {
        window.renderMathInElement(el, KATEX_OPTS);
      } catch (err) {
        if (window.console && console.warn) console.warn('KaTeX render error:', err);
      }
      return;
    }
    scheduleMathRetry();
  }

  function scheduleMathRetry() {
    if (mathRetryTimer || mathRetries >= 15) return;
    mathRetries++;
    mathRetryTimer = setTimeout(() => {
      mathRetryTimer = null;
      if (typeof window.renderMathInElement === 'function') {
        renderMath($('#app'));
        renderMath($('#modalRoot'));
      } else {
        scheduleMathRetry();
      }
    }, 450);
  }

  function mathRegex() {
    return /\$\$[\s\S]*?\$\$|\\\[[\s\S]*?\\\]|\\\([\s\S]*?\\\)|\$(?:\\.|[^$\\\n])+?\$/g;
  }

  function inlineNoMath(s) {
    let h = escapeHtml(s);
    h = h.replace(/\*\*([^*\n]+?)\*\*/g, '<strong>$1</strong>');
    h = h.replace(/`([^`\n]+?)`/g, '<code>$1</code>');
    return h;
  }

  function inlineMd(text) {
    if (text == null) return '';
    const s = String(text);
    const re = mathRegex();
    let out = '';
    let last = 0;
    let m;
    while ((m = re.exec(s)) !== null) {
      out += inlineNoMath(s.slice(last, m.index));
      out += escapeHtml(m[0]);
      last = m.index + m[0].length;
    }
    out += inlineNoMath(s.slice(last));
    return out;
  }

  function collectMathFrom(lines, k) {
    const first = String(lines[k]).trim();
    if (!first.startsWith('$$')) return null;
    let text = first;
    let j = k;
    while (text.indexOf('$$', 2) === -1 && j + 1 < lines.length) {
      j++;
      text += '\n' + String(lines[j]).trim();
    }
    return { text, next: j + 1 };
  }

  function splitTableRow(line) {
    let s = line.trim();
    if (s.startsWith('|')) s = s.slice(1);
    if (s.endsWith('|')) s = s.slice(0, -1);
    return s.split('|').map(c => c.trim());
  }

  const LIST_ITEM_RE = /^(\s*)([-*]|\d+[.)])\s+(.*)$/;
  const TABLE_SEP_RE = /^\s*\|?\s*:?-{2,}:?\s*(\|\s*:?-{2,}:?\s*)*\|?\s*$/;

  function renderListChunk(chunk) {
    let html = '';
    const stack = [];
    let k = 0;
    while (k < chunk.length) {
      const raw = chunk[k];
      const trimmed = raw.trim();
      const m = LIST_ITEM_RE.exec(raw);
      if (m) {
        const indent = m[1].replace(/\t/g, '  ').length;
        const tag = /\d/.test(m[2]) ? 'ol' : 'ul';
        while (stack.length && stack[stack.length - 1].indent > indent) {
          const top = stack.pop();
          html += `</li></${top.tag}>`;
        }
        if (!stack.length) {
          html += `<${tag}>`;
          stack.push({ indent, tag });
          html += '<li>' + inlineMd(m[3]);
        } else if (stack[stack.length - 1].indent < indent) {
          html += `<${tag}>`;
          stack.push({ indent, tag });
          html += '<li>' + inlineMd(m[3]);
        } else if (stack[stack.length - 1].tag !== tag) {
          const top = stack.pop();
          html += `</li></${top.tag}><${tag}>`;
          stack.push({ indent, tag });
          html += '<li>' + inlineMd(m[3]);
        } else {
          html += '</li><li>' + inlineMd(m[3]);
        }
        k++;
        continue;
      }
      const mathRes = collectMathFrom(chunk, k);
      if (mathRes) {
        html += '<div class="math-block">' + inlineMd(mathRes.text) + '</div>';
        k = mathRes.next;
        continue;
      }
      if (trimmed) html += '<br>' + inlineMd(trimmed);
      k++;
    }
    while (stack.length) {
      const top = stack.pop();
      html += `</li></${top.tag}>`;
    }
    return html;
  }

  function mdToHtml(src, headings) {
    if (src == null || src === '') return '';
    const lines = String(src).replace(/\r\n?/g, '\n').split('\n');
    const n = lines.length;
    const out = [];
    let para = [];
    let i = 0;

    const flushPara = () => {
      if (!para.length) return;
      const text = para.join('\n').trim();
      para = [];
      if (!text) return;
      if (!text.includes('\n') && /^\[[^\]]+\]$/.test(text)) {
        out.push('<p class="figure-note">' + inlineMd(text) + '</p>');
      } else {
        out.push('<p>' + text.split('\n').map(l => inlineMd(l.trim())).join('<br>') + '</p>');
      }
    };

    while (i < n) {
      const raw = lines[i];
      const line = raw.trim();

      if (!line) { flushPara(); i++; continue; }

      const hm = /^(#{1,6})\s+(.+)$/.exec(line);
      if (hm) {
        flushPara();
        const lvl = Math.min(6, Math.max(2, hm[1].length + 1));
        if (Array.isArray(headings) && (lvl === 3 || lvl === 4)) {
          const hid = 'sum-h-' + (headings.length + 1);
          const hHtml = inlineMd(hm[2]);
          headings.push({ id: hid, level: lvl, html: hHtml });
          out.push(`<h${lvl} id="${hid}" class="sum-anchor">${hHtml}</h${lvl}>`);
        } else {
          out.push(`<h${lvl}>${inlineMd(hm[2])}</h${lvl}>`);
        }
        i++;
        continue;
      }

      if (line.startsWith('|') && i + 1 < n && TABLE_SEP_RE.test(lines[i + 1]) && lines[i + 1].includes('-')) {
        flushPara();
        const head = splitTableRow(lines[i]);
        i += 2;
        const rows = [];
        while (i < n && lines[i].trim().startsWith('|')) {
          if (!TABLE_SEP_RE.test(lines[i])) rows.push(splitTableRow(lines[i]));
          i++;
        }
        let t = '<div class="table-wrap"><table><thead><tr>' + head.map(c => '<th>' + inlineMd(c) + '</th>').join('') + '</tr></thead><tbody>';
        for (const row of rows) t += '<tr>' + row.map(c => '<td>' + inlineMd(c) + '</td>').join('') + '</tr>';
        t += '</tbody></table></div>';
        out.push(t);
        continue;
      }

      if (line.startsWith('$$')) {
        flushPara();
        const res = collectMathFrom(lines, i);
        out.push('<div class="math-block">' + inlineMd(res.text) + '</div>');
        i = res.next;
        continue;
      }

      if (LIST_ITEM_RE.test(raw)) {
        flushPara();
        const chunk = [];
        let j = i;
        while (j < n) {
          const cur = lines[j];
          const curTrim = cur.trim();
          if (!curTrim) break;
          if (LIST_ITEM_RE.test(cur)) { chunk.push(cur); j++; continue; }
          if (/^\s{2,}/.test(cur)) { chunk.push(cur); j++; continue; }
          if (curTrim.startsWith('$$')) {
            const res = collectMathFrom(lines, j);
            for (let q = j; q < res.next; q++) chunk.push(lines[q]);
            j = res.next;
            continue;
          }
          break;
        }
        out.push(renderListChunk(chunk));
        i = j;
        continue;
      }

      para.push(raw);
      i++;
    }
    flushPara();
    return out.join('');
  }

  function splitOutsideMath(text, sep) {
    const s = String(text == null ? '' : text);
    const re = mathRegex();
    const parts = [];
    let cur = '';
    let last = 0;
    let m;
    const pushSplit = (segment) => {
      const pieces = segment.split(sep);
      for (let idx = 0; idx < pieces.length - 1; idx++) {
        cur += pieces[idx];
        parts.push(cur);
        cur = '';
      }
      cur += pieces[pieces.length - 1];
    };
    while ((m = re.exec(s)) !== null) {
      pushSplit(s.slice(last, m.index));
      cur += m[0];
      last = m.index + m[0].length;
    }
    pushSplit(s.slice(last));
    parts.push(cur);
    return parts.map(x => x.trim()).filter(Boolean);
  }

  // ======================================================================
  // 3b. Маршрут: этапы, темы и входная диагностика
  // ======================================================================

  const DIAGNOSTIC_LEVELS = [
    { key: 'novice', min: 0, max: 3, label: 'Новичок', note: 'Пока стоит восстановить базу: начни с фундамента и двигайся по порядку — строение вещества, стехиометрия, растворы.' },
    { key: 'basic', min: 4, max: 7, label: 'Базовый', note: 'База уже складывается. Двигайся по маршруту и в первую очередь закрой темы, где диагностика нашла ошибки.' },
    { key: 'confident', min: 8, max: 10, label: 'Уверенный', note: 'Основы в целом уверенные. Можно быстрее перейти к темам с пробелами и к специальным разделам.' },
    { key: 'advanced', min: 11, max: 12, label: 'Продвинутый', note: 'Почти всё отвечено верно. Проверь оставшиеся темы и переходи к практике и экзаменационному миксу.' },
  ];

  // Вопросы собраны из квизов сайта и сверены с конспектами и карточками.
  // correct_index — индекс правильного варианта в массиве options (0..3).
  const DIAGNOSTIC_QUESTIONS = [
    {
      id: 'diag-01',
      topic: 'Строение вещества и химическая связь',
      difficulty: 'Средняя',
      question: 'Почему 4s-подуровень заполняется раньше 3d, хотя главное квантовое число у него больше?',
      options: [
        'По правилу Клечковского энергия растёт с суммой $n+l$: у 4s сумма 4, у 3d — 5',
        's-орбитали всегда вмещают больше электронов',
        '3d-подуровень запрещён принципом Паули',
        'Электроны всегда заполняют подуровни в порядке роста $n$',
      ],
      correct_index: 0,
      explanation: 'Первое правило Клечковского: сначала заполняется подуровень с меньшей суммой $n+l$; при равных суммах — с меньшим $n$. У 4s это $4+0=4$, у 3d — $3+2=5$, поэтому 4s идёт раньше.',
      source: 'Конспект «Строение вещества и химическая связь», раздел «Порядок заполнения орбиталей. Правила Клечковского. Проскок электронов»; карточка «Билет 3. Порядок заполнения электронами энергетических уровней и подуровней. Орбиталь. Правила В. М. Клечковского. Проскок электронов. Семейства элементов» (photo_4_2026-12-14_22-03-34.jpg)',
    },
    {
      id: 'diag-02',
      topic: 'Стехиометрия',
      difficulty: 'Базовая',
      question: 'Три образца $\\mathrm{CO_2}$ разной массы (123 г, 50,5 г, 88,6 г) дают одинаковое $m(\\mathrm{O})/m(\\mathrm{C}) = 2{,}66$. Какой закон это демонстрирует?',
      options: [
        'Закон кратных отношений',
        'Закон эквивалентов',
        'Закон постоянства состава',
        'Правило фаз',
      ],
      correct_index: 2,
      explanation: 'В одном и том же соединении отношение масс элементов постоянно и не зависит от массы образца — это закон постоянства состава. Закон кратных отношений сравнивал бы разные соединения, например $\\mathrm{CO}$ и $\\mathrm{CO_2}$.',
      source: 'Конспект «Стехиометрия», раздел «Закон постоянства состава (закон Пруста)»; карточка «Билет 13. Стехиометрические законы химии и особенности их применения в кристаллах» (photo_12_2026-12-14_22-03-23.jpg)',
    },
    {
      id: 'diag-03',
      topic: 'Стехиометрия',
      difficulty: 'Повышенная',
      question: 'Какое утверждение о бертоллидах (соединениях переменного состава) верно?',
      options: [
        'Их состав задаётся условиями синтеза, поэтому законы постоянства состава, эквивалентов и простых кратных отношений в классической форме к ним неприменимы без указания состава образца',
        'Их состав не зависит от условий синтеза',
        'Для них все стехиометрические законы выполняются точнее, чем для газов',
        'Они существуют только в газовой фазе',
      ],
      correct_index: 0,
      explanation: 'Состав бертоллидов задаётся условиями синтеза (концентрацией и типом дефектов, температурой, давлением), поэтому постоянные целочисленные стехиометрические отношения для них не выполняются; эквивалентная масса фазы зависит от состава образца.',
      source: 'Конспект «Стехиометрия», раздел «Границы применимости: стехиометрические соединения и фазы переменного состава»; карточка «Билет 13. Стехиометрические законы химии и особенности их применения в кристаллах» (photo_12_2026-12-14_22-03-23.jpg)',
    },
    {
      id: 'diag-04',
      topic: 'Растворы',
      difficulty: 'Базовая',
      question: 'Почему моляльная концентрация не зависит от температуры, а молярная — зависит?',
      options: [
        'Молярность измеряется в граммах, моляльность — в молях',
        'Моляльность отнесена к объёму, молярность — к массе',
        'Обе не зависят от температуры',
        'Моляльность отнесена к массе растворителя (масса при нагревании не меняется), молярность — к объёму раствора (объём меняется)',
      ],
      correct_index: 3,
      explanation: '$C_m$ — моль на 1000 г растворителя; $C_M$ — моль на литр раствора. Масса растворителя при нагревании не меняется, а объём раствора расширяется, поэтому молярная концентрация зависит от температуры.',
      source: 'Конспект «Растворы», раздел «Растворы и способы выражения концентрации»; карточка «Молярная, моляльная и нормальная концентрации. Титр (продолжение темы «Растворы»)» (photo_49_2026-12-14_22-03-23.jpg)',
    },
    {
      id: 'diag-05',
      topic: 'Химическая термодинамика',
      difficulty: 'Базовая',
      question: 'Почему теплота и работа не являются функциями состояния?',
      options: [
        'Они равны нулю в любом круговом процессе',
        'Это не запасы энергии, а способы её передачи; их величины зависят от пути процесса',
        'Они не зависят от пути процесса',
        'Они определяются только температурой системы',
      ],
      correct_index: 1,
      explanation: 'Функция состояния зависит только от состояния системы. Теплота и работа характеризуют процесс передачи энергии (беспорядочной и упорядоченной) и зависят от пути перехода.',
      source: 'Конспект «Химическая термодинамика», раздел «Параметры состояния и функции состояния»; карточка «Билет 14. Предмет и задачи химической термодинамики. Система, фаза, компонент, параметры состояния. Функции состояния: внутренняя энергия и энтальпия. Теплота и работа различных процессов. Работа расширения 1 моля идеального газа» (photo_13_2026-12-14_22-03-23.jpg)',
    },
    {
      id: 'diag-06',
      topic: 'Химическая термодинамика',
      difficulty: 'Повышенная',
      question: 'Закон Кирхгофа: чему равен температурный коэффициент теплового эффекта при $p = \\mathrm{const}$?',
      options: [
        '$d(\\Delta H)/dT = \\Delta C_V$',
        '$d(\\Delta H)/dT = \\Delta S$',
        '$d(\\Delta H)/dT = \\Delta C_p$ — изменению теплоёмкости системы в ходе реакции',
        '$d(\\Delta H)/dT = \\Delta H / T$',
      ],
      correct_index: 2,
      explanation: 'При $p = \\mathrm{const}$ закон Кирхгофа связывает температурный коэффициент энтальпии с изменением теплоёмкости при постоянном давлении: $d(\\Delta H)/dT = \\Delta C_p$. Для внутренней энергии при $V = \\mathrm{const}$ аналогично $d(\\Delta U)/dT = \\Delta C_V$.',
      source: 'Конспект «Химическая термодинамика», раздел «Закон Кирхгофа»; карточка «Закон Кирхгофа. Расчёт ΔH и ΔU при разных температурах (продолжение билета 16)» (photo_18_2026-12-14_22-03-23.jpg)',
    },
    {
      id: 'diag-07',
      topic: 'Химическое равновесие',
      difficulty: 'Средняя',
      question: 'Реакция эндотермическая ($\\Delta H^\\circ > 0$). Что происходит с $K_p$ при нагревании по изобаре Вант-Гоффа $\\dfrac{d\\ln K_p}{dT} = \\dfrac{\\Delta H^\\circ}{RT^2}$?',
      options: [
        '$K_p$ меняет знак',
        '$K_p$ падает — равновесие смещается к исходным веществам',
        '$K_p$ растёт — равновесие смещается к продуктам',
        '$K_p$ не зависит от температуры',
      ],
      correct_index: 2,
      explanation: 'При $\\Delta H^\\circ > 0$ производная $d\\ln K_p/dT$ положительна: с ростом температуры $K_p$ увеличивается, и равновесие смещается в сторону продуктов. Для экзотермической реакции знак противоположный.',
      source: 'Конспект «Химическое равновесие», раздел «Температурная зависимость константы равновесия. Уравнения Вант-Гоффа»; карточка «Изотерма химической реакции Вант-Гоффа. Уравнения изобары и изохоры (продолжение билета 20)» (photo_24_2026-12-14_22-03-23.jpg)',
    },
    {
      id: 'diag-08',
      topic: 'Фазовые равновесия и диаграммы состояния',
      difficulty: 'Средняя',
      question: 'Сколько степеней свободы в тройной точке воды и почему она называется нонвариантной?',
      options: [
        '$C = 1$: можно менять только давление',
        '$C = 1 - 3 + 2 = 0$: нельзя менять ни $T$, ни $p$, не нарушив трёхфазное равновесие',
        '$C = 2$: температура и давление произвольны',
        '$C = 3$: можно менять температуру, давление и состав',
      ],
      correct_index: 1,
      explanation: 'В тройной точке воды сосуществуют три фазы: лёд, жидкая вода и пар. Для одного компонента ($K = 1$) и трёх фаз ($\\Phi = 3$) правило фаз Гиббса даёт $C = 1 - 3 + 2 = 0$: равновесие возможно только при строго определённых $T$ и $p$ (около +0,01 °C и 4,6 мм рт. ст.).',
      source: 'Конспект «Фазовые равновесия и диаграммы состояния», раздел «Диаграмма состояния воды»; карточка «Физико-химический анализ. Правило фаз. Диаграмма состояния воды» (photo_28_2026-12-14_22-03-23.jpg)',
    },
    {
      id: 'diag-09',
      topic: 'Химическая кинетика',
      difficulty: 'Повышенная',
      question: 'Для экзотермической реакции ($\\Delta H < 0$) как соотносятся энергии активации прямой $E_1$ и обратной $E_2$ реакций?',
      options: [
        '$E_1 = E_2$ всегда',
        '$E_1 > E_2$',
        '$E_1 + E_2 = \\Delta H$',
        '$E_1 < E_2$: уровень продуктов ниже уровня исходных, $E_2 - E_1 = |\\Delta H|$',
      ],
      correct_index: 3,
      explanation: 'У экзотермической реакции продукты лежат ниже исходных по энергии. Прямой реакции нужно меньше энергии, чем обратной: $E_1 < E_2$, причём разность энергий активации равна модулю теплового эффекта: $E_2 - E_1 = |\\Delta H|$.',
      source: 'Конспект «Химическая кинетика», раздел «Энергия активации и энергетическая диаграмма»; карточка «Физический смысл энергии активации. Графический и аналитический расчёт энергии активации (продолжение темы «Химическая кинетика»)» (photo_44_2026-12-14_22-03-23.jpg)',
    },
    {
      id: 'diag-10',
      topic: 'Электрохимия',
      difficulty: 'Средняя',
      question: 'Стандартные потенциалы: $e^0_{\\mathrm{Zn^{2+}/Zn}} = -0{,}763$ В, $e^0_{\\mathrm{Cu^{2+}/Cu}} = +0{,}34$ В. Чему равна стандартная ЭДС элемента Даниэля–Якоби?',
      options: [
        '$1{,}103$ В',
        '$0{,}763$ В',
        '$0{,}423$ В',
        '$-1{,}103$ В',
      ],
      correct_index: 0,
      explanation: '$E^0 = e^0_{\\text{катода}} - e^0_{\\text{анода}} = 0{,}34 - (-0{,}763) = 1{,}103$ В. ЭДС гальванического элемента всегда положительна.',
      source: 'Конспект «Электрохимия», раздел «Гальванический элемент. Элемент Даниэля–Якоби»; карточка «Потенциал водородного электрода и ЭДС медно-цинкового элемента (продолжение темы «Электродные потенциалы»)» (photo_75_2026-12-14_22-03-24.jpg)',
    },
    {
      id: 'diag-11',
      topic: 'Химия твёрдого тела',
      difficulty: 'Средняя',
      question: 'Почему кратность ОЦК-ячейки равна 2, а ГЦК-ячейки — 4?',
      options: [
        'Считают структурные доли: 8 вершин по 1/8 плюс центр дают 2; 8 вершин по 1/8 плюс 6 граней по 1/2 дают 4',
        'В ОЦК частицы вдвое мельче, поэтому их вдвое меньше',
        'Кратность равна координационному числу, делённому на 4',
        'Просто считают все частицы на рисунке: в ОЦК их 2, в ГЦК 4',
      ],
      correct_index: 0,
      explanation: 'Вершинная частица принадлежит восьми ячейкам (доля 1/8), гранецентрированная — двум (доля 1/2). Поэтому для ОЦК $8 \\cdot 1/8 + 1 = 2$, а для ГЦК $8 \\cdot 1/8 + 6 \\cdot 1/2 = 4$.',
      source: 'Конспект «Химия твёрдого тела», раздел «Пространственная решётка: базис, координационное число, кратность»; карточка «Билет 10. Сложные пространственные решётки на примере решёток кубической сингонии. Координационное число, кратность, базис. Плотность упаковки частиц в кристаллах. Плотнейшие решётки. Междоузлия» (photo_6_2026-12-14_22-03-23.jpg)',
    },
    {
      id: 'diag-12',
      topic: 'Коллоидная химия',
      difficulty: 'Базовая',
      question: 'Чем адсорбция принципиально отличается от абсорбции?',
      options: [
        'Это синонимы, различие только в написании',
        'Адсорбция идёт только в газах, абсорбция — только в жидкостях',
        'Адсорбция — поглощение всем объёмом, абсорбция — накопление на поверхности',
        'Адсорбция — накопление вещества на границе раздела фаз, абсорбция — поглощение всем объёмом вещества',
      ],
      correct_index: 3,
      explanation: 'Адсорбция — поверхностное явление: концентрация вещества на границе раздела фаз выше, чем в объёме. Абсорбция — объёмное поглощение: вещество диффундирует вглубь и распределяется по всему поглотителю.',
      source: 'Конспект «Коллоидная химия», раздел «Адсорбция: основные понятия»; карточка «Адсорбция и абсорбция» (photo_100_2026-12-14_22-03-24.jpg)',
    },
  ];

  const ROUTE_STAGES = [
    {
      id: 'foundation',
      no: '1',
      title: 'Фундамент',
      lead: 'Основа всей программы: из чего состоит вещество, как считать его количества и как оно ведёт себя в растворе.',
    },
    {
      id: 'laws',
      no: '2',
      title: 'Законы и превращения',
      lead: 'Движущие силы и скорость превращений: энергетика, равновесие, фазовые переходы и кинетика.',
    },
    {
      id: 'special',
      no: '3',
      title: 'Специальные разделы',
      lead: 'Прикладные ветви общей химии, которые опираются на первые два этапа: электрохимия, кристаллы и коллоиды.',
    },
  ];

  const ROUTE_STEPS = [
    {
      topic: 'Строение вещества и химическая связь',
      stage: 0,
      why: 'Старт всей программы: электронное строение атома и химическая связь объясняют, из чего состоят вещества и почему они вступают в реакции. На этих представлениях держатся периодичность, свойства растворов и кристаллов.',
      skills: [
        'Записывать электронные конфигурации по правилам Клечковского и объяснять проскок электрона.',
        'Различать ионную, ковалентную, донорно-акцепторную и водородную связь.',
        'Объяснять σ- и π-связи, полярность молекул и межмолекулярные взаимодействия.',
      ],
      drill: { mode: 'blitz' },
    },
    {
      topic: 'Стехиометрия',
      stage: 0,
      why: 'Строение вещества отвечает «из чего», а стехиометрия — «сколько». Законы постоянства состава, эквивалентов и кратных отношений переводят состав в массы и моли; без них не посчитать ни тепловой эффект, ни концентрацию.',
      skills: [
        'Применять законы постоянства состава, эквивалентов и простых кратных отношений.',
        'Различать дальтониды и бертоллиды и понимать границы применимости законов.',
        'Пересчитывать массу, количество вещества и эквиваленты.',
      ],
      drill: { mode: 'spot' },
    },
    {
      topic: 'Растворы',
      stage: 0,
      why: 'Растворы — среда большинства реакций. Здесь стехиометрия соединяется с физической химией: концентрации, коллигативные свойства, электролиты, pH и гидролиз. Эти расчёты понадобятся в равновесии, электрохимии и коллоидной химии.',
      skills: [
        'Пересчитывать молярную, моляльную, нормальную концентрации и титр.',
        'Применять законы Рауля, Генри и Вант-Гоффа для свойств растворов.',
        'Объяснять диссоциацию электролитов, pH и гидролиз солей.',
      ],
      drill: { mode: 'match' },
    },
    {
      topic: 'Химическая термодинамика',
      stage: 1,
      why: 'После количественных расчётов стехиометрии и свойств растворов термодинамика отвечает, выгодна ли реакция энергетически и в какую сторону она идёт. Её ΔH, ΔS и ΔG — язык равновесия, фазовых переходов и электрохимии.',
      skills: [
        'Применять первое начало термодинамики и считать работу, ΔU, ΔH, Qp и QV.',
        'Использовать закон Гесса, его следствия и закон Кирхгофа.',
        'Оценивать направление процесса по ΔG = ΔH − TΔS и изменению энтропии.',
      ],
      drill: { mode: 'match' },
    },
    {
      topic: 'Химическое равновесие',
      stage: 1,
      why: 'Термодинамика говорит, возможна ли реакция, а равновесие — где она остановится в реальной смеси. Константы Kp, Kc, KN и принцип Ле Шателье опираются на ΔG°; они нужны для фазовых диаграмм, кинетики и расчёта ЭДС.',
      skills: [
        'Записывать константу равновесия через давления, концентрации и мольные доли, включая гетерогенные реакции.',
        'Связывать ΔG° с K и определять направление по изотерме Вант-Гоффа.',
        'Применять изобару и изохору Вант-Гоффа, принцип Ле Шателье.',
      ],
      drill: { mode: 'spot' },
    },
    {
      topic: 'Фазовые равновесия и диаграммы состояния',
      stage: 1,
      why: 'Равновесие между фазами — то же химическое равновесие, только вместо K речь о числе степеней свободы и составе фаз. Правило фаз Гиббса, кривые охлаждения и правило рычага опираются на уже знакомые ΔG, T и p.',
      skills: [
        'Применять правило фаз Гиббса C = K − Φ + Π и считать степени свободы.',
        'Читать диаграммы плавкости: эвтектика, перитектика, твёрдые растворы, соединения.',
        'Определять состав и массы фаз по правилу рычага; объяснять ликвацию и отжиг.',
      ],
      drill: { mode: 'blitz' },
    },
    {
      topic: 'Химическая кинетика',
      stage: 1,
      why: 'Равновесие отвечает «куда», а кинетика — «как быстро». Порядок реакции, период полупревращения, энергия активации и катализ связывают термодинамику с реальной скоростью; сюда же примыкают принцип Ле Шателье и диффузия.',
      skills: [
        'Различать молекулярность и порядок реакции, интегрировать кинетические уравнения 1–3-го порядков.',
        'Определять порядок по периоду полупревращения и рассчитывать Ea по Аррениусу.',
        'Объяснять катализ, кинетическую и диффузионную области гетерогенных процессов.',
      ],
      drill: { mode: 'spot' },
    },
    {
      topic: 'Электрохимия',
      stage: 2,
      why: 'Электрохимия превращает химическую реакцию в электрический ток и обратно. Здесь сходятся равновесие (уравнение Нернста, K и ΔG), кинетика (перенапряжение) и растворы (электропроводность, ионы). Это первый специальный раздел после общей базы.',
      skills: [
        'Считать электропроводность, степень диссоциации и электродные потенциалы по Нернсту.',
        'Определять анод, катод, направление тока и ЭДС гальванического элемента.',
        'Записывать электролиз, применять законы Фарадея, объяснять перенапряжение и коррозию.',
      ],
      drill: { mode: 'spot' },
    },
    {
      topic: 'Химия твёрдого тела',
      stage: 2,
      why: 'От газовых равновесий и растворов переходим к упорядоченному твёрдому веществу. Кристаллическая решётка, её симметрия, плотность упаковки и дефекты объясняют свойства материалов; здесь опираемся на строение атома, стехиометрию и фазовые диаграммы.',
      skills: [
        'Различать пространственную и кристаллическую решётки, сингонии и классы симметрии.',
        'Считать кратность, координационное число и плотность упаковки ОЦК и ГЦК.',
        'Различать типы решёток, дефекты Шоттки и Френкеля, твёрдые растворы внедрения и замещения.',
      ],
      drill: { mode: 'match' },
    },
    {
      topic: 'Коллоидная химия',
      stage: 2,
      why: 'Завершающий раздел — о дисперсных системах и поверхности раздела фаз. Он опирается на растворы (ионы, электролиты), термодинамику (поверхностная энергия Гиббса) и свойства твёрдых частиц. Здесь видно, как изученные законы работают на границе фаз.',
      skills: [
        'Объяснять поверхностное натяжение, уравнение Лапласа и адсорбцию, в том числе ПАВ.',
        'Классифицировать дисперсные системы и описывать строение коллоидной частицы.',
        'Связывать свойства золей с устойчивостью, коагуляцией и электролитами.',
      ],
      drill: { mode: 'spot' },
    },
  ];

  const ROUTE_STEP_BY_TOPIC = new Map(ROUTE_STEPS.map(s => [s.topic, s]));
  const DRILL_TITLES = {
    spot: 'Найди косяк в конспекте',
    blitz: 'Блиц от Альмяшевой: Верно / Неверно',
    match: 'Формулы и сдвиги',
  };

  function diagnosticLevel(correct) {
    const c = clampInt(correct, 0, DIAGNOSTIC_QUESTIONS.length, 0);
    for (const lv of DIAGNOSTIC_LEVELS) if (c >= lv.min && c <= lv.max) return lv;
    return DIAGNOSTIC_LEVELS[0];
  }

  function normalizeDiagnostic(raw) {
    if (!raw || typeof raw !== 'object' || Array.isArray(raw) || !Array.isArray(raw.answers)) return null;
    const byId = new Map();
    for (const a of raw.answers) {
      if (!a || typeof a !== 'object') continue;
      const q = DIAGNOSTIC_QUESTIONS.find(x => x.id === a.id);
      if (!q) continue;
      if (a.selected === null || a.selected === undefined || a.selected === '') continue;
      const sel = Number(a.selected);
      if (!Number.isInteger(sel) || sel < 0 || sel >= q.options.length) return null;
      byId.set(q.id, sel);
    }
    const answers = [];
    for (const q of DIAGNOSTIC_QUESTIONS) {
      if (!byId.has(q.id)) return null;
      const selected = byId.get(q.id);
      answers.push({ id: q.id, selected, correct: selected === q.correct_index });
    }
    const correct = answers.filter(a => a.correct).length;
    const completedAt = clampInt(raw.completedAt, 0, 1e15, 0);
    return {
      completedAt,
      correct,
      total: DIAGNOSTIC_QUESTIONS.length,
      level: diagnosticLevel(correct).label,
      answers,
    };
  }

  // ======================================================================
  // 4. Состояние и прогресс
  // ======================================================================

  const STORAGE_KEY = 'chem_exam_progress_v1';

  function freshCalcStats() {
    const out = {};
    for (const t of CALC_TOPICS) out[t.id] = { attempts: 0, correct: 0, solved: 0, analyzed: 0 };
    return out;
  }

  function defaultState() {
    return {
      v: 2,
      xp: 0,
      read: {},
      cards: {},
      cardXp: {},
      quizBest: {},
      examBest: null,
      drills: {
        spot: { answered: 0, correct: 0 },
        blitz: { answered: 0, correct: 0 },
        match: { matched: 0, mistakes: 0, batches: 0 },
      },
      calc: freshCalcStats(),
      streak: { current: 0, best: 0 },
      items: {},
      ticketRuns: {},
      diagnostic: null,
      updatedAt: 0,
    };
  }

  function normalizeState(raw) {
    const s = defaultState();
    if (!raw || typeof raw !== 'object') return s;
    s.xp = clampInt(raw.xp, 0, 999999, 0);

    const readRaw = raw.read && typeof raw.read === 'object' ? raw.read : {};
    if (Array.isArray(readRaw)) {
      for (const name of readRaw) if (typeof name === 'string' && topicMap.has(name)) s.read[name] = 1;
    } else {
      for (const t of TOPICS) if (readRaw[t.name]) s.read[t.name] = 1;
    }

    const cards = raw.cards && typeof raw.cards === 'object' ? raw.cards : {};
    for (const t of TICKETS) {
      const v = cards[t.file];
      if (v === 'know' || v === 'repeat') s.cards[t.file] = v;
    }
    const cardXp = raw.cardXp && typeof raw.cardXp === 'object' ? raw.cardXp : {};
    for (const t of TICKETS) if (cardXp[t.file]) s.cardXp[t.file] = 1;

    const qb = raw.quizBest && typeof raw.quizBest === 'object' ? raw.quizBest : {};
    for (const t of TOPICS) {
      const b = qb[t.name];
      if (b && typeof b === 'object') {
        s.quizBest[t.name] = {
          pct: clampInt(b.pct, 0, 100, 0),
          correct: clampInt(b.correct, 0, 999, 0),
          total: clampInt(b.total, 1, 999, 1),
          attempts: clampInt(b.attempts, 1, 9999, 1),
        };
      }
    }
    if (raw.examBest && typeof raw.examBest === 'object') {
      s.examBest = {
        pct: clampInt(raw.examBest.pct, 0, 100, 0),
        correct: clampInt(raw.examBest.correct, 0, 999, 0),
        total: clampInt(raw.examBest.total, 1, 999, 1),
        attempts: clampInt(raw.examBest.attempts, 1, 9999, 1),
      };
    }
    if (raw.drills && typeof raw.drills === 'object') {
      for (const k of ['spot', 'blitz']) {
        const x = raw.drills[k];
        if (x && typeof x === 'object') {
          const answered = clampInt(x.answered, 0, 999999, 0);
          s.drills[k] = { answered, correct: Math.min(answered, clampInt(x.correct, 0, 999999, 0)) };
        }
      }
      const mm = raw.drills.match;
      if (mm && typeof mm === 'object') {
        s.drills.match = {
          matched: clampInt(mm.matched, 0, 999999, 0),
          mistakes: clampInt(mm.mistakes, 0, 999999, 0),
          batches: clampInt(mm.batches, 0, 999999, 0),
        };
      }
    }
    const calcRaw = raw.calc && typeof raw.calc === 'object' && !Array.isArray(raw.calc) ? raw.calc : {};
    for (const t of CALC_TOPICS) {
      const x = calcRaw[t.id];
      if (!x || typeof x !== 'object') continue;
      const attempts = clampInt(x.attempts, 0, 999999, 0);
      const correct = Math.min(attempts, clampInt(x.correct, 0, 999999, 0));
      const solved = Math.min(correct, clampInt(x.solved, 0, 999999, 0));
      const analyzed = clampInt(x.analyzed, 0, 999999, 0);
      s.calc[t.id] = { attempts, correct, solved, analyzed };
    }
    if (raw.streak && typeof raw.streak === 'object') {
      s.streak.current = clampInt(raw.streak.current, 0, 999999, 0);
      s.streak.best = Math.max(s.streak.current, clampInt(raw.streak.best, 0, 999999, 0));
    }
    const items = raw.items && typeof raw.items === 'object' && !Array.isArray(raw.items) ? raw.items : {};
    for (const key of Object.keys(items)) {
      const it = items[key];
      if (!it || typeof it !== 'object') continue;
      const w = clampInt(it.w, 0, 999999, 0);
      const r = clampInt(it.r, 0, 999999, 0);
      const c = clampInt(it.c, 0, 999999, 0);
      const t = clampInt(it.t, 0, 1e15, 0);
      if (w > 0 || r > 0 || c > 0) s.items[key] = { w, r, c, t };
    }
    const tr = raw.ticketRuns && typeof raw.ticketRuns === 'object' && !Array.isArray(raw.ticketRuns) ? raw.ticketRuns : {};
    for (const key of Object.keys(tr)) {
      if (!/^\d+$/.test(key)) continue;
      const x = tr[key];
      if (!x || typeof x !== 'object') continue;
      const num = clampInt(key, 1, 999, 0);
      if (!num) continue;
      s.ticketRuns[String(num)] = {
        attempts: clampInt(x.attempts, 0, 9999, 0),
        bestKnown: clampInt(x.bestKnown, 0, 999, 0),
        total: clampInt(x.total, 0, 999, 0),
        lastSeconds: clampInt(x.lastSeconds, 0, 999999, 0),
        lastAt: clampInt(x.lastAt, 0, 1e15, 0),
      };
    }
    s.diagnostic = normalizeDiagnostic(raw.diagnostic);
    if (raw.updatedAt) s.updatedAt = clampInt(raw.updatedAt, 0, 1e15, 0);
    return s;
  }

  function loadState() {
    let rawStr = null;
    try { rawStr = localStorage.getItem(STORAGE_KEY); } catch (err) { return defaultState(); }
    if (!rawStr) return defaultState();
    let parsed = null;
    try { parsed = JSON.parse(rawStr); } catch (err) { parsed = null; }
    const s = normalizeState(parsed);
    const wasLegacy = !parsed || typeof parsed !== 'object' || Array.isArray(parsed) || parsed.v !== 2;
    if (wasLegacy) {
      try { localStorage.setItem(STORAGE_KEY, JSON.stringify(s)); } catch (err) { /* приватный режим или переполнение */ }
    }
    return s;
  }

  let state = loadState();

  function saveState() {
    state.updatedAt = Date.now();
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch (err) { /* приватный режим или переполнение — просто продолжаем */ }
  }

  function topicStats(topic) {
    const read = !!state.read[topic.name];
    const totalCards = topic.cards.length;
    let known = 0;
    let repeat = 0;
    for (const c of topic.cards) {
      const st = state.cards[c.file];
      if (st === 'know') known++;
      else if (st === 'repeat') repeat++;
    }
    const best = state.quizBest[topic.name] || null;
    const quizPct = best ? best.pct : 0;
    const cardPct = totalCards ? (known / totalCards) * 100 : 0;
    const readiness = Math.min(100, Math.max(0, Math.round(
      (read ? READY_WEIGHTS.read : 0) +
      READY_WEIGHTS.cards * (cardPct / 100) +
      READY_WEIGHTS.quiz * (quizPct / 100)
    )));
    return { read, totalCards, known, repeat, best, quizPct, readiness };
  }

  function overallReadiness() {
    if (!TOPICS.length) return 0;
    let sum = 0;
    for (const t of TOPICS) sum += topicStats(t).readiness;
    return Math.round(sum / TOPICS.length);
  }

  function getRankInfo(xp) {
    let idx = 0;
    for (let i = 0; i < RANKS.length; i++) if (xp >= RANKS[i].min) idx = i;
    const cur = RANKS[idx];
    const next = RANKS[idx + 1] || null;
    const span = next ? next.min - cur.min : 1;
    const into = next ? Math.min(span, Math.max(0, xp - cur.min)) : 1;
    return {
      idx, cur, next,
      pct: next ? Math.round((into / span) * 100) : 100,
      left: next ? Math.max(0, next.min - xp) : 0,
    };
  }

  let lastShownXp = state.xp;

  function updateHeader(animate) {
    const pill = $('#xpPill');
    const pillText = $('#xpPillText');
    if (pillText) pillText.textContent = state.xp + ' XP';
    const ri = getRankInfo(state.xp);
    const rankEl = $('#headerRank');
    if (rankEl) rankEl.textContent = ri.cur.name;
    const bar = $('#headerBar');
    if (bar) bar.style.width = ri.pct + '%';
    const xpEl = $('#headerXp');
    if (xpEl) xpEl.textContent = state.xp + ' / ' + (ri.next ? ri.next.min : state.xp) + ' XP';
    const nextEl = $('#headerNext');
    if (nextEl) {
      nextEl.innerHTML = ri.next
        ? 'До ранга «' + escapeHtml(ri.next.name) + '»: <b>+' + ri.left + ' XP</b>'
        : 'Максимальный ранг достигнут';
    }
    if (animate && pill && state.xp > lastShownXp) {
      pill.classList.remove('bump');
      void pill.offsetWidth;
      pill.classList.add('bump');
    }
    lastShownXp = state.xp;
  }

  function addXp(amount) {
    if (!amount) return;
    state.xp = Math.max(0, state.xp + amount);
    saveState();
    updateHeader(true);
  }

  function recordAnswer(correct) {
    if (correct) {
      state.streak.current += 1;
      if (state.streak.current > state.streak.best) state.streak.best = state.streak.current;
    } else {
      state.streak.current = 0;
    }
    saveState();
    return state.streak.current;
  }

  function recordItemResult(key, correct) {
    if (!key) return;
    let it = state.items[key];
    if (!it) {
      it = { w: 0, r: 0, c: 0, t: 0 };
      state.items[key] = it;
    }
    if (correct) {
      it.r += 1;
      it.c += 1;
    } else {
      it.w += 1;
      it.c = 0;
      it.t = Date.now();
    }
    saveState();
  }

  function showToast(text, type) {
    const root = $('#toastRoot');
    if (!root) return;
    const el = document.createElement('div');
    el.className = 'toast' + (type ? ' is-' + type : '');
    el.textContent = text;
    root.appendChild(el);
    while (root.children.length > 3) root.removeChild(root.firstElementChild);
    setTimeout(() => {
      el.classList.add('is-out');
      setTimeout(() => el.remove(), 240);
    }, 2300);
  }

  function topicChip(topic, cls) {
    const pos = topicPos(topic.name);
    const no = String(pos >= 999 ? 0 : pos + 1).padStart(2, '0');
    return `<span class="chip-topic${cls ? ' ' + cls : ''}"><span class="chip-topic-no">${no}</span><span>${escapeHtml(topic.short)}</span></span>`;
  }

  function topicBadge(topic, size) {
    return `<span class="badge-topic${size ? ' ' + size : ''}" aria-hidden="true">${escapeHtml(topic.abbr)}</span>`;
  }

  function ctaCheckIcon() { return ICON.circleCheck; }

  function plural(n, one, few, many) {
    const n10 = n % 10;
    const n100 = n % 100;
    if (n10 === 1 && n100 !== 11) return one;
    if (n10 >= 2 && n10 <= 4 && (n100 < 12 || n100 > 14)) return few;
    return many;
  }
  function countWord(n, one, few, many) { return n + ' ' + plural(n, one, few, many); }

  // ======================================================================
  // 5. UI-состояние и роутер вкладок
  // ======================================================================

  const TABS = ['summaries', 'cards', 'quizzes', 'drills', 'route', 'progress', 'reference'];
  let activeTab = 'summaries';

  const ui = {
    summaries: { view: 'list', topic: null, simple: false, query: '', hitQuery: '', tocOpen: false },
    cards: { view: 'list', query: '', topic: 'all', ticket: 'all', status: 'all', queue: [], pos: 0, revealed: false, pass: { know: 0, repeat: 0 }, listScroll: 0, ticketRun: null },
    quizzes: { view: 'home', session: null, run: null },
    drills: { view: 'hub', mode: null, session: null, match: null, topic: null, result: null, problems: null },
    route: { diag: null, skipped: false },
    progress: {},
    reference: { section: 'cheatsheets', topic: 'all', hideExplanations: false },
    modal: null,
  };

  const searchUi = {
    query: '',
    results: null,
    flat: [],
    activeIndex: -1,
    timer: null,
    lastTracked: '',
  };
  const cheatGoalSeen = new Set();
  let cheatTrackTick = null;

  function resetTabRoot(tab) {
    if (tab === 'summaries') {
      ui.summaries.view = 'list';
      ui.summaries.topic = null;
      ui.summaries.simple = false;
      ui.summaries.query = '';
      ui.summaries.hitQuery = '';
      ui.summaries.tocOpen = false;
    } else if (tab === 'cards') {
      stopTicketTimer();
      ui.cards.view = 'list';
      ui.cards.query = '';
      ui.cards.topic = 'all';
      ui.cards.ticket = 'all';
      ui.cards.status = 'all';
      ui.cards.queue = [];
      ui.cards.pos = 0;
      ui.cards.revealed = false;
      ui.cards.ticketRun = null;
    } else if (tab === 'quizzes') {
      ui.quizzes.view = 'home';
      ui.quizzes.session = null;
    } else if (tab === 'drills') {
      ui.drills.view = 'hub';
      ui.drills.mode = null;
      ui.drills.session = null;
      ui.drills.match = null;
      ui.drills.topic = null;
      ui.drills.result = null;
      ui.drills.problems = null;
    } else if (tab === 'route') {
      ui.route.skipped = false;
    } else if (tab === 'reference') {
      ui.reference.section = 'cheatsheets';
      ui.reference.topic = 'all';
      ui.reference.hideExplanations = false;
    }
  }

  function routeInfo() {
    const raw = String(location.hash || '').replace(/^#\/?/, '');
    const qi = raw.indexOf('?');
    const path = (qi >= 0 ? raw.slice(0, qi) : raw).replace(/\/+$/, '');
    const query = qi >= 0 ? raw.slice(qi + 1) : '';
    const parts = path.split('/').filter(Boolean);
    let tab = 'summaries';
    let problems = false;
    if (parts[0] === 'problems' || parts[0] === 'calc') {
      tab = 'drills';
      problems = true;
    } else {
      tab = TABS.includes(parts[0]) ? parts[0] : 'summaries';
      if (tab === 'drills' && (parts[1] === 'problems' || parts[1] === 'calc')) problems = true;
    }
    let params = null;
    try { params = new URLSearchParams(query); } catch (err) { params = null; }
    const param = name => (params ? (params.get(name) || '') : '');
    return {
      tab,
      problems,
      topic: param('topic'),
      level: param('level'),
      section: param('section'),
      item: param('item'),
      card: param('card'),
      q: param('q'),
      reveal: param('reveal'),
    };
  }

  function updateNav() {
    const links = document.querySelectorAll('#tabbar .tab');
    for (const a of links) {
      const on = a.dataset.tab === activeTab;
      a.classList.toggle('is-active', on);
      if (on) a.setAttribute('aria-current', 'page');
      else a.removeAttribute('aria-current');
    }
  }

  // ======================================================================
  // 5b. Глобальный поиск и цели Яндекс Метрики
  // ======================================================================

  function trackGoal(name, params) {
    const api = window.CHEM_METRIKA;
    if (!api || typeof api.trackGoal !== 'function') return false;
    try { return !!api.trackGoal(name, params); } catch (err) { return false; }
  }

  let globalSearchIndex = null;
  function getGlobalSearchIndex() {
    if (globalSearchIndex) return globalSearchIndex;
    if (!SEARCH || typeof SEARCH.buildSiteIndex !== 'function') return null;
    globalSearchIndex = SEARCH.buildSiteIndex({
      formulas: FORMULAS,
      compounds: COMPOUNDS,
      reactions: REACTIONS,
      terms: TERMS,
      cheatsheets: CHEAT_SHEETS,
      summaries: SUMMARIES,
      cards: TICKETS,
    });
    return globalSearchIndex;
  }

  function escapeRegExp(s) {
    return String(s).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  }

  // Безопасная подсветка текста в DOM: только текстовые узлы, исходный текст
  // экранируется, запрос никогда не вставляется как HTML.
  function highlightTextIn(root, query, markClass, maxMarks) {
    if (!root) return 0;
    const limit = maxMarks || 120;
    let tokens;
    let fold;
    if (SEARCH && typeof SEARCH.normalizeQuery === 'function' && typeof SEARCH.foldSearch === 'function') {
      tokens = SEARCH.normalizeQuery(query).split(' ').filter(Boolean);
      fold = SEARCH.foldSearch;
    } else {
      const q = String(query || '').toLowerCase().replace(/ё/g, 'е').replace(/\s+/g, ' ').trim();
      tokens = q.split(' ').filter(Boolean);
      fold = s => String(s).toLowerCase().replace(/ё/g, 'е');
    }
    if (!tokens.length) return 0;
    const re = new RegExp(tokens.map(escapeRegExp).join('\\s+'), 'g');
    const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, null, false);
    const nodes = [];
    let node;
    while ((node = walker.nextNode())) nodes.push(node);
    const SKIP = '.katex, mark, script, style, textarea, svg, .gs-hit';
    let marks = 0;
    for (const n of nodes) {
      if (marks >= limit) break;
      const parent = n.parentElement;
      if (!parent || !parent.closest || parent.closest(SKIP)) continue;
      const text = n.nodeValue || '';
      if (!text.trim()) continue;
      if (typeof window.renderMathInElement !== 'function' && (text.indexOf('$') !== -1 || text.indexOf('\\(') !== -1 || text.indexOf('\\[') !== -1)) continue;
      const folded = fold(text);
      if (folded.length !== text.length) continue;
      re.lastIndex = 0;
      let m, html = '', last = 0, count = 0;
      while ((m = re.exec(folded)) !== null && marks < limit) {
        if (!m[0].length) { re.lastIndex++; continue; }
        html += escapeHtml(text.slice(last, m.index)) + '<mark class="' + markClass + '">' + escapeHtml(text.slice(m.index, m.index + m[0].length)) + '</mark>';
        last = m.index + m[0].length;
        marks++;
        count++;
      }
      if (!count) continue;
      html += escapeHtml(text.slice(last));
      const tpl = document.createElement('template');
      tpl.innerHTML = html;
      if (n.parentNode) n.parentNode.replaceChild(tpl.content, n);
    }
    return marks;
  }

  function searchExamplesHtml() {
    const examples = ['H2SO4', 'серная кислота', 'энтальпия', 'ионообменная реакция'];
    return examples.map(q => `<button type="button" class="gs-example" data-action="gs-example" data-query="${escapeHtml(q)}">${escapeHtml(q)}</button>`).join('');
  }

  function searchMetaHtml() {
    const raw = String(searchUi.query || '');
    const q = raw.trim();
    if (!q) return '<span>Формулы, реакции, термины, шпаргалки, конспекты и карточки — всё ищется локально.</span>';
    if (q.length < 2) return '<span>Введите минимум 2 символа.</span>';
    if (!searchUi.results) return '<span>Ищем…</span>';
    if (!searchUi.results.total) return '<span>Ничего не найдено.</span>';
    return `<span>Найдено ${countWord(searchUi.results.total, 'результат', 'результата', 'результатов')} · ${countWord(searchUi.results.groups.length, 'раздел', 'раздела', 'разделов')}</span>`;
  }

  function searchStateHtml() {
    const q = String(searchUi.query || '').trim();
    if (!q) {
      return `<div class="gs-state">
        <div class="gs-state-ico" aria-hidden="true">${ICON.search}</div>
        <div class="gs-state-title">Что ищем?</div>
        <p class="hint">Введите формулу, название реакции, термин или фразу из конспекта. Например:</p>
        <div class="gs-examples">${searchExamplesHtml()}</div>
      </div>`;
    }
    if (q.length < 2) {
      return `<div class="gs-state"><div class="gs-state-title">Введите минимум 2 символа</div><p class="hint">Например, H2SO4, «серная кислота», «энтальпия» или «коагуляция».</p></div>`;
    }
    if (!searchUi.results) {
      return `<div class="gs-state"><div class="gs-state-title">Ищем…</div></div>`;
    }
    if (!searchUi.results.total) {
      return `<div class="gs-state">
        <div class="gs-state-ico" aria-hidden="true">${ICON.search}</div>
        <div class="gs-state-title">Ничего не найдено</div>
        <p class="hint">Проверьте раскладку и опечатки или попробуйте другой запрос — например, H2SO4, «серная кислота» или «энтропия».</p>
        <div class="gs-examples">${searchExamplesHtml()}</div>
      </div>`;
    }
    return '';
  }

  function searchResultsHtml() {
    const state = searchStateHtml();
    if (state) return state;
    const res = searchUi.results;
    if (!res) return '';
    let index = 0;
    return res.groups.map(g => {
      const rows = g.items.map(it => {
        const idx = index++;
        return `<button type="button" class="gs-row" role="option" id="gs-opt-${idx}" data-action="gs-open" data-gs-index="${idx}" data-gs-type="${escapeHtml(it.type)}" data-gs-id="${escapeHtml(it.id)}" aria-selected="false" tabindex="-1">
          <span class="gs-row-main">
            <span class="gs-row-title">${it.titleHtml}</span>
            <span class="gs-row-snippet">${it.snippetHtml}</span>
          </span>
          <span class="gs-row-side">
            <span class="gs-row-kind">${escapeHtml(it.subtype === 'compound' ? 'Вещество' : it.typeLabel)}</span>
            <span class="gs-row-topic">${escapeHtml(it.topic || 'Без темы')}</span>
          </span>
        </button>`;
      }).join('');
      return `<section class="gs-group" aria-labelledby="gs-group-${escapeHtml(g.type)}">
        <div class="gs-group-head" id="gs-group-${escapeHtml(g.type)}">
          <span class="gs-group-title">${escapeHtml(g.label)}</span>
          <span class="gs-group-count">${g.items.length}</span>
        </div>
        <div class="gs-group-rows">${rows}</div>
      </section>`;
    }).join('');
  }

  function searchModalHtml() {
    return `<div class="modal-backdrop" data-action="close-modal"></div>
      <div class="gs-dialog" role="dialog" aria-modal="true" aria-labelledby="gsTitle" tabindex="-1">
        <div class="gs-head">
          <div class="gs-head-main">
            <span class="gs-eyebrow">Глобальный поиск</span>
            <h2 class="gs-title" id="gsTitle">Найти по всему сайту</h2>
          </div>
          <button type="button" class="modal-close" data-action="close-modal" aria-label="Закрыть поиск">${ICON.x}</button>
        </div>
        <div class="gs-input-wrap">
          <span class="gs-input-ico" aria-hidden="true">${ICON.search}</span>
          <input type="search" id="globalSearchInput" class="gs-input" placeholder="H2SO4, серная кислота, энтальпия…" value="${escapeHtml(searchUi.query)}" autocomplete="off" autocorrect="off" autocapitalize="off" spellcheck="false" enterkeyhint="search" aria-label="Глобальный поиск" role="combobox" aria-expanded="true" aria-controls="gsResults" aria-autocomplete="list">
          <button type="button" class="gs-clear" id="gsClear" data-action="gs-clear" aria-label="Очистить запрос"${searchUi.query ? '' : ' hidden'}>${ICON.x}</button>
        </div>
        <div class="gs-meta" id="gsMeta" aria-live="polite">${searchMetaHtml()}</div>
        <div class="gs-results" id="gsResults" role="listbox" aria-label="Результаты поиска">${searchResultsHtml()}</div>
        <div class="gs-foot">
          <span class="gs-foot-hint"><kbd class="kbd">↑</kbd> <kbd class="kbd">↓</kbd> выбрать · <kbd class="kbd">Enter</kbd> открыть · <kbd class="kbd">Esc</kbd> закрыть</span>
          <span class="gs-foot-privacy">Поиск работает локально. В статистику уходят только длина запроса и число результатов — без текста запроса.</span>
        </div>
      </div>`;
  }

  function updateSearchActive() {
    const rows = document.querySelectorAll('#gsResults .gs-row');
    for (let i = 0; i < rows.length; i++) {
      const on = i === searchUi.activeIndex;
      rows[i].classList.toggle('is-active', on);
      rows[i].setAttribute('aria-selected', on ? 'true' : 'false');
    }
    const input = $('#globalSearchInput');
    if (input) {
      if (searchUi.activeIndex >= 0 && rows[searchUi.activeIndex]) input.setAttribute('aria-activedescendant', rows[searchUi.activeIndex].id);
      else input.removeAttribute('aria-activedescendant');
    }
    if (searchUi.activeIndex >= 0 && rows[searchUi.activeIndex] && typeof rows[searchUi.activeIndex].scrollIntoView === 'function') {
      try { rows[searchUi.activeIndex].scrollIntoView({ block: 'nearest' }); } catch (err) { /* ignore */ }
    }
  }

  function renderSearchDom() {
    const metaEl = $('#gsMeta');
    const resEl = $('#gsResults');
    const clearBtn = $('#gsClear');
    if (metaEl) metaEl.innerHTML = searchMetaHtml();
    if (resEl) resEl.innerHTML = searchResultsHtml();
    if (clearBtn) clearBtn.hidden = !searchUi.query;
    updateSearchActive();
  }

  function runGlobalSearch() {
    if (searchUi.timer) { clearTimeout(searchUi.timer); searchUi.timer = null; }
    const raw = String(searchUi.query || '');
    const trimmed = raw.trim();
    if (trimmed.length < 2) {
      searchUi.results = null;
      searchUi.flat = [];
      searchUi.activeIndex = -1;
      searchUi.lastTracked = '';
      renderSearchDom();
      return null;
    }
    const index = getGlobalSearchIndex();
    if (!index || !SEARCH) {
      searchUi.results = { total: 0, groups: [], flat: [], tooShort: false, norm: '' };
      searchUi.flat = [];
      searchUi.activeIndex = -1;
      renderSearchDom();
      trackGoal('global_search_performed', { query_length: trimmed.length, result_count: 0 });
      return searchUi.results;
    }
    const res = SEARCH.search(index, raw);
    searchUi.results = res;
    searchUi.flat = res.flat || [];
    searchUi.activeIndex = searchUi.flat.length ? 0 : -1;
    renderSearchDom();
    const norm = res.norm || trimmed.toLowerCase();
    if (searchUi.lastTracked !== norm) {
      searchUi.lastTracked = norm;
      trackGoal('global_search_performed', { query_length: trimmed.length, result_count: res.total });
    }
    return res;
  }

  function scheduleGlobalSearch() {
    if (searchUi.timer) clearTimeout(searchUi.timer);
    searchUi.timer = setTimeout(() => {
      searchUi.timer = null;
      runGlobalSearch();
    }, 280);
  }

  function moveSearchActive(delta) {
    const n = searchUi.flat.length;
    if (!n) return;
    let next = searchUi.activeIndex + delta;
    if (next < 0) next = delta > 0 ? 0 : n - 1;
    if (next >= n) next = delta > 0 ? 0 : n - 1;
    searchUi.activeIndex = next;
    updateSearchActive();
  }

  function clearGlobalSearch() {
    if (searchUi.timer) { clearTimeout(searchUi.timer); searchUi.timer = null; }
    searchUi.query = '';
    searchUi.results = null;
    searchUi.flat = [];
    searchUi.activeIndex = -1;
    searchUi.lastTracked = '';
    const inp = $('#globalSearchInput');
    if (inp) { inp.value = ''; try { inp.focus(); } catch (err) { /* ignore */ } }
    renderSearchDom();
  }

  function openGlobalSearch(prefill, opener) {
    if (!SEARCH) { showToast('Поиск не загрузился: проверьте search.js', 'warn'); return; }
    if (molarUi.mobileOpen) closeMolarMobile(false);
    if (searchUi.timer) { clearTimeout(searchUi.timer); searchUi.timer = null; }
    searchUi.query = typeof prefill === 'string' ? prefill : '';
    searchUi.results = null;
    searchUi.flat = [];
    searchUi.activeIndex = -1;
    searchUi.lastTracked = '';
    const button = $('#globalSearchBtn');
    openModal({ type: 'search' }, opener || button || document.activeElement);
    trackGoal('global_search_opened');
    if (String(searchUi.query).trim().length >= 2) runGlobalSearch();
  }

  function openSearchResultByIndex(i) {
    const rec = searchUi.flat[Number(i)];
    if (!rec) return;
    trackGoal('global_search_result_opened', { result_type: rec.type, result_id: rec.id });
    const q = String(searchUi.query || '').trim();
    let href = rec.href;
    if (q && (rec.type === 'summary' || rec.type === 'card')) {
      href += (href.indexOf('?') >= 0 ? '&' : '?') + 'q=' + encodeURIComponent(q);
    }
    if (searchUi.timer) { clearTimeout(searchUi.timer); searchUi.timer = null; }
    closeModal();
    if (String(location.hash || '') === href) applyRouteFromHash(true);
    else location.hash = href;
  }

  function trackCheatOpen(id) {
    const key = String(id || '');
    if (!key || cheatGoalSeen.has(key)) return;
    cheatGoalSeen.add(key);
    trackGoal('cheatsheet_opened', { topic_id: key });
  }

  function trackVisibleCheatsheets() {
    if (activeTab !== 'reference' || ui.reference.section !== 'cheatsheets' || ui.modal) return;
    const cards = document.querySelectorAll('#app .cheat-card[data-cheat-id]');
    if (!cards.length) return;
    const vh = window.innerHeight || document.documentElement.clientHeight || 0;
    for (const card of cards) {
      let r;
      try { r = card.getBoundingClientRect(); } catch (err) { continue; }
      if (r.width && r.height && r.bottom > 0 && r.top < vh) trackCheatOpen(card.dataset.cheatId);
    }
  }

  function scheduleCheatTracking() {
    if (cheatTrackTick) return;
    cheatTrackTick = setTimeout(() => {
      cheatTrackTick = null;
      trackVisibleCheatsheets();
    }, 120);
  }

  function findReferenceTarget(id) {
    const key = String(id || '');
    if (FORMULA_BY_ID.has(key)) return { type: 'formula', id: key, section: 'formulas', anchor: 'ref-formula-' + key };
    if (COMPOUND_BY_ID.has(key)) return { type: 'formula', id: key, section: 'formulas', anchor: 'ref-compound-' + key, subtype: 'compound' };
    if (REACTION_BY_ID.has(key)) return { type: 'reaction', id: key, section: 'reactions', anchor: 'ref-reaction-' + key };
    if (TERM_BY_ID.has(key)) return { type: 'term', id: key, section: 'terms', anchor: 'ref-term-' + key };
    if (CHEAT_BY_ID.has(key)) return { type: 'cheatsheet', id: key, section: 'cheatsheets', anchor: 'ref-cheat-' + key };
    return null;
  }

  function flashSearchTarget(el, ms) {
    if (!el) return;
    el.classList.add('is-search-target');
    if (el._searchFlashTimer) clearTimeout(el._searchFlashTimer);
    el._searchFlashTimer = setTimeout(() => {
      el.classList.remove('is-search-target');
      el._searchFlashTimer = null;
    }, typeof ms === 'number' ? ms : 2400);
  }

  function highlightSummaryRoute(r) {
    const root = $('#app .sum-wrap');
    if (!root) return;
    const hero = root.querySelector('.sum-hero') || root;
    flashSearchTarget(hero, 2600);
    const first = r.q ? root.querySelector('mark.sum-hit') : null;
    if (first) {
      try { scrollToSummaryEl(first, 'auto'); } catch (err) { /* ignore */ }
    } else {
      try { scrollToSummaryEl(hero, 'auto'); } catch (err) { /* ignore */ }
    }
  }

  function highlightCardRoute(r) {
    const panel = $('#app .card-panel');
    if (!panel) return;
    let first = null;
    if (r.q) {
      highlightTextIn(panel, r.q, 'search-hit', 60);
      first = panel.querySelector('mark.search-hit');
    }
    flashSearchTarget(panel, 2600);
    if (first) {
      try { first.scrollIntoView({ block: 'center' }); } catch (err) { try { first.scrollIntoView(); } catch (e2) { /* ignore */ } }
    } else {
      try { panel.scrollIntoView({ block: 'start' }); } catch (err) { try { panel.scrollIntoView(); } catch (e2) { /* ignore */ } }
    }
  }

  // ======================================================================
  // 6. Вкладка «Конспекты»
  // ======================================================================

  let summaryIndex = null;

  const GREEK_TEX = {
    alpha: 'α', beta: 'β', gamma: 'γ', Gamma: 'Γ', delta: 'δ', Delta: 'Δ',
    epsilon: 'ε', varepsilon: 'ε', zeta: 'ζ', eta: 'η', theta: 'θ', kappa: 'κ',
    lambda: 'λ', mu: 'μ', nu: 'ν', xi: 'ξ', pi: 'π', Pi: 'Π', rho: 'ρ',
    sigma: 'σ', Sigma: 'Σ', tau: 'τ', varphi: 'φ', phi: 'φ', Phi: 'Φ',
    chi: 'χ', psi: 'ψ', omega: 'ω', Omega: 'Ω',
  };

  function plainMathText(s) {
    return String(s == null ? '' : s)
      .replace(/\\([A-Za-z]+)/g, (m, name) => (GREEK_TEX[name] ? GREEK_TEX[name] : ' '))
      .replace(/[${}\\]/g, ' ')
      .replace(/\s+/g, ' ')
      .trim();
  }

  function plainFromMd(src) {
    let s = String(src == null ? '' : src);
    s = s.replace(mathRegex(), m => ' ' + plainMathText(m) + ' ');
    s = s.replace(/^#{1,6}\s+/gm, '');
    s = s.replace(/\*\*([^*\n]+?)\*\*/g, '$1');
    s = s.replace(/`([^`\n]+?)`/g, '$1');
    s = s.replace(/^\s*[-*]\s+/gm, '');
    s = s.replace(/^\s*\d+[.)]\s+/gm, '');
    s = s.replace(/\|/g, ' ');
    s = s.replace(/\s+/g, ' ').trim();
    return s;
  }

  function getSummaryIndex() {
    if (summaryIndex) return summaryIndex;
    const idx = [];
    const push = (topic, mode, badge, text) => {
      const plain = plainFromMd(text);
      if (!plain) return;
      idx.push({ topic, mode, badge, text: plain, norm: normText(plain) });
    };
    for (const t of TOPICS) {
      const sum = t.summary || {};
      push(t.name, 'full', 'Подробный · Конспект', sum.overview || '');
      if (typeof sum.simple_explanation === 'string' && sum.simple_explanation.trim()) {
        push(t.name, 'simple', 'Простыми словами', sum.simple_explanation);
      }
      const formulas = Array.isArray(sum.key_formulas) ? sum.key_formulas : [];
      if (formulas.length) {
        push(t.name, 'full', 'Формулы', formulas.map(f => plainMathText(f.formula || '') + ' ' + plainFromMd(f.meaning || '')).join(' · '));
      }
      const mistakes = Array.isArray(sum.common_mistakes) ? sum.common_mistakes : [];
      if (mistakes.length) {
        push(t.name, 'full', 'Ошибки', mistakes.map(m => plainFromMd(m)).join(' · '));
      }
    }
    summaryIndex = idx;
    return idx;
  }

  function countOccurrences(hay, needle) {
    if (!needle) return 0;
    let n = 0;
    let i = 0;
    while ((i = hay.indexOf(needle, i)) !== -1) {
      n++;
      i += needle.length;
    }
    return n;
  }

  function sumSearchState() {
    const raw = String(ui.summaries.query || '').trim();
    const q = normText(raw).trim();
    if (q.length < 2) return null;
    const index = getSummaryIndex();
    const matched = [];
    const topicsSet = new Set();
    let total = 0;
    for (const e of index) {
      const c = countOccurrences(e.norm, q);
      if (!c) continue;
      total += c;
      topicsSet.add(e.topic);
      matched.push(e);
    }
    return { raw, q, total, topics: topicsSet.size, matched };
  }

  function sumSnippetHtml(e, q) {
    const idx = e.norm.indexOf(q);
    if (idx === -1) return escapeHtml(e.text.slice(0, 120));
    const start = Math.max(0, idx - 45);
    const end = Math.min(e.text.length, idx + q.length + 45);
    return (start > 0 ? '…' : '') +
      escapeHtml(e.text.slice(start, idx)) +
      '<mark>' + escapeHtml(e.text.slice(idx, idx + q.length)) + '</mark>' +
      escapeHtml(e.text.slice(idx + q.length, end)) +
      (end < e.text.length ? '…' : '');
  }

  function sumResultsInner() {
    const st = sumSearchState();
    if (!st) return '';
    const groups = [];
    const byTopic = new Map();
    let shown = 0;
    for (const e of st.matched) {
      if (shown >= 30) break;
      let g = byTopic.get(e.topic);
      if (!g) {
        g = { topic: e.topic, rows: [] };
        byTopic.set(e.topic, g);
        groups.push(g);
      }
      if (g.rows.length >= 4) continue;
      g.rows.push(e);
      shown++;
    }
    const head = `<div class="sum-search-count">Найдено ${st.total} в ${st.topics} ${plural(st.topics, 'теме', 'темах', 'темах')}</div>`;
    if (!groups.length) {
      return head + `<div class="sum-search-empty"><p class="hint">Ничего не нашлось. Попробуй другое слово или формулировку.</p></div>`;
    }
    const body = groups.map(g => {
      const topicObj = topicMap.get(g.topic) || ensureTopic(g.topic);
      const rows = g.rows.map(e => `<button type="button" class="sum-search-row" data-action="sum-open-hit" data-topic="${escapeHtml(e.topic)}" data-mode="${e.mode}" data-query="${escapeHtml(st.raw)}">
        <span class="sum-search-badge">${escapeHtml(e.badge)}</span>
        <span class="sum-search-snippet">${sumSnippetHtml(e, st.q)}</span>
      </button>`).join('');
      return `<div class="sum-search-group">${topicChip(topicObj)}<div class="sum-search-rows">${rows}</div></div>`;
    }).join('');
    return head + body;
  }

  function updateSummarySearch() {
    const q = String(ui.summaries.query || '').trim();
    const active = q.length >= 2;
    const res = $('#sumResults');
    const list = $('#sumTopicList');
    const clearBtn = $('#sumSearchClear');
    if (res) {
      res.hidden = !active;
      res.innerHTML = active ? sumResultsInner() : '';
    }
    if (list) list.hidden = active;
    if (clearBtn) clearBtn.hidden = !ui.summaries.query;
  }

  function summaryScrollOffset() {
    const tabbar = document.querySelector('.tabbar');
    const tabH = tabbar ? tabbar.getBoundingClientRect().height : 48;
    const toc = document.querySelector('#app .sum-toc');
    if (!toc) return tabH + 12;
    return tabH + toc.getBoundingClientRect().height + 12;
  }

  function scrollToSummaryEl(el, behavior) {
    if (!el) return false;
    const rect = el.getBoundingClientRect();
    const top = Math.max(0, Math.round((window.scrollY || 0) + rect.top - summaryScrollOffset()));
    window.scrollTo({ top, behavior: behavior || 'auto' });
    return true;
  }

  function applySumHit(query, scroll) {
    const q = String(query || '').trim();
    if (q.length < 2) return false;
    const blocks = document.querySelectorAll('#app .sum-block');
    if (!blocks.length) return false;
    let left = 150;
    for (const block of blocks) {
      if (left <= 0) break;
      left -= highlightTextIn(block, q, 'sum-hit', left);
    }
    const first = document.querySelector('#app .sum-block .sum-hit');
    if (first && scroll !== false) {
      const reduce = !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
      scrollToSummaryEl(first, reduce ? 'auto' : 'smooth');
    }
    return !!(first && scroll !== false);
  }

  function renderSummaryList() {
    const readCount = TOPICS.filter(t => state.read[t.name]).length;
    const readPct = TOPICS.length ? Math.round((readCount / TOPICS.length) * 100) : 0;
    const q = String(ui.summaries.query || '').trim();
    const searching = q.length >= 2;
    const rows = TOPICS.map(t => {
      const st = topicStats(t);
      const sum = t.summary || {};
      const fCount = Array.isArray(sum.key_formulas) ? sum.key_formulas.length : 0;
      return `<button type="button" class="topic-row${st.read ? ' is-read' : ''}" data-action="open-summary" data-topic="${escapeHtml(t.name)}">
        ${topicBadge(t)}
        <span class="topic-row-main">
          <span class="topic-row-title">${escapeHtml(t.name)}</span>
          <span class="topic-row-meta">
            <span>${countWord(fCount, 'формула', 'формулы', 'формул')}</span>
            <span>${countWord(t.cards.length, 'карточка', 'карточки', 'карточек')}</span>
          </span>
        </span>
        <span class="read-pill${st.read ? ' is-read' : ''}">${st.read ? ICON.check + 'Прочитано' : 'Не прочитано'}</span>
      </button>`;
    }).join('');

    return `<div class="page">
      <div class="page-head">
        <span class="eyebrow">Теория</span>
        <h2 class="page-title">Конспекты</h2>
        <p class="page-sub">Все ${TOPICS.length} разделов курса: подробный сводный конспект или короткое объяснение простыми словами, ключевые формулы и типичные ошибки. Отмечай прочитанное и получай XP.</p>
      </div>
      <div class="read-summary">
        <span>Прочитано <b>${readCount}</b> из <b>${TOPICS.length}</b></span>
        <span class="progress-line"><i style="width:${readPct}%"></i></span>
        <b>${readPct}%</b>
      </div>
      <div class="search-wrap sum-search-wrap">
        <span class="search-ico">${ICON.search}</span>
        <input type="search" id="sumSearch" class="search-input" placeholder="Поиск по конспектам, формулам и ошибкам…" value="${escapeHtml(ui.summaries.query || '')}" autocomplete="off" enterkeyhint="search" aria-label="Поиск по конспектам">
        <button type="button" class="search-clear" id="sumSearchClear" data-action="sum-search-clear" aria-label="Очистить поиск"${ui.summaries.query ? '' : ' hidden'}>${ICON.x}</button>
      </div>
      <div class="search-global-row"><button type="button" class="search-global-link" data-action="global-search-open" data-prefill="1">${ICON.search}<span>Искать везде — по справочнику, конспектам и карточкам</span></button></div>
      <div id="sumResults" class="sum-search-results"${searching ? '' : ' hidden'}>${searching ? sumResultsInner() : ''}</div>
      <div class="topic-list" id="sumTopicList"${searching ? ' hidden' : ''}>${rows}</div>
    </div>`;
  }

  function videoBlockHtml(topicName) {
    const videos = Array.isArray(TOPIC_VIDEOS[topicName]) ? TOPIC_VIDEOS[topicName] : [];
    if (!videos.length) return '';
    const links = videos.map(v => {
      const label = v.title + ' — ' + v.meta + '. Открыть на teach-in.ru в новой вкладке';
      return `<a class="video-link" href="${escapeHtml(v.url)}" target="_blank" rel="noopener noreferrer" aria-label="${escapeHtml(label)}">
        <span class="video-link-icon" aria-hidden="true">${ICON.play}</span>
        <span class="video-link-main">
          <span class="video-link-title">${escapeHtml(v.title)}</span>
          <span class="video-link-meta">${escapeHtml(v.meta)}</span>
        </span>
        <span class="video-link-go" aria-hidden="true">${ICON.arrowRight}</span>
      </a>`;
    }).join('');
    return `<section class="panel sum-block video-block" aria-labelledby="sumVideoTitle">
      <div class="sum-block-head"><span class="num">Видео</span><h3 class="sum-block-title" id="sumVideoTitle">Полные лекции по теме</h3></div>
      <p class="hint video-hint">Открытые видеолекции МГУ на <a href="https://teach-in.ru/" target="_blank" rel="noopener noreferrer">teach-in.ru</a> — если хочется послушать тему целиком.</p>
      <div class="video-list">${links}</div>
    </section>`;
  }

  function renderSummaryDetail(topicName) {
    const t = topicMap.get(topicName);
    if (!t) { ui.summaries.view = 'list'; return renderSummaryList(); }
    const st = topicStats(t);
    const sum = t.summary || {};
    const formulas = Array.isArray(sum.key_formulas) ? sum.key_formulas : [];
    const mistakes = Array.isArray(sum.common_mistakes) ? sum.common_mistakes : [];

    const simpleText = typeof sum.simple_explanation === 'string' ? sum.simple_explanation.trim() : '';
    const hasSimple = !!simpleText;
    const simpleMode = hasSimple && !!ui.summaries.simple;
    const fullHeadings = [];
    const simpleHeadings = [];
    const overviewHtml = mdToHtml(sum.overview || 'Конспект для этого раздела пока не добавлен.', fullHeadings);
    const simpleHtml = mdToHtml(simpleText, simpleHeadings);
    const activeHeadings = simpleMode ? simpleHeadings : fullHeadings;
    const tocHtml = activeHeadings.length ? `<details class="panel sum-toc"${ui.summaries.tocOpen ? ' open' : ''}>
        <summary class="sum-toc-sum">Оглавление · ${countWord(activeHeadings.length, 'раздел', 'раздела', 'разделов')}</summary>
        <div class="sum-toc-list">${activeHeadings.map(h => `<button type="button" class="sum-toc-item${h.level === 4 ? ' is-sub' : ''}" data-action="sum-goto" data-anchor="${h.id}">${h.html}</button>`).join('')}</div>
      </details>` : '';
    const modeSegHtml = hasSimple ? `<div class="seg sum-mode" role="group" aria-label="Формат изложения">
        <button type="button" class="seg-btn${simpleMode ? '' : ' is-active'}" data-action="summary-mode" data-mode="full" aria-pressed="${!simpleMode}">${ICON.book}<span>Подробный конспект</span></button>
        <button type="button" class="seg-btn${simpleMode ? ' is-active' : ''}" data-action="summary-mode" data-mode="simple" aria-pressed="${simpleMode}">${ICON.sparkle}<span>Простыми словами</span></button>
      </div>` : '';
    const summaryBodyHtml = simpleMode
      ? `<div class="simple-box">
          <div class="simple-lead">${ICON.sparkle}<span>Короткое объяснение простыми словами: только суть и аналогии, без выкладок — чтобы сначала понять идею, а потом перейти к подробному конспекту.</span></div>
          <div class="prose simple-prose">${simpleHtml}</div>
        </div>`
      : `<div class="prose">${overviewHtml}</div>`;
    const formulasHtml = formulas.map(f => {
      const raw = String(f.formula == null ? '' : f.formula).trim();
      let tex = raw;
      if (!tex.startsWith('$$') && tex.startsWith('$') && tex.endsWith('$') && tex.length > 2) {
        const inner = tex.slice(1, -1);
        if (inner.indexOf('$') === -1) tex = '$$' + inner + '$$';
      }
      return `<div class="formula-card">
        <div class="formula-box">${inlineMd(tex)}</div>
        ${f.meaning ? `<p class="formula-meaning">${inlineMd(f.meaning)}</p>` : ''}
      </div>`;
    }).join('');
    const mistakesHtml = mistakes.map(m => `<li>${inlineMd(m)}</li>`).join('');

    const practiceRow = `<div class="cta-row">
      <button type="button" class="btn btn-soft" data-action="practice-quiz" data-topic="${escapeHtml(t.name)}">${ICON.target}<span>Квиз по теме</span></button>
      <button type="button" class="btn btn-ghost" data-action="practice-cards" data-topic="${escapeHtml(t.name)}">${ICON.cards}<span>Карточки темы</span></button>
    </div>`;

    const ctaHtml = st.read
      ? `<div class="cta-done">${ICON.circleCheck}<span>Тема прочитана<small>+${XP.read} XP уже начислены — переходи к практике</small></span></div>${practiceRow}`
      : `<button type="button" class="btn btn-primary btn-block" data-action="mark-read" data-topic="${escapeHtml(t.name)}">${ICON.check}<span>Отметить тему прочитанной · +${XP.read} XP</span></button>${practiceRow}`;

    return `<div class="page sum-wrap">
      <div class="sum-top">
        <button type="button" class="back-btn" data-action="back-summaries">${ICON.arrowLeft}<span>Все разделы</span></button>
        <span class="read-pill${st.read ? ' is-read' : ''}">${st.read ? ICON.check + 'Прочитано' : 'Не прочитано'}</span>
      </div>
      <div class="sum-hero">
        ${topicBadge(t, 'lg')}
        <div style="min-width:0">
          <h2 class="sum-title">${escapeHtml(t.name)}</h2>
          <div class="sum-meta">
            <span class="stat-chip"><b>${formulas.length}</b>&nbsp;формул</span>
            <span class="stat-chip"><b>${t.cards.length}</b>&nbsp;карточек</span>
            <span class="stat-chip"><b>${t.questions.length}</b>&nbsp;вопросов квиза</span>
          </div>
        </div>
      </div>
      ${tocHtml}
      ${videoBlockHtml(t.name)}

      <section class="panel sum-block">
        <div class="sum-block-head"><span class="num">01</span><h3 class="sum-block-title">Сводный конспект</h3></div>
        ${modeSegHtml}
        ${summaryBodyHtml}
      </section>

      <section class="panel sum-block">
        <div class="sum-block-head"><span class="num">02</span><h3 class="sum-block-title">Ключевые формулы</h3></div>
        ${formulasHtml ? `<div class="formula-grid">${formulasHtml}</div>` : '<p class="hint">Формулы для этого раздела не указаны.</p>'}
      </section>

      <section class="panel sum-block">
        <div class="sum-block-head"><span class="num">03</span><h3 class="sum-block-title">Типичные ошибки</h3></div>
        ${mistakesHtml ? `<div class="mistakes-box"><ol class="mistakes-list">${mistakesHtml}</ol></div>` : '<p class="hint">Список ошибок пока пуст.</p>'}
      </section>

      <section class="panel cta-panel">${ctaHtml}</section>
    </div>`;
  }

  function renderSummaries() {
    if (ui.summaries.view === 'detail' && ui.summaries.topic) return renderSummaryDetail(ui.summaries.topic);
    return renderSummaryList();
  }

  function markTopicRead(topicName) {
    if (!topicName || state.read[topicName]) return;
    state.read[topicName] = 1;
    saveState();
    addXp(XP.read);
    showToast(`+${XP.read} XP · Тема отмечена прочитанной`, 'xp');
    render({ keepScroll: true });
  }

  // ======================================================================
  // 7. Вкладка «Карточки»
  // ======================================================================

  function ticketHaystack(t) {
    if (!t._hay) {
      const info = cardInfo(t);
      t._hay = normText([
        t.title, t.topic, info.base, info.label, t.simple_explanation, t.clean_notes, t.fixed_typos || '',
        (t.lecturer_traps || []).join(' '), t.text,
      ].join(' '));
    }
    return t._hay;
  }

  function getBaseCardFilter() {
    const q = normText(ui.cards.query).trim();
    const tokens = q ? q.split(' ').filter(Boolean) : [];
    const topic = ui.cards.topic;
    const ticket = String(ui.cards.ticket == null ? 'all' : ui.cards.ticket);
    const out = [];
    for (const t of TICKETS) {
      if (topic !== 'all' && t.topic !== topic) continue;
      if (ticket !== 'all' && String(cardInfo(t).ticket) !== ticket) continue;
      if (tokens.length) {
        const hay = ticketHaystack(t);
        if (!tokens.every(tok => hay.includes(tok))) continue;
      }
      out.push(t);
    }
    return sortCardsByTicket(out);
  }

  function filterByStatus(list, status) {
    if (status === 'all') return list;
    if (status === 'repeat') return list.filter(t => state.cards[t.file] === 'repeat');
    if (status === 'know') return list.filter(t => state.cards[t.file] === 'know');
    return list;
  }

  function getFilteredTickets() {
    return filterByStatus(getBaseCardFilter(), ui.cards.status);
  }

  function cardStatus(t) {
    const st = state.cards[t.file] || 'new';
    return {
      key: st,
      label: st === 'know' ? 'Изучено' : (st === 'repeat' ? 'На повторение' : 'Новое'),
    };
  }

  const TITLE_PREFIX_RE = /^(?:Билет|Вопрос)\s*№?\s*\d+\s*[.)]?\s*/i;

  function cardTitleParts(t) {
    const raw = String(t && t.title ? t.title : '').trim();
    const stripped = raw.replace(TITLE_PREFIX_RE, '');
    const m = /^(.{10,}?)\.\s+(?=[А-ЯЁA-Z0-9])/.exec(stripped);
    if (m) return { head: m[1], rest: stripped.slice(m[0].length) };
    return { head: stripped, rest: '' };
  }

  function notesBody(t) {
    let src = String(t && t.clean_notes ? t.clean_notes : '');
    src = src.replace(/^\s*#\s+[^\n]*\n?/, '');
    src = src.replace(/^\s*\d{1,2}\s+[а-яё]+\s+\d{4}\s*г\.?\s*\d{1,2}:\d{2}\s*\n?/i, '');
    return src;
  }

  function ticketNoLabel(info) {
    if (!info || !info.ticket) return 'Карточка';
    return info.kind + ' №' + info.ticket + (info.parts > 1 ? ' · ч. ' + (info.part + 1) : '');
  }

  function statusCounts(base) {
    const counts = { all: base.length, repeat: 0, know: 0 };
    for (const t of base) {
      const s = state.cards[t.file];
      if (s === 'repeat') counts.repeat++;
      else if (s === 'know') counts.know++;
    }
    return counts;
  }

  function segButtonsHtml(counts) {
    const items = [
      { key: 'all', label: 'Все', count: counts.all },
      { key: 'repeat', label: 'На повторение', count: counts.repeat },
      { key: 'know', label: 'Изучено', count: counts.know },
    ];
    return items.map(it =>
      `<button type="button" class="seg-btn${ui.cards.status === it.key ? ' is-active' : ''}" data-action="cards-status" data-status="${it.key}" aria-pressed="${ui.cards.status === it.key}">
        <span>${it.label}</span><span class="seg-count">${it.count}</span>
      </button>`
    ).join('');
  }

  function ticketChipHtml(t) {
    const info = cardInfo(t);
    const cls = info.kind === 'Вопрос' ? ' is-question' : '';
    return `<span class="ticket-chip${cls}">${ICON.keep}<span>${escapeHtml(info.label)}</span></span>`;
  }

  function ticketRangeLabel(tickets) {
    const runs = [];
    for (const x of tickets) {
      const last = runs[runs.length - 1];
      if (last && last.kind === x.kind && x.ticket === last.to + 1) last.to = x.ticket;
      else runs.push({ kind: x.kind, from: x.ticket, to: x.ticket });
    }
    const forms = { 'Билет': ['Билет', 'Билеты'], 'Вопрос': ['Вопрос', 'Вопросы'] };
    return runs.map(r => {
      const words = forms[r.kind] || [r.kind, r.kind];
      if (r.from === r.to) return words[0] + ' ' + r.from;
      return words[1] + ' ' + r.from + '–' + r.to;
    }).join(' · ');
  }

  function cardsGroupHeadHtml(topicName, cards) {
    const topicObj = topicMap.get(topicName) || ensureTopic(topicName);
    const seen = new Set();
    const tickets = [];
    for (const c of cards) {
      const info = cardInfo(c);
      if (!info.ticket || seen.has(info.ticket)) continue;
      seen.add(info.ticket);
      tickets.push({ ticket: info.ticket, kind: info.kind });
    }
    tickets.sort((a, b) => a.ticket - b.ticket);
    const range = ticketRangeLabel(tickets);
    return `<div class="cards-group-head">
      ${topicChip(topicObj)}
      <span class="cards-group-meta">${countWord(cards.length, 'карточка', 'карточки', 'карточек')}${range ? ' · ' + escapeHtml(range) : ''}</span>
    </div>`;
  }

  function groupCardsByTopic(list) {
    const out = [];
    for (const t of list) {
      const last = out[out.length - 1];
      if (last && last.topic === t.topic) last.cards.push(t);
      else out.push({ topic: t.topic, cards: [t] });
    }
    return out;
  }

  function ticketSelectHtml() {
    const topic = ui.cards.topic;
    const groups = TICKET_GROUPS
      .filter(g => topic === 'all' || g.topic === topic)
      .slice()
      .sort((a, b) => a.ticket - b.ticket);
    const totalCards = groups.reduce((n, g) => n + g.cards.length, 0);
    const parts = [`<option value="all">Все билеты и вопросы (${totalCards})</option>`];
    for (const g of groups) {
      const value = String(g.ticket);
      const sel = String(ui.cards.ticket) === value ? ' selected' : '';
      parts.push(`<option value="${value}"${sel}>${escapeHtml(g.base)} · ${countWord(g.cards.length, 'карточка', 'карточки', 'карточек')}</option>`);
    }
    return parts.join('');
  }

  function cardTileHtml(t) {
    const st = cardStatus(t);
    const snippet = String(t.simple_explanation || t.clean_notes || '').replace(/\s+/g, ' ').trim();
    const trapsCount = Array.isArray(t.lecturer_traps) ? t.lecturer_traps.length : 0;
    return `<button type="button" class="tcard" data-action="open-card" data-file="${escapeHtml(t.file)}">
      <span class="tcard-top">${ticketChipHtml(t)}<span class="status-badge is-${st.key}">${st.label}</span></span>
      <span class="tcard-title">${inlineMd(cardTitleParts(t).head)}</span>
      <span class="tcard-snippet">${inlineMd(snippet)}</span>
      <span class="tcard-foot">
        <span>${trapsCount ? countWord(trapsCount, 'вопрос', 'вопроса', 'вопросов') + ' самопроверки' : 'Карточка-конспект'}</span>
        <span class="tcard-go">Открыть ${ICON.arrowRight}</span>
      </span>
    </button>`;
  }

  function cardsResultsInner() {
    const list = getFilteredTickets();
    const active = ui.cards.query.trim() || ui.cards.topic !== 'all' || ui.cards.status !== 'all' || ui.cards.ticket !== 'all';
    const meta = `<div class="results-meta">
      <span>${list.length ? 'Найдено: ' + countWord(list.length, 'карточка', 'карточки', 'карточек') : 'Ничего не найдено'}</span>
      ${active ? '<button type="button" class="link-btn" data-action="cards-reset">Сбросить фильтры</button>' : ''}
    </div>`;
    if (!list.length) {
      return meta + `<div class="empty-state">
        ${ICON.search}
        <div class="empty-title">Карточки не нашлись</div>
        <p class="hint">Попробуй изменить запрос или сбросить фильтры — в колоде ${TICKETS.length} карточек по всем темам и билетам.</p>
        <button type="button" class="btn btn-soft btn-sm" data-action="cards-reset">Сбросить фильтры</button>
      </div>`;
    }
    const groupsHtml = groupCardsByTopic(list).map(g => `<div class="cards-group">
      ${cardsGroupHeadHtml(g.topic, g.cards)}
      <div class="cards-grid">${g.cards.map(cardTileHtml).join('')}</div>
    </div>`).join('');
    return meta + groupsHtml;
  }

  function ticketEntryExtraHtml() {
    if (ui.cards.ticket === 'all') return '';
    const g = TICKET_GROUPS.find(x => String(x.ticket) === String(ui.cards.ticket));
    if (!g) return '';
    return `<div class="tk-entry-ticket"><button type="button" class="btn btn-primary tk-entry-btn" data-action="ticket-start">${ICON.bolt}<span>Пройти „${escapeHtml(g.base)}“</span></button></div>`;
  }

  function syncTicketEntry() {
    if (activeTab !== 'cards' || ui.cards.view !== 'list') return;
    const entry = document.querySelector('#app .tk-entry');
    if (!entry) return;
    const old = entry.querySelector('.tk-entry-ticket');
    if (old) old.remove();
    const extra = ticketEntryExtraHtml();
    if (extra) entry.insertAdjacentHTML('beforeend', extra);
  }

  function renderCardsList() {
    const base = getBaseCardFilter();
    const counts = statusCounts(base);
    const topicOpts = [`<option value="all">Все темы (${TICKETS.length})</option>`]
      .concat(TOPICS.map(t => `<option value="${escapeHtml(t.name)}"${ui.cards.topic === t.name ? ' selected' : ''}>${escapeHtml(t.short)} (${t.cards.length})</option>`))
      .join('');
    const ticketStartHtml = ticketEntryExtraHtml();

    return `<div class="page">
      <div class="page-head">
        <span class="eyebrow">Билеты</span>
        <h2 class="page-title">Карточки</h2>
        <p class="page-sub">${TICKETS.length} карточек по реальным скриншотам конспектов разложены по темам и ${TICKET_GROUPS.length} билетам и вопросам: самопроверка, подробный разбор, исправленные ошибки и оригинал.</p>
      </div>

      <div class="filter-panel">
        <div class="search-wrap">
          <span class="search-ico">${ICON.search}</span>
          <input type="search" id="cardsSearch" class="search-input" placeholder="Поиск по тексту, формулам, терминам…" value="${escapeHtml(ui.cards.query)}" autocomplete="off" enterkeyhint="search" aria-label="Поиск по карточкам">
          <button type="button" class="search-clear" id="cardsSearchClear" data-action="cards-clear" aria-label="Очистить поиск"${ui.cards.query ? '' : ' hidden'}>${ICON.x}</button>
        </div>
        <div class="search-global-row"><button type="button" class="search-global-link" data-action="global-search-open" data-prefill="1">${ICON.search}<span>Искать везде — по справочнику, конспектам и карточкам</span></button></div>
        <div class="filter-row">
          <div class="select-wrap">
            <select id="cardsTopic" class="select" aria-label="Фильтр по теме">${topicOpts}</select>
          </div>
          <div class="select-wrap">
            <select id="cardsTicket" class="select" aria-label="Фильтр по билету или вопросу">${ticketSelectHtml()}</select>
          </div>
        </div>
        <div class="seg" id="cardsStatusSeg" role="group" aria-label="Фильтр по статусу">${segButtonsHtml(counts)}</div>
      </div>

      <div class="tk-entry">
        <div class="tk-entry-row">
          <button type="button" class="btn btn-soft tk-entry-btn" data-action="ticket-random">${ICON.bolt}<span>Случайный билет</span></button>
          <button type="button" class="btn btn-soft tk-entry-btn" data-action="tickets-open">${ICON.list}<span>Все билеты и вопросы (${TICKET_GROUPS.length})</span></button>
        </div>
        ${ticketStartHtml}
      </div>

      <div id="cardsResults">${cardsResultsInner()}</div>
    </div>`;
  }

  function updateCardsResults() {
    const base = getBaseCardFilter();
    const counts = statusCounts(base);
    const seg = $('#cardsStatusSeg');
    if (seg) seg.innerHTML = segButtonsHtml(counts);
    const ticketSel = $('#cardsTicket');
    if (ticketSel) ticketSel.innerHTML = ticketSelectHtml();
    const res = $('#cardsResults');
    if (res) {
      res.innerHTML = cardsResultsInner();
      renderMath(res);
    }
    const clearBtn = $('#cardsSearchClear');
    if (clearBtn) clearBtn.hidden = !ui.cards.query;
  }

  function openCard(file) {
    const list = getFilteredTickets();
    const queue = list.map(t => t.file);
    let pos = queue.indexOf(file);
    if (pos === -1) {
      queue.unshift(file);
      pos = 0;
    }
    ui.cards.view = 'study';
    ui.cards.queue = queue;
    ui.cards.pos = pos;
    ui.cards.revealed = false;
    ui.cards.pass = { know: 0, repeat: 0 };
    ui.cards.listScroll = window.scrollY || 0;
    render();
  }

  function cardBodyHtml(t, revealed) {
    const traps = Array.isArray(t.lecturer_traps) ? t.lecturer_traps : [];
    const trapsHtml = traps.map(x => `<li>${inlineMd(x)}</li>`).join('');
    const trapsBlock = trapsHtml
      ? `<section class="block"><h3 class="block-label">Что спросит Альмяшева (ловушки):</h3><ol class="traps">${trapsHtml}</ol></section>`
      : '';

    if (revealed) {
      const typosText = t.fixed_typos ? String(t.fixed_typos).trim() : '';
      let typoBlock;
      if (typosText) {
        const items = splitOutsideMath(typosText, ';');
        typoBlock = `<div class="typo-callout">
          <div class="typo-head"><span class="typo-ico">${ICON.alert}</span><span class="typo-title">Исправлена ошибка конспекта</span></div>
          ${items.length > 1
            ? `<ul class="typo-list">${items.map(x => `<li>${inlineMd(x)}</li>`).join('')}</ul>`
            : `<p class="typo-text">${inlineMd(items[0] || '')}</p>`}
        </div>`;
      } else {
        typoBlock = `<div class="typo-callout is-clean">
          <div class="typo-head"><span class="typo-ico">${ICON.check}</span><span class="typo-title">Исходник без ошибок</span></div>
          <p class="typo-text">Опечаток и фактических ошибок в исходном скриншоте не найдено.</p>
        </div>`;
      }
      const shortAnswer = typeof t.short_answer === 'string' ? t.short_answer.trim() : '';
      const shortAnswerBlock = shortAnswer
        ? `<section class="short-answer">
            <h3 class="short-answer-label">Краткий ответ</h3>
            <p class="short-answer-text">${inlineMd(shortAnswer)}</p>
          </section>`
        : '';
      return `<div class="card-body reveal">
        ${shortAnswerBlock}
        <div class="prose">${mdToHtml(notesBody(t))}</div>
        ${typoBlock}
        <section class="block">
          <h3 class="block-label">Суть на пальцах:</h3>
          <div class="prose">${mdToHtml(t.simple_explanation || '')}</div>
        </section>
        ${trapsBlock}
        <details class="raw-details">
          <summary>Исходный текст со скрина (OCR)</summary>
          <div class="prose prose-raw">${mdToHtml(t.text || '')}</div>
        </details>
        <div class="reveal-foot"><button type="button" class="link-btn" data-action="card-hide" aria-keyshortcuts="Space Enter">Свернуть разбор и проверить себя ещё раз</button></div>
      </div>`;
    }
    return `<div class="card-body">
        ${trapsBlock}
        <button type="button" class="btn btn-primary btn-block" data-action="card-reveal" aria-keyshortcuts="Space Enter">${ICON.eye}<span>Показать разбор</span></button>
        <p class="hint hint-center">Разбор скрыт. Сначала вспомни ответ, потом открой его и сверься.</p>
      </div>`;
  }

  function renderCardStudy() {
    const queue = ui.cards.queue || [];
    if (!queue.length) { ui.cards.view = 'list'; return renderCardsList(); }
    const pos = Math.min(Math.max(0, ui.cards.pos), queue.length - 1);
    const file = queue[pos];
    const t = TICKET_BY_FILE.get(file);
    if (!t) { ui.cards.view = 'list'; return renderCardsList(); }
    const topic = topicMap.get(t.topic) || ensureTopic(t.topic);
    const info = cardInfo(t);
    const title = cardTitleParts(t);
    const revealed = !!ui.cards.revealed;
    const counter = (pos + 1) + ' из ' + queue.length;
    const topicNo = String(Math.min(topicPos(t.topic) + 1, 99)).padStart(2, '0');
    const bodyHtml = cardBodyHtml(t, revealed);

    return `<div class="page study-wrap">
      <div class="study-back">
        <button type="button" class="back-btn" data-action="cards-back">${ICON.arrowLeft}<span>К карточкам</span></button>
      </div>
      <div class="study-top">
        <span class="study-meta"><b>${escapeHtml(ticketNoLabel(info))}</b><i>//</i><span>Карточка ${counter}</span></span>
        <span class="study-topic">${escapeHtml(topic.short)}</span>
      </div>
      <p class="hot-hint"><span><kbd class="kbd">←</kbd><kbd class="kbd">→</kbd> листать</span><span><kbd class="kbd">Space</kbd> разбор</span><span><kbd class="kbd">K</kbd> знаю</span><span><kbd class="kbd">R</kbd> повторить</span><span><kbd class="kbd">Esc</kbd> назад</span></p>

      <article class="card-panel">
        <span class="tag">[${topicNo} / ${escapeHtml(topic.short)}]</span>
        <h2 class="card-title">${inlineMd(title.head)}</h2>
        ${title.rest ? `<p class="card-sub">${inlineMd(title.rest)}</p>` : ''}
        ${bodyHtml}
        <div class="card-actions">
          <button type="button" class="btn btn-ok" data-action="card-know" aria-keyshortcuts="K"><span>Знаю (+${XP.card} XP)</span></button>
          <button type="button" class="btn btn-warn" data-action="card-repeat" aria-keyshortcuts="R"><span>Повторить</span></button>
          <button type="button" class="btn btn-mono" data-action="open-image" data-file="${escapeHtml(t.file)}"><span>[ Оригинал скрина ]</span></button>
        </div>
      </article>

      <div class="swipe-hint"><span>← Свайп вправо — назад</span><span>Свайп влево — вперёд →</span></div>

      <nav class="card-nav" aria-label="Навигация по карточкам">
        <button type="button" class="nav-btn" data-action="card-prev" aria-keyshortcuts="ArrowLeft"${pos <= 0 ? ' disabled' : ''}>${ICON.arrowLeft}<span>Предыдущая</span></button>
        <span class="counter">${counter}</span>
        <button type="button" class="nav-btn" data-action="card-next" aria-keyshortcuts="ArrowRight"${pos >= queue.length - 1 ? ' disabled' : ''}><span>Следующая</span>${ICON.arrowRight}</button>
      </nav>
    </div>`;
  }

  function renderCardsDone() {
    const pass = ui.cards.pass || { know: 0, repeat: 0 };
    const total = pass.know + pass.repeat;
    return `<div class="page study-wrap">
      <div class="done-panel panel">
        <div class="done-ico">${ICON.circleCheck}</div>
        <h2 class="done-title">Колода пройдена!</h2>
        <p class="done-sub">${total ? 'Ты разобрал ' + countWord(total, 'карточку', 'карточки', 'карточек') + ' из этой выборки.' : 'В выборке не было карточек.'}</p>
        <div class="done-stats">
          <span class="stat-chip">Знаю: <b>${pass.know}</b></span>
          <span class="stat-chip">Повторить: <b>${pass.repeat}</b></span>
        </div>
        <div class="done-actions">
          <button type="button" class="btn btn-primary" data-action="cards-back">${ICON.list}<span>К списку карточек</span></button>
          <button type="button" class="btn btn-ghost" data-action="card-restart">${ICON.refresh}<span>Пройти колоду заново</span></button>
        </div>
      </div>
    </div>`;
  }

  // ---------- Билеты целиком ----------

  let ticketTimerId = null;

  function stopTicketTimer() {
    if (ticketTimerId) {
      clearInterval(ticketTimerId);
      ticketTimerId = null;
    }
  }

  function fmtClock(sec) {
    const s = Math.max(0, Math.floor(Number(sec) || 0));
    const m = Math.floor(s / 60);
    const r = s % 60;
    return (m < 10 ? '0' : '') + m + ':' + (r < 10 ? '0' : '') + r;
  }

  function ticketGroup(ticket) {
    const num = Number(ticket);
    if (!Number.isFinite(num)) return null;
    return TICKET_GROUPS.find(g => g.ticket === num) || null;
  }

  function ticketElapsed() {
    const tr = ui.cards.ticketRun;
    if (!tr) return 0;
    if (tr.finished) return tr.seconds || 0;
    return Math.max(0, Math.floor((Date.now() - tr.startedAt) / 1000));
  }

  function updateTicketTimerEl() {
    const el = $('#ticketTimer');
    if (el) el.textContent = fmtClock(ticketElapsed());
  }

  function startTicketTimer() {
    stopTicketTimer();
    ticketTimerId = setInterval(() => { updateTicketTimerEl(); }, 500);
    updateTicketTimerEl();
  }

  function openTicketsList() {
    stopTicketTimer();
    ui.cards.view = 'tickets';
    ui.cards.revealed = false;
    render();
    window.scrollTo(0, 0);
  }

  function startTicket(ticket) {
    const g = ticketGroup(ticket);
    if (!g || !g.cards.length) { showToast('Билет не найден'); return; }
    stopTicketTimer();
    ui.cards.ticketRun = {
      ticket: g.ticket,
      queue: g.cards.map(c => c.file),
      pos: 0,
      revealed: false,
      marks: {},
      startedAt: Date.now(),
      seconds: 0,
      finished: false,
    };
    ui.cards.view = 'ticket-study';
    render();
    startTicketTimer();
  }

  function startRandomTicket() {
    if (!TICKET_GROUPS.length) { showToast('Билеты не найдены'); return; }
    const g = TICKET_GROUPS[Math.floor(Math.random() * TICKET_GROUPS.length)];
    startTicket(g.ticket);
  }

  function ticketGo(delta) {
    const tr = ui.cards.ticketRun;
    if (!tr || !tr.queue.length) return;
    const next = tr.pos + delta;
    if (next < 0 || next >= tr.queue.length) return;
    tr.pos = next;
    tr.revealed = false;
    render();
    window.scrollTo(0, 0);
  }

  function markTicketCard(status) {
    const tr = ui.cards.ticketRun;
    if (!tr || tr.finished) return;
    const file = tr.queue[tr.pos];
    if (!file) return;
    state.cards[file] = status;
    let xpGain = 0;
    if (status === 'know' && !state.cardXp[file]) {
      state.cardXp[file] = 1;
      xpGain = XP.card;
    }
    saveState();
    tr.marks[file] = status;
    if (xpGain) addXp(xpGain);
    else updateHeader();
    if (status === 'know') showToast(xpGain ? `+${xpGain} XP · Карточка изучена` : 'Карточка изучена', xpGain ? 'xp' : 'ok');
    else showToast('Отмечено: повторить позже');
    const marked = tr.queue.filter(f => !!tr.marks[f]).length;
    if (marked >= tr.queue.length) {
      finishTicket();
      return;
    }
    for (let i = 1; i <= tr.queue.length; i++) {
      const idx = (tr.pos + i) % tr.queue.length;
      if (!tr.marks[tr.queue[idx]]) { tr.pos = idx; break; }
    }
    tr.revealed = false;
    render();
    window.scrollTo(0, 0);
  }

  function finishTicket() {
    const tr = ui.cards.ticketRun;
    if (!tr) return;
    stopTicketTimer();
    const total = tr.queue.length;
    let known = 0;
    let repeat = 0;
    for (const f of tr.queue) {
      const status = tr.marks[f] || state.cards[f] || 'new';
      if (status === 'know') known++;
      else if (status === 'repeat') repeat++;
    }
    tr.finished = true;
    tr.seconds = Math.max(0, Math.floor((Date.now() - tr.startedAt) / 1000));
    const key = String(tr.ticket);
    const prev = state.ticketRuns[key];
    state.ticketRuns[key] = {
      attempts: (prev ? prev.attempts : 0) + 1,
      bestKnown: Math.max(prev ? prev.bestKnown : 0, known),
      total,
      lastSeconds: tr.seconds,
      lastAt: Date.now(),
    };
    saveState();
    ui.cards.view = 'ticket-done';
    render();
    window.scrollTo(0, 0);
  }

  function renderTicketsList() {
    const sorted = TICKET_GROUPS.slice().sort((a, b) => a.ticket - b.ticket);
    const rows = sorted.map(g => {
      let known = 0;
      for (const c of g.cards) if (state.cards[c.file] === 'know') known++;
      const run = state.ticketRuns[String(g.ticket)];
      const cls = g.kind === 'Вопрос' ? ' is-question' : '';
      const topicObj = topicMap.get(g.topic) || ensureTopic(g.topic);
      const runHtml = run
        ? `<b>${run.bestKnown}/${run.total}</b>лучшее · ${fmtClock(run.lastSeconds)} · попыток ${run.attempts}`
        : `<b>${known}/${g.cards.length}</b>изучено · не пройден`;
      return `<button type="button" class="tk-row" data-action="ticket-open" data-ticket="${g.ticket}">
        <span class="ticket-chip${cls}">${ICON.keep}<span>${escapeHtml(g.base)}</span></span>
        <span class="tk-row-main">
          <span class="tk-row-title">${countWord(g.cards.length, 'карточка', 'карточки', 'карточек')}</span>
          <span class="tk-row-meta"><span>${escapeHtml(topicObj.short)}</span><span>Изучено ${known} из ${g.cards.length}</span>${run ? `<span>результат: ${run.bestKnown}/${run.total}</span><span>время: ${fmtClock(run.lastSeconds)}</span>` : '<span>ещё не пройден</span>'}</span>
        </span>
        <span class="tk-row-side">${runHtml}</span>
      </button>`;
    }).join('');
    return `<div class="page">
      <div class="study-back">
        <button type="button" class="back-btn" data-action="cards-back">${ICON.arrowLeft}<span>К карточкам</span></button>
      </div>
      <div class="page-head">
        <span class="eyebrow">Билеты</span>
        <h2 class="page-title">Все билеты и вопросы</h2>
        <p class="page-sub">${TICKET_GROUPS.length} групп по порядку: от билета 1 до последнего вопроса — пройди билет целиком, отметь карточки и посмотри время и результат.</p>
      </div>
      <div class="tk-entry">
        <div class="tk-entry-row">
          <button type="button" class="btn btn-soft tk-entry-btn" data-action="ticket-random">${ICON.bolt}<span>Случайный билет</span></button>
        </div>
      </div>
      <div class="tk-list">${rows}</div>
    </div>`;
  }

  function renderTicketStudy() {
    const tr = ui.cards.ticketRun;
    if (!tr) { ui.cards.view = 'list'; return renderCardsList(); }
    const g = ticketGroup(tr.ticket);
    const queue = tr.queue || [];
    if (!g || !queue.length) { ui.cards.view = 'list'; return renderCardsList(); }
    const pos = Math.min(Math.max(0, tr.pos), queue.length - 1);
    const file = queue[pos];
    const t = TICKET_BY_FILE.get(file);
    if (!t) { ui.cards.view = 'list'; return renderCardsList(); }
    const topic = topicMap.get(t.topic) || ensureTopic(t.topic);
    const title = cardTitleParts(t);
    const revealed = !!tr.revealed;
    const topicNo = String(Math.min(topicPos(t.topic) + 1, 99)).padStart(2, '0');
    const bodyHtml = cardBodyHtml(t, revealed);
    const counter = 'Часть ' + (pos + 1) + ' из ' + queue.length;
    return `<div class="page study-wrap">
      <div class="study-back">
        <button type="button" class="back-btn" data-action="tickets-open" aria-keyshortcuts="Escape">${ICON.arrowLeft}<span>К билетам</span></button>
      </div>
      <div class="study-top">
        <span class="study-meta"><b>${escapeHtml(g.base)}</b><i>//</i><span>${counter}</span></span>
        <span class="tk-clock"><span class="tk-timer" id="ticketTimer" aria-label="Время прохождения билета">${fmtClock(ticketElapsed())}</span></span>
      </div>
      <p class="hot-hint"><span><kbd class="kbd">←</kbd><kbd class="kbd">→</kbd> листать</span><span><kbd class="kbd">Space</kbd> разбор</span><span><kbd class="kbd">K</kbd> знаю</span><span><kbd class="kbd">R</kbd> повторить</span><span><kbd class="kbd">Esc</kbd> к билетам</span></p>

      <article class="card-panel">
        <span class="tag">[${topicNo} / ${escapeHtml(topic.short)}]</span>
        <h2 class="card-title">${inlineMd(title.head)}</h2>
        ${title.rest ? `<p class="card-sub">${inlineMd(title.rest)}</p>` : ''}
        ${bodyHtml}
        <div class="card-actions">
          <button type="button" class="btn btn-ok" data-action="ticket-know" aria-keyshortcuts="K"><span>Знаю (+${XP.card} XP)</span></button>
          <button type="button" class="btn btn-warn" data-action="ticket-repeat" aria-keyshortcuts="R"><span>Повторить</span></button>
          <button type="button" class="btn btn-mono" data-action="open-image" data-file="${escapeHtml(t.file)}"><span>[ Оригинал скрина ]</span></button>
        </div>
        <div class="tk-finish-row">
          <button type="button" class="btn btn-ghost btn-block" data-action="ticket-finish">${ICON.check}<span>Завершить билет</span></button>
        </div>
      </article>

      <div class="swipe-hint"><span>← Свайп вправо — назад</span><span>Свайп влево — вперёд →</span></div>

      <nav class="card-nav" aria-label="Навигация по билету">
        <button type="button" class="nav-btn" data-action="ticket-prev" aria-keyshortcuts="ArrowLeft"${pos <= 0 ? ' disabled' : ''}>${ICON.arrowLeft}<span>Назад</span></button>
        <span class="counter">${pos + 1} / ${queue.length}</span>
        <button type="button" class="nav-btn" data-action="ticket-next" aria-keyshortcuts="ArrowRight"${pos >= queue.length - 1 ? ' disabled' : ''}><span>Вперёд</span>${ICON.arrowRight}</button>
      </nav>
    </div>`;
  }

  function renderTicketDone() {
    const tr = ui.cards.ticketRun;
    if (!tr) { ui.cards.view = 'list'; return renderCardsList(); }
    const g = ticketGroup(tr.ticket);
    const total = tr.queue ? tr.queue.length : 0;
    let known = 0;
    let repeat = 0;
    const rows = (tr.queue || []).map(file => {
      const t = TICKET_BY_FILE.get(file);
      if (!t) return '';
      const status = tr.marks[file] || state.cards[file] || 'new';
      if (status === 'know') known++;
      else if (status === 'repeat') repeat++;
      const label = status === 'know' ? 'Изучено' : (status === 'repeat' ? 'На повторение' : 'Новое');
      return `<div class="tk-done-row">
        <span class="tk-done-row-title">${inlineMd(cardTitleParts(t).head)}</span>
        <span class="status-badge is-${status}">${label}</span>
      </div>`;
    }).join('');
    return `<div class="page study-wrap">
      <div class="done-panel panel">
        <div class="done-ico">${ICON.circleCheck}</div>
        <h2 class="done-title">${escapeHtml(g ? g.base : 'Билет')} пройден!</h2>
        <p class="done-sub">Время прохождения: <b>${fmtClock(tr.seconds)}</b></p>
        <div class="done-stats">
          <span class="stat-chip">Знаю: <b>${known}</b></span>
          <span class="stat-chip">Повторить: <b>${repeat}</b></span>
          <span class="stat-chip">Всего: <b>${total}</b></span>
          <span class="stat-chip">Время: <b>${fmtClock(tr.seconds)}</b></span>
        </div>
        <div class="tk-done-list">${rows}</div>
        <div class="done-actions">
          <button type="button" class="btn btn-primary" data-action="ticket-random">${ICON.refresh}<span>Ещё случайный билет</span></button>
          <button type="button" class="btn btn-ghost" data-action="tickets-open">${ICON.list}<span>К списку билетов</span></button>
          <button type="button" class="btn btn-ghost" data-action="cards-back">${ICON.cards}<span>К карточкам</span></button>
        </div>
      </div>
    </div>`;
  }

  function renderCards() {
    if (ui.cards.view === 'study') return renderCardStudy();
    if (ui.cards.view === 'done') return renderCardsDone();
    if (ui.cards.view === 'tickets') return renderTicketsList();
    if (ui.cards.view === 'ticket-study') return renderTicketStudy();
    if (ui.cards.view === 'ticket-done') return renderTicketDone();
    return renderCardsList();
  }

  function markCurrentCard(status) {
    const queue = ui.cards.queue || [];
    const pos = ui.cards.pos;
    const file = queue[pos];
    if (!file) return;
    state.cards[file] = status;
    let xpGain = 0;
    if (status === 'know' && !state.cardXp[file]) {
      state.cardXp[file] = 1;
      xpGain = XP.card;
    }
    saveState();
    if (status === 'know') ui.cards.pass.know++;
    else ui.cards.pass.repeat++;
    if (xpGain) addXp(xpGain);
    else updateHeader();
    if (status === 'know') showToast(xpGain ? `+${xpGain} XP · Карточка изучена` : 'Карточка изучена', xpGain ? 'xp' : 'ok');
    else showToast('Отмечено: повторить позже');
    ui.cards.pos = pos + 1;
    ui.cards.revealed = false;
    if (ui.cards.pos >= queue.length) ui.cards.view = 'done';
    render();
    window.scrollTo(0, 0);
  }

  function goCard(delta) {
    const queue = ui.cards.queue || [];
    const next = ui.cards.pos + delta;
    if (next < 0 || next >= queue.length) return;
    ui.cards.pos = next;
    ui.cards.revealed = false;
    render();
    window.scrollTo(0, 0);
  }

  // ======================================================================
  // 8. Вкладка «Квизы»
  // ======================================================================

  function prepareQuizQuestion(q) {
    const opts = Array.isArray(q.options) ? q.options : [];
    const order = shuffle(opts.map((_, i) => i));
    return {
      id: q.id,
      key: q.key || ('q:' + q.id),
      topic: q.topic,
      question: q.question,
      options: order.map(i => opts[i]),
      correct: Math.max(0, order.indexOf(q.correct_index)),
      explanation: q.explanation || '',
    };
  }

  function mistakeRef(key) {
    if (typeof key !== 'string') return null;
    const pos = key.indexOf(':');
    if (pos < 1) return null;
    const kind = key.slice(0, pos);
    const raw = key.slice(pos + 1);
    if (kind === 'q') {
      const item = QUIZZES.find(x => String(x.id) === raw);
      if (!item) return null;
      return { key, kind, type: 'Квиз', topic: item.topic, text: item.question, source: item };
    }
    const idx = Number(raw);
    if (!Number.isInteger(idx) || idx < 0) return null;
    if (kind === 's') {
      const item = DRILL_SPOT[idx];
      if (!item) return null;
      return { key, kind, type: 'Найди ошибку', topic: item.topic, text: item.broken_statement, source: item };
    }
    if (kind === 'b') {
      const item = DRILL_BLITZ[idx];
      if (!item) return null;
      return { key, kind, type: 'Блиц', topic: item.topic, text: item.statement, source: item };
    }
    if (kind === 'm') {
      const item = DRILL_MATCH[idx];
      if (!item) return null;
      return { key, kind, type: 'Пары', topic: item.topic, text: item.left + ' → ' + item.right, source: item };
    }
    return null;
  }

  function activeMistakeList() {
    const out = [];
    const items = state.items || {};
    for (const key of Object.keys(items)) {
      const it = items[key];
      if (!it || !(it.w > 0) || !(it.c < 2)) continue;
      const ref = mistakeRef(key);
      if (!ref) continue;
      out.push(Object.assign({ w: it.w, r: it.r, c: it.c, t: it.t || 0 }, ref));
    }
    return out;
  }

  function buildMistakeQuestions() {
    return activeMistakeList().filter(m => m.kind === 'q' || m.kind === 's' || m.kind === 'b');
  }

  function startMistakesQuiz() {
    const pool = buildMistakeQuestions();
    if (!pool.length) { showToast('Активных ошибок для проработки нет', 'ok'); return; }
    const picked = sample(pool, Math.min(15, pool.length));
    const questions = picked.map(m => {
      if (m.kind === 'q') {
        const q = prepareQuizQuestion(m.source);
        q.key = m.key;
        return q;
      }
      if (m.kind === 's') {
        const d = m.source;
        const opts = Array.isArray(d.options) ? d.options : [];
        const order = shuffle(opts.map((_, i) => i));
        return {
          id: 's:' + m.key.slice(2),
          key: m.key,
          topic: d.topic,
          question: '**Найди ошибку в утверждении:** ' + d.broken_statement,
          options: order.map(i => opts[i]),
          correct: Math.max(0, order.indexOf(d.correct_index)),
          explanation: d.explanation || '',
        };
      }
      const d = m.source;
      return {
        id: 'b:' + m.key.slice(2),
        key: m.key,
        topic: d.topic,
        question: d.statement,
        options: ['Верно', 'Неверно'],
        correct: d.is_true ? 0 : 1,
        explanation: d.explanation || '',
      };
    });
    ui.quizzes.view = 'play';
    ui.quizzes.run = { mode: 'mistakes', topic: 'mistakes' };
    ui.quizzes.session = { questions, idx: 0, correct: 0, answered: false, selected: null, xpEarned: 0 };
    goTab('quizzes');
  }

  function startQuiz(mode, topicName) {
    let list;
    if (mode === 'mix') {
      if (!QUIZZES.length) { showToast('Вопросы не найдены'); return; }
      list = sample(QUIZZES, Math.min(EXAM_MIX_SIZE, QUIZZES.length)).map(prepareQuizQuestion);
    } else {
      const topic = topicMap.get(topicName);
      if (!topic || !topic.questions.length) { showToast('Для этой темы пока нет вопросов'); return; }
      list = shuffle(topic.questions).map(prepareQuizQuestion);
    }
    ui.quizzes.view = 'play';
    ui.quizzes.run = { mode: mode === 'mix' ? 'mix' : 'topic', topic: mode === 'mix' ? 'mix' : topicName };
    ui.quizzes.session = { questions: list, idx: 0, correct: 0, answered: false, selected: null, xpEarned: 0 };
    goTab('quizzes');
  }

  function quizHome() {
    ui.quizzes.view = 'home';
    ui.quizzes.session = null;
    render();
    window.scrollTo(0, 0);
  }

  function exitQuiz() {
    const sess = ui.quizzes.session;
    if (sess && (sess.idx > 0 || sess.answered)) {
      if (!window.confirm('Прервать квиз? Результат этой попытки не будет сохранён.')) return;
    }
    quizHome();
  }

  function answerQuiz(optIdx) {
    const sess = ui.quizzes.session;
    if (!sess || sess.answered) return;
    const q = sess.questions[sess.idx];
    if (!q || optIdx < 0 || optIdx >= q.options.length) return;
    sess.answered = true;
    sess.selected = optIdx;
    const correct = optIdx === q.correct;
    if (q.key) recordItemResult(q.key, correct);
    if (correct) {
      sess.correct++;
      const gain = ui.quizzes.run.mode === 'mix' ? XP.exam : XP.quiz;
      sess.xpEarned += gain;
      recordAnswer(true);
      addXp(gain);
    } else {
      recordAnswer(false);
      updateHeader();
    }
    render({ keepScroll: true });
  }

  function nextQuizQuestion() {
    const sess = ui.quizzes.session;
    if (!sess || !sess.answered) return;
    if (sess.idx + 1 < sess.questions.length) {
      sess.idx++;
      sess.answered = false;
      sess.selected = null;
      render();
      window.scrollTo(0, 0);
    } else {
      finishQuiz();
    }
  }

  function finishQuiz() {
    const sess = ui.quizzes.session;
    const run = ui.quizzes.run;
    if (!sess || !run) return;
    const total = sess.questions.length;
    const correct = sess.correct;
    const scorePct = pct(correct, total);
    let isRecord = false;
    if (run.mode === 'mix') {
      const prev = state.examBest;
      isRecord = !prev || scorePct > prev.pct;
      state.examBest = {
        pct: isRecord ? scorePct : prev.pct,
        correct: isRecord ? correct : prev.correct,
        total: isRecord ? total : prev.total,
        attempts: (prev ? prev.attempts : 0) + 1,
      };
    } else if (run.mode === 'mistakes') {
      isRecord = false;
    } else {
      const name = run.topic;
      const prev = state.quizBest[name];
      isRecord = !prev || scorePct > prev.pct;
      state.quizBest[name] = {
        pct: isRecord ? scorePct : prev.pct,
        correct: isRecord ? correct : prev.correct,
        total: isRecord ? total : prev.total,
        attempts: (prev ? prev.attempts : 0) + 1,
      };
    }
    saveState();
    const finishedRun = Object.assign({}, run, {
      lastPct: scorePct,
      lastCorrect: correct,
      lastTotal: total,
      isRecord,
      xpEarned: sess.xpEarned,
    });
    if (run.mode === 'mistakes') finishedRun.lastMistakesLeft = buildMistakeQuestions().length;
    ui.quizzes.run = finishedRun;
    ui.quizzes.view = 'result';
    updateHeader();
    render();
    window.scrollTo(0, 0);
    if (isRecord && scorePct > 0) showToast('Новый рекорд: ' + scorePct + '%', 'ok');
  }

  function renderQuizHome() {
    const totalQ = QUIZZES.length;
    const exam = state.examBest;
    const rows = TOPICS.map(t => {
      const qCount = t.questions.length;
      const best = state.quizBest[t.name];
      const bestPct = best ? best.pct : 0;
      const badgeCls = best ? (best.pct >= 80 ? ' has-score is-great' : ' has-score') : '';
      const badgeHtml = best
        ? `<span class="quiz-score-badge${badgeCls}"><b>${best.pct}%</b><span>лучший</span></span>`
        : `<span class="quiz-score-badge"><b>—</b><span>нет</span></span>`;
      return `<button type="button" class="quiz-row" data-action="start-quiz" data-topic="${escapeHtml(t.name)}">
        ${topicBadge(t)}
        <span class="quiz-row-main">
          <span class="quiz-row-title">${escapeHtml(t.name)}</span>
          <span class="quiz-row-meta">
            <span>${qCount ? countWord(qCount, 'вопрос', 'вопроса', 'вопросов') : 'нет вопросов'}</span>
            ${qCount ? `<span class="quiz-mini-bar"><i style="width:${bestPct}%"></i></span>` : ''}
            <span>${best ? 'попыток: ' + best.attempts : 'не пройден'}</span>
          </span>
        </span>
        ${badgeHtml}
      </button>`;
    }).join('');

    return `<div class="page">
      <div class="page-head">
        <span class="eyebrow">Проверка</span>
        <h2 class="page-title">Квизы</h2>
        <p class="page-sub">${countWord(totalQ, 'вопрос', 'вопроса', 'вопросов')} по ${TOPICS.length} темам. Мгновенная проверка, разбор каждого ответа и лучший результат по каждой теме.</p>
      </div>

      <div class="hero-quiz">
        <span class="eyebrow">Экзаменационный режим</span>
        <h3 class="hero-quiz-title">Экзаменационный микс</h3>
        <p class="hero-quiz-text">${EXAM_MIX_SIZE} случайных вопросов по всему курсу без привязки к теме — проверь себя перед экзаменом.</p>
        <div class="hero-quiz-row">
          <button type="button" class="btn" data-action="start-quiz" data-topic="mix">${ICON.bolt}<span>Начать микс</span></button>
          <span class="hero-quiz-best">${exam ? 'Лучший результат: ' + exam.pct + '%' : 'Ещё не проходил'}</span>
        </div>
      </div>

      <div class="section-head"><h3 class="section-title">По разделам</h3></div>
      <div class="quiz-list">${rows}</div>
    </div>`;
  }

  function renderQuizPlay() {
    const sess = ui.quizzes.session;
    const run = ui.quizzes.run;
    if (!sess || !run) { ui.quizzes.view = 'home'; return renderQuizHome(); }
    const q = sess.questions[sess.idx];
    const total = sess.questions.length;
    const isMix = run.mode === 'mix';
    const isMistakes = run.mode === 'mistakes';
    const topic = topicMap.get(q.topic) || ensureTopic(q.topic);
    const answered = !!sess.answered;
    const chosen = sess.selected;
    const isCorrect = answered && chosen === q.correct;
    const keys = ['А', 'Б', 'В', 'Г', 'Д', 'Е'];
    const optsHtml = q.options.map((opt, i) => {
      let cls = 'opt';
      if (answered) {
        if (i === q.correct) cls += ' is-correct';
        else if (i === chosen) cls += ' is-wrong';
        else cls += ' is-dim';
      }
      return `<button type="button" class="${cls}" data-action="quiz-answer" data-opt="${i}" aria-keyshortcuts="${i + 1}"${answered ? ' disabled' : ''}>
        <span class="opt-key">${keys[i] || (i + 1)}</span>
        <span class="opt-text">${inlineMd(opt)}</span>
      </button>`;
    }).join('');

    let feedbackHtml = '';
    if (answered) {
      const gain = isMix ? XP.exam : XP.quiz;
      feedbackHtml = `<div class="feedback ${isCorrect ? 'is-ok' : 'is-bad'}">
        <div class="feedback-head">
          ${isCorrect ? ICON.circleCheck : ICON.circleX}
          <span>${isCorrect ? 'Верно!' : 'Неверно'}</span>
          ${isCorrect ? `<span class="feedback-xp">+${gain} XP</span>` : ''}
        </div>
        <div class="feedback-exp"><strong>Разбор:</strong> ${inlineMd(q.explanation)}</div>
      </div>
      <div class="next-row">
        <button type="button" class="btn btn-primary btn-block" data-action="quiz-next" aria-keyshortcuts="Enter Space">
          <span>${sess.idx + 1 >= total ? 'Показать результат' : 'Следующий вопрос'}</span>${ICON.arrowRight}
        </button>
      </div>`;
    }

    const answeredCount = sess.idx + (answered ? 1 : 0);
    const barPct = Math.round((answeredCount / total) * 100);
    const streak = state.streak.current;

    return `<div class="page play-wrap">
      <div class="play-top">
        <button type="button" class="back-btn" data-action="quiz-exit" aria-keyshortcuts="Escape">${ICON.x}<span>Выйти</span></button>
        <span class="play-top-mid">${isMix ? 'Экзаменационный микс' : (isMistakes ? 'Работа над ошибками' : escapeHtml(topic.short))}</span>
        <span class="streak-chip${streak >= 3 ? ' is-hot' : ''}" title="Серия правильных ответов">${ICON.flame}<span>${streak}</span></span>
      </div>
      <div class="progress-line"><i style="width:${barPct}%"></i></div>
      <div class="play-meta">
        <span class="eyebrow">Вопрос ${sess.idx + 1} из ${total}</span>
        <span class="hint">Верно: <b>${sess.correct}</b> из ${answeredCount}</span>
      </div>
      <p class="hot-hint"><span><kbd class="kbd">1</kbd>–<kbd class="kbd">4</kbd> ответ</span><span><kbd class="kbd">Enter</kbd> дальше</span><span><kbd class="kbd">Esc</kbd> выход</span></p>
      <article class="panel question-card">
        ${run.mode !== 'topic' ? `<div class="q-topic">${topicChip(topic)}</div>` : ''}
        <div class="q-text prose">${inlineMd(q.question)}</div>
        <div class="options">${optsHtml}</div>
        ${feedbackHtml}
      </article>
    </div>`;
  }

  function renderQuizResult() {
    const run = ui.quizzes.run;
    if (!run || run.lastPct == null) { ui.quizzes.view = 'home'; return renderQuizHome(); }
    const isMix = run.mode === 'mix';
    const isMistakes = run.mode === 'mistakes';
    const topic = (isMix || isMistakes) ? null : topicMap.get(run.topic);
    const best = isMix ? state.examBest : (isMistakes ? null : state.quizBest[run.topic]);
    const left = run.lastMistakesLeft == null ? 0 : run.lastMistakesLeft;
    const recordHtml = isMistakes
      ? `<p class="result-sub">Осталось в работе над ошибками: <b>${left}</b></p>`
      : ((run.isRecord && run.lastPct > 0)
        ? `<span class="record-badge">${ICON.medal}<span>Новый рекорд!</span></span>`
        : `<span class="record-badge is-silver">Лучший результат: ${best ? best.pct : run.lastPct}% · попыток: ${best ? best.attempts : 1}</span>`);
    const titleHtml = isMistakes ? 'Работа над ошибками' : (isMix ? 'Экзаменационный микс пройден!' : 'Квиз завершён!');
    const subHtml = isMistakes
      ? 'Повторение активных ошибок из квизов и тренажёров'
      : (isMix ? 'Случайные вопросы по всему курсу' : escapeHtml(topic ? topic.name : ''));
    const actionsHtml = isMistakes
      ? `<button type="button" class="btn btn-primary" data-action="quiz-retry">${ICON.refresh}<span>Повторить ещё</span></button>
         <button type="button" class="btn btn-ghost" data-action="quiz-to-progress">${ICON.list}<span>К прогрессу</span></button>`
      : `<button type="button" class="btn btn-primary" data-action="quiz-retry">${ICON.refresh}<span>Пройти ещё раз</span></button>
         <button type="button" class="btn btn-ghost" data-action="quiz-home">${ICON.list}<span>К списку квизов</span></button>`;

    return `<div class="page play-wrap">
      <div class="result-panel panel">
        <div class="result-ring" style="--p:${run.lastPct}%">
          <div class="result-ring-inner">
            <span class="result-pct">${run.lastPct}%</span>
            <span class="result-label">результат</span>
          </div>
        </div>
        <h2 class="result-title">${titleHtml}</h2>
        <p class="result-sub">${subHtml}</p>
        <p class="result-sub"><b>${run.lastCorrect} из ${run.lastTotal}</b> верно · заработано <b>+${run.xpEarned} XP</b></p>
        ${recordHtml}
        <div class="result-actions">${actionsHtml}</div>
      </div>
    </div>`;
  }

  function renderQuizzes() {
    if (ui.quizzes.view === 'play' && ui.quizzes.session) return renderQuizPlay();
    if (ui.quizzes.view === 'result' && ui.quizzes.run) return renderQuizResult();
    return renderQuizHome();
  }

  // ======================================================================
  // 9. Вкладка «Тренажёры»
  // ======================================================================

  function startDrill(mode, topicName) {
    const topicFilter = topicName && topicMap.has(topicName) ? topicName : '';
    ui.drills.result = null;
    ui.drills.problems = null;
    if (mode === 'match') {
      const hasPairs = DRILL_MATCH.some(d => !topicFilter || d.topic === topicFilter);
      if (!hasPairs) { showToast('Пары для тренажёра не найдены'); return; }
      ui.drills.mode = 'match';
      ui.drills.view = 'play';
      ui.drills.topic = topicFilter || null;
      ui.drills.session = null;
      ui.drills.match = createMatchState(topicFilter);
      goTab('drills');
      return;
    }
    const bank = mode === 'spot' ? DRILL_SPOT : (mode === 'blitz' ? DRILL_BLITZ : []);
    if (!bank.length) { showToast('Вопросы тренажёра не найдены'); return; }
    const candidates = bank.map((d, i) => ({ d, i })).filter(p => !topicFilter || p.d.topic === topicFilter);
    if (!candidates.length) { showToast('Для этой темы вопросы тренажёра не найдены'); return; }
    const picked = sample(candidates, Math.min(DRILL_ROUND_SIZE, candidates.length));
    let questions;
    if (mode === 'spot') {
      questions = picked.map(p => {
        const d = p.d;
        const opts = Array.isArray(d.options) ? d.options : [];
        const order = shuffle(opts.map((_, i) => i));
        return {
          topic: d.topic,
          statement: d.broken_statement,
          options: order.map(i => opts[i]),
          correct: Math.max(0, order.indexOf(d.correct_index)),
          explanation: d.explanation || '',
          _idx: p.i,
        };
      });
    } else {
      questions = picked.map(p => ({
        topic: p.d.topic,
        statement: p.d.statement,
        isTrue: !!p.d.is_true,
        explanation: p.d.explanation || '',
        _idx: p.i,
      }));
    }
    ui.drills.mode = mode;
    ui.drills.view = 'play';
    ui.drills.topic = topicFilter || null;
    ui.drills.session = { questions, idx: 0, correct: 0, answered: false, selected: null, xpEarned: 0 };
    ui.drills.match = null;
    goTab('drills');
  }

  function drillsHome() {
    ui.drills.view = 'hub';
    ui.drills.mode = null;
    ui.drills.session = null;
    ui.drills.match = null;
    ui.drills.topic = null;
    ui.drills.result = null;
    ui.drills.problems = null;
    render();
    window.scrollTo(0, 0);
  }

  function exitDrill() {
    const sess = ui.drills.session;
    if (ui.drills.mode !== 'match' && sess && (sess.idx > 0 || sess.answered)) {
      if (!window.confirm('Прервать раунд? Текущая серия вопросов не завершится.')) return;
    }
    drillsHome();
  }

  function answerDrill(value) {
    const mode = ui.drills.mode;
    const sess = ui.drills.session;
    if (!sess || sess.answered) return;
    const q = sess.questions[sess.idx];
    if (!q) return;
    let correct;
    if (mode === 'spot') {
      const idx = Number(value);
      if (!Number.isFinite(idx) || idx < 0 || idx >= q.options.length) return;
      sess.selected = idx;
      correct = idx === q.correct;
    } else {
      sess.selected = value === 1 || value === '1' || value === true;
      correct = sess.selected === q.isTrue;
    }
    sess.answered = true;
    if (q._idx != null) recordItemResult((mode === 'spot' ? 's:' : 'b:') + q._idx, correct);
    if (correct) {
      sess.correct++;
      sess.xpEarned += XP.drill;
    }
    const streakNow = recordAnswer(correct);
    if (state.drills[mode] && typeof state.drills[mode].answered === 'number') {
      state.drills[mode].answered++;
      if (correct) state.drills[mode].correct++;
    }
    saveState();
    if (correct) addXp(XP.drill);
    else updateHeader();
    if (correct && streakNow > 0 && streakNow % 5 === 0) showToast(`Серия ${streakNow} подряд! Так держать`, 'ok');
    render({ keepScroll: true });
  }

  function nextDrillQuestion() {
    const sess = ui.drills.session;
    if (!sess || !sess.answered) return;
    if (sess.idx + 1 < sess.questions.length) {
      sess.idx++;
      sess.answered = false;
      sess.selected = null;
      render();
      window.scrollTo(0, 0);
    } else {
      ui.drills.result = {
        mode: ui.drills.mode,
        total: sess.questions.length,
        correct: sess.correct,
        xpEarned: sess.xpEarned,
      };
      ui.drills.view = 'result';
      render();
      window.scrollTo(0, 0);
    }
  }

  function renderDrillsHub() {
    const d = state.drills;
    const streak = state.streak.current;
    const best = state.streak.best;
    const roundSize = Math.min(DRILL_ROUND_SIZE, Math.max(DRILL_SPOT.length, DRILL_BLITZ.length));
    const calcTotal = calcTotals();
    const calcCardHtml = CALC_TOPICS.length ? `<article class="drill-card drill-card-calc">
          <div class="drill-card-head">
            <span class="drill-ico drill-ico-calc">${ICON.sparkle}</span>
            <div class="drill-calc-main">
              <span class="drill-calc-flag">Расчётный практикум · ${CALC_TOPICS.length} тем · ${CALC_TEMPLATE_COUNT} шаблонов</span>
              <h3 class="drill-title">Расчётные задачи</h3>
              <p class="drill-desc">Стехиометрия, растворы, газовые законы, термохимия, равновесие и кинетика, электрохимия. Каждый запуск — новые числа, подсказка и решение по шагам.</p>
            </div>
          </div>
          <div class="drill-stats">
            <span class="stat-chip">Тем: <b>${CALC_TOPICS.length}</b></span>
            <span class="stat-chip">Шаблонов: <b>${CALC_TEMPLATE_COUNT}</b></span>
            <span class="stat-chip">Самостоятельно: <b>${calcTotal.solved}</b></span>
            <span class="stat-chip">Разобрано: <b>${calcTotal.analyzed}</b></span>
          </div>
          <div class="drill-calc-foot">
            <a class="btn btn-primary drill-calc-cta" id="calcHubLink" href="${calcHubHref()}" aria-label="Открыть тренажёр «Расчётные задачи»">${ICON.bolt}<span>Открыть тренажёр</span>${ICON.arrowRight}</a>
            <span class="drill-calc-note">Без XP · прогресс по темам сохраняется</span>
          </div>
        </article>
        ` : '';
    return `<div class="page">
      <div class="page-head">
        <span class="eyebrow">Практика</span>
        <h2 class="page-title">Тренажёры</h2>
        <p class="page-sub">Четыре тренажёра: определения, формулы и расчётные задачи. За верные ответы в устных режимах — XP и серия; расчётные задачи сохраняются в прогрессе по темам.</p>
      </div>

      <div class="streak-banner">
        <span class="streak-flame">${ICON.flame}</span>
        <div class="streak-info">
          <div class="eyebrow">Серия правильных ответов</div>
          <div class="streak-num">${streak}<span>подряд</span></div>
        </div>
        <div class="streak-best">рекорд<b>${best}</b></div>
      </div>

      <div class="drill-cards">
        ${calcCardHtml}
        <article class="drill-card">
          <div class="drill-card-head">
            <span class="drill-ico">${ICON.alert}</span>
            <div>
              <h3 class="drill-title">Найди косяк в конспекте</h3>
              <p class="drill-desc">В утверждении спрятана ошибка. Выбери, что именно не так и как это исправить.</p>
            </div>
          </div>
          <div class="drill-stats">
            <span class="stat-chip">Решено: <b>${d.spot.answered}</b></span>
            <span class="stat-chip">Точность: <b>${d.spot.answered ? pct(d.spot.correct, d.spot.answered) + '%' : '—'}</b></span>
            <span class="stat-chip">Раунд: <b>${Math.min(DRILL_ROUND_SIZE, DRILL_SPOT.length)}</b></span>
          </div>
          <button type="button" class="btn btn-primary" data-action="start-drill" data-mode="spot">${ICON.bolt}<span>Начать раунд</span></button>
        </article>

        <article class="drill-card">
          <div class="drill-card-head">
            <span class="drill-ico">${ICON.bolt}</span>
            <div>
              <h3 class="drill-title">Блиц от Альмяшевой: Верно / Неверно</h3>
              <p class="drill-desc">Альмяшева читает утверждение. Быстро реши: правда или ложь, и получи разбор.</p>
            </div>
          </div>
          <div class="drill-stats">
            <span class="stat-chip">Решено: <b>${d.blitz.answered}</b></span>
            <span class="stat-chip">Точность: <b>${d.blitz.answered ? pct(d.blitz.correct, d.blitz.answered) + '%' : '—'}</b></span>
            <span class="stat-chip">Раунд: <b>${Math.min(DRILL_ROUND_SIZE, DRILL_BLITZ.length)}</b></span>
          </div>
          <button type="button" class="btn btn-primary" data-action="start-drill" data-mode="blitz">${ICON.bolt}<span>Начать раунд</span></button>
        </article>

        <article class="drill-card">
          <div class="drill-card-head">
            <span class="drill-ico">${ICON.link}</span>
            <div>
              <h3 class="drill-title">Формулы и сдвиги</h3>
              <p class="drill-desc">Собери пары «смысл ↔ формула» пачками по ${MATCH_BATCH_SIZE} пар. Ошибся — серия сгорает.</p>
            </div>
          </div>
          <div class="drill-stats">
            <span class="stat-chip">Пар собрано: <b>${d.match.matched}</b></span>
            <span class="stat-chip">Ошибок: <b>${d.match.mistakes}</b></span>
            <span class="stat-chip">Точность: <b>${(d.match.matched + d.match.mistakes) ? pct(d.match.matched, d.match.matched + d.match.mistakes) + '%' : '—'}</b></span>
            <span class="stat-chip">Пачек: <b>${d.match.batches}</b></span>
          </div>
          <button type="button" class="btn btn-primary" data-action="start-drill" data-mode="match">${ICON.bolt}<span>Собрать пачку</span></button>
        </article>
      </div>
    </div>`;
  }

  function renderDrillPlay() {
    const mode = ui.drills.mode;
    const sess = ui.drills.session;
    if (!sess) { ui.drills.view = 'hub'; return renderDrillsHub(); }
    const q = sess.questions[sess.idx];
    const total = sess.questions.length;
    const topic = q.topic && topicMap.get(q.topic) ? topicMap.get(q.topic) : null;
    const answered = !!sess.answered;
    const streak = state.streak.current;
    const modeTitle = mode === 'spot' ? 'Найди косяк в конспекте' : 'Блиц от Альмяшевой: Верно / Неверно';
    let bodyHtml = '';
    let correct = false;

    if (mode === 'spot') {
      correct = answered && sess.selected === q.correct;
      const keys = ['А', 'Б', 'В', 'Г', 'Д'];
      const optsHtml = q.options.map((opt, i) => {
        let cls = 'opt';
        if (answered) {
          if (i === q.correct) cls += ' is-correct';
          else if (i === sess.selected) cls += ' is-wrong';
          else cls += ' is-dim';
        }
        return `<button type="button" class="${cls}" data-action="drill-answer" data-opt="${i}" aria-keyshortcuts="${i + 1}"${answered ? ' disabled' : ''}>
          <span class="opt-key">${keys[i] || (i + 1)}</span>
          <span class="opt-text">${inlineMd(opt)}</span>
        </button>`;
      }).join('');
      bodyHtml = `<div class="broken-quote">${inlineMd(q.statement)}</div>
        <p class="hint" style="margin-bottom:10px">Что здесь не так? Выбери верное исправление:</p>
        <div class="options">${optsHtml}</div>`;
    } else {
      const sel = sess.selected;
      correct = answered && sel === q.isTrue;
      let trueCls = 'blitz-btn is-true';
      let falseCls = 'blitz-btn is-false';
      if (answered) {
        if (q.isTrue) trueCls += ' is-correct';
        else if (sel === true) trueCls += ' is-wrong';
        else trueCls += ' is-dim';
        if (!q.isTrue) falseCls += ' is-correct';
        else if (sel === false) falseCls += ' is-wrong';
        else falseCls += ' is-dim';
      }
      bodyHtml = `<div class="blitz-statement prose">${inlineMd(q.statement)}</div>
        <p class="hint" style="margin-bottom:10px">Альмяшева утверждает. Это правда или ложь?</p>
        <div class="blitz-options">
          <button type="button" class="${trueCls}" data-action="drill-answer" data-val="1" aria-keyshortcuts="1"${answered ? ' disabled' : ''}>${ICON.thumbUp}<span>Верно</span></button>
          <button type="button" class="${falseCls}" data-action="drill-answer" data-val="0" aria-keyshortcuts="2"${answered ? ' disabled' : ''}>${ICON.thumbDown}<span>Неверно</span></button>
        </div>`;
    }

    let feedbackHtml = '';
    if (answered) {
      const verdict = mode === 'blitz' ? (q.isTrue ? 'Утверждение верное' : 'Утверждение неверное') : '';
      feedbackHtml = `<div class="feedback ${correct ? 'is-ok' : 'is-bad'}">
        <div class="feedback-head">
          ${correct ? ICON.circleCheck : ICON.circleX}
          <span>${correct ? 'Верно!' : 'Неверно'}</span>
          ${correct ? `<span class="feedback-xp">+${XP.drill} XP</span>` : ''}
        </div>
        ${verdict ? `<p class="hint" style="margin-bottom:5px;font-weight:700">${verdict}</p>` : ''}
        <div class="feedback-exp"><strong>Разбор:</strong> ${inlineMd(q.explanation)}</div>
      </div>
      <div class="next-row">
        <button type="button" class="btn btn-primary btn-block" data-action="drill-next" aria-keyshortcuts="Enter Space">
          <span>${sess.idx + 1 >= total ? 'Показать результат' : 'Дальше'}</span>${ICON.arrowRight}
        </button>
      </div>`;
    }

    const answeredCount = sess.idx + (answered ? 1 : 0);
    const barPct = Math.round((answeredCount / total) * 100);
    const hotHint = mode === 'spot'
      ? `<span><kbd class="kbd">1</kbd>–<kbd class="kbd">3</kbd> ответ</span><span><kbd class="kbd">Enter</kbd> дальше</span><span><kbd class="kbd">Esc</kbd> выход</span>`
      : `<span><kbd class="kbd">1</kbd> верно</span><span><kbd class="kbd">2</kbd> неверно</span><span><kbd class="kbd">Enter</kbd> дальше</span><span><kbd class="kbd">Esc</kbd> выход</span>`;

    return `<div class="page play-wrap">
      <div class="study-top">
        <button type="button" class="back-btn" data-action="drill-exit" aria-keyshortcuts="Escape">${ICON.arrowLeft}<span>Тренажёры</span></button>
        <span class="counter">${sess.idx + 1} / ${total}</span>
      </div>
      <div class="progress-line"><i style="width:${barPct}%"></i></div>
      <div class="play-meta">
        <span class="eyebrow">${modeTitle}</span>
        <span class="streak-chip${streak >= 3 ? ' is-hot' : ''}">${ICON.flame}<span>Серия: ${streak}</span></span>
      </div>
      <p class="hot-hint">${hotHint}</p>
      <article class="panel question-card">
        ${topic ? `<div class="q-topic">${topicChip(topic)}</div>` : ''}
        ${bodyHtml}
        ${feedbackHtml}
      </article>
    </div>`;
  }

  function renderDrillResult() {
    const r = ui.drills.result;
    if (!r) return renderDrillsHub();
    const scorePct = pct(r.correct, r.total);
    const title = r.mode === 'spot' ? 'Найди косяк в конспекте' : 'Блиц от Альмяшевой: Верно / Неверно';
    return `<div class="page play-wrap">
      <div class="result-panel panel">
        <div class="result-ring" style="--p:${scorePct}%">
          <div class="result-ring-inner">
            <span class="result-pct">${scorePct}%</span>
            <span class="result-label">точность</span>
          </div>
        </div>
        <h2 class="result-title">Раунд завершён!</h2>
        <p class="result-sub">${escapeHtml(title)}</p>
        ${ui.drills.topic ? `<p class="result-sub">Тема: ${escapeHtml(ui.drills.topic)}</p>` : ''}
        <p class="result-sub"><b>${r.correct} из ${r.total}</b> верно · заработано <b>+${r.xpEarned} XP</b></p>
        <div class="done-stats">
          <span class="stat-chip">Серия сейчас: <b>${state.streak.current}</b></span>
          <span class="stat-chip">Рекорд серии: <b>${state.streak.best}</b></span>
        </div>
        <div class="result-actions">
          <button type="button" class="btn btn-primary" data-action="drill-again" data-mode="${escapeHtml(r.mode)}">${ICON.refresh}<span>Ещё раунд</span></button>
          <button type="button" class="btn btn-ghost" data-action="drills-home">${ICON.list}<span>К тренажёрам</span></button>
        </div>
      </div>
    </div>`;
  }

  // ---------- Тренажёр «Формулы и сдвиги» ----------

  function createMatchState(topicName) {
    const topicFilter = topicName && topicMap.has(topicName) ? topicName : '';
    const allIds = DRILL_MATCH.map((d, i) => ({ d, i }))
      .filter(p => !topicFilter || p.d.topic === topicFilter)
      .map(p => p.i);
    const m = {
      allIds,
      pool: shuffle(allIds),
      batch: [],
      leftOrder: [],
      rightOrder: [],
      selected: null,
      matched: {},
      mistakes: 0,
      completed: false,
      lastWrong: null,
      lastFeedback: null,
      batchNo: 1,
      totalMatched: 0,
    };
    drawMatchBatch(m);
    return m;
  }

  function drawMatchBatch(m) {
    const allIds = Array.isArray(m.allIds) && m.allIds.length ? m.allIds : DRILL_MATCH.map((_, i) => i);
    const size = Math.min(MATCH_BATCH_SIZE, allIds.length);
    const batch = [];
    while (batch.length < size) {
      if (!m.pool.length) {
        m.pool = shuffle(allIds.filter(id => !batch.includes(id)));
        if (!m.pool.length) break;
      }
      const id = m.pool.shift();
      if (id != null && !batch.includes(id)) batch.push(id);
    }
    m.batch = batch;
    m.leftOrder = shuffle(batch);
    m.rightOrder = shuffle(batch);
    m.selected = null;
    m.matched = {};
    m.mistakes = 0;
    m.completed = false;
    m.lastWrong = null;
    m.lastFeedback = null;
    return m;
  }

  function matchSelectLeft(pairId) {
    const m = ui.drills.match;
    if (!m || m.completed) return;
    const id = Number(pairId);
    if (!Number.isFinite(id) || m.matched[id] || !m.batch.includes(id)) return;
    m.selected = id;
    m.lastWrong = null;
    m.lastFeedback = null;
    render({ keepScroll: true });
  }

  function matchPickRight(pairId) {
    const m = ui.drills.match;
    if (!m || m.completed) return;
    const id = Number(pairId);
    if (!Number.isFinite(id) || m.matched[id] || !m.batch.includes(id)) return;
    if (m.selected == null) {
      m.lastWrong = null;
      m.lastFeedback = null;
      showToast('Сначала выбери утверждение слева');
      return;
    }
    if (id === m.selected) {
      m.matched[id] = 1;
      m.selected = null;
      m.lastWrong = null;
      m.lastFeedback = 'ok';
      m.totalMatched++;
      state.drills.match.matched++;
      recordItemResult('m:' + id, true);
      recordAnswer(true);
      addXp(XP.drill);
      if (Object.keys(m.matched).length >= m.batch.length) {
        m.completed = true;
        m.lastFeedback = null;
        state.drills.match.batches++;
        saveState();
        showToast('Пачка собрана: ' + m.batch.length + ' из ' + m.batch.length, 'ok');
        render();
        window.scrollTo(0, 0);
        return;
      }
      render({ keepScroll: true });
    } else {
      m.lastWrong = id;
      m.lastFeedback = 'bad';
      m.mistakes++;
      state.drills.match.mistakes++;
      recordItemResult('m:' + m.selected, false);
      recordAnswer(false);
      updateHeader();
      render({ keepScroll: true });
      setTimeout(() => {
        const el = document.querySelector('.match-item.right.is-wrong-flash');
        if (el) el.classList.remove('is-wrong-flash');
      }, 850);
    }
  }

  function matchNextBatch() {
    const m = ui.drills.match;
    if (!m || !m.completed) return;
    m.batchNo++;
    drawMatchBatch(m);
    render();
    window.scrollTo(0, 0);
  }

  function renderDrillMatch() {
    const m = ui.drills.match;
    if (!m) { ui.drills.view = 'hub'; return renderDrillsHub(); }
    const batch = m.batch;
    const total = batch.length;
    const matchedCount = Object.keys(m.matched).length;
    const streak = state.streak.current;

    const leftHtml = m.leftOrder.map((id, idx) => {
      const pair = DRILL_MATCH[id];
      if (!pair) return '';
      const isMatched = !!m.matched[id];
      const isSel = m.selected === id;
      return `<button type="button" class="match-item left${isSel ? ' is-selected' : ''}${isMatched ? ' is-matched' : ''}" data-action="match-left" data-pair="${id}"${isMatched ? ' disabled' : ''}>
        <span class="match-num">${idx + 1}</span>
        <span class="match-text">${inlineMd(pair.left)}</span>
        <span class="match-check">${ICON.check}</span>
      </button>`;
    }).join('');

    const rightHtml = m.rightOrder.map(id => {
      const pair = DRILL_MATCH[id];
      if (!pair) return '';
      const isMatched = !!m.matched[id];
      const wrong = m.lastWrong === id;
      return `<button type="button" class="match-item right${isMatched ? ' is-matched' : ''}${wrong ? ' is-wrong-flash' : ''}" data-action="match-right" data-pair="${id}"${isMatched ? ' disabled' : ''}>
        <span class="match-text">${inlineMd(pair.right)}</span>
        <span class="match-check">${ICON.check}</span>
      </button>`;
    }).join('');

    let hintHtml;
    if (m.completed) hintHtml = '';
    else if (m.lastFeedback === 'ok') hintHtml = `<div class="match-hint-row is-ok">${ICON.check}<span>Верно! +${XP.drill} XP</span></div>`;
    else if (m.lastFeedback === 'bad') hintHtml = `<div class="match-hint-row is-bad">${ICON.x}<span>Не подходит. Попробуй другую формулу — серия сброшена.</span></div>`;
    else if (m.selected != null) hintHtml = `<div class="match-hint-row">${ICON.info}<span>Теперь выбери подходящую формулу.</span></div>`;
    else hintHtml = `<div class="match-hint-row">${ICON.info}<span>Нажми на утверждение, затем на его формулу.</span></div>`;

    let doneHtml = '';
    if (m.completed) {
      const solution = batch.map(id => {
        const pair = DRILL_MATCH[id];
        if (!pair) return '';
        return `<div class="match-solution-row"><span>${inlineMd(pair.left)}</span><span class="arrow">→</span><span>${inlineMd(pair.right)}</span></div>`;
      }).join('');
      doneHtml = `<div class="match-done">
        <div class="match-done-title">${ICON.circleCheck}<span>Пачка собрана!</span></div>
        <p class="match-done-sub">${matchedCount} из ${total} пар · ошибок в пачке: ${m.mistakes}</p>
        <div class="match-solution">${solution}</div>
        <button type="button" class="btn btn-primary" data-action="match-next"><span>Следующая пачка</span>${ICON.arrowRight}</button>
      </div>`;
    }

    const barPct = total ? Math.round((matchedCount / total) * 100) : 0;

    return `<div class="page play-wrap">
      <div class="study-top">
        <button type="button" class="back-btn" data-action="drill-exit" aria-keyshortcuts="Escape">${ICON.arrowLeft}<span>Тренажёры</span></button>
        <div class="study-nav">
          <span class="counter">Пачка ${m.batchNo}</span>
          <span class="streak-chip${streak >= 3 ? ' is-hot' : ''}">${ICON.flame}<span>Серия: ${streak}</span></span>
        </div>
      </div>
      <div class="play-meta">
        <span class="eyebrow">Формулы и сдвиги${ui.drills.topic ? ' · ' + escapeHtml((topicMap.get(ui.drills.topic) || { short: ui.drills.topic }).short) : ''}</span>
        <span class="hint">${ui.drills.topic ? countWord(m.allIds && m.allIds.length ? m.allIds.length : DRILL_MATCH.length, 'пара', 'пары', 'пар') + ' по теме' : countWord(DRILL_MATCH.length, 'пара', 'пары', 'пар') + ' в колоде'}</span>
      </div>
      <p class="hot-hint"><span><kbd class="kbd">Esc</kbd> к тренажёрам</span></p>
      <div class="panel match-panel">
        <div class="match-progress-row">
          <span class="progress-line"><i style="width:${barPct}%"></i></span>
          <span class="match-progress-text">${matchedCount} / ${total}</span>
        </div>
        <h3 class="match-sub">Утверждения</h3>
        <div class="match-list">${leftHtml}</div>
        <h3 class="match-sub">Формулы</h3>
        <div class="match-list">${rightHtml}</div>
        ${hintHtml}
        ${doneHtml}
      </div>
    </div>`;
  }

  function renderDrills() {
    if (ui.drills.view === 'problems') return renderCalcProblems();
    if (ui.drills.view === 'play') {
      if (ui.drills.mode === 'match') return renderDrillMatch();
      return renderDrillPlay();
    }
    if (ui.drills.view === 'result') return renderDrillResult();
    return renderDrillsHub();
  }

  // ---------- Тренажёр «Расчётные задачи» (данные и математика — в calc_tasks.js) ----------

  function calcHubHref(topicId, levelId) {
    const q = [];
    if (topicId && CALC_TOPIC_BY_ID.has(topicId)) q.push('topic=' + encodeURIComponent(topicId));
    if (levelId && CALC_LEVEL_BY_ID.has(levelId)) q.push('level=' + encodeURIComponent(levelId));
    return '#drills/problems' + (q.length ? '?' + q.join('&') : '');
  }

  function calcDefaultTopicId() {
    return CALC_TOPICS.length ? CALC_TOPICS[0].id : '';
  }

  function calcDefaultLevelId() {
    return CALC_LEVEL_BY_ID.has('easy') ? 'easy' : (CALC_LEVELS[0] ? CALC_LEVELS[0].id : '');
  }

  function calcStatsFor(topicId) {
    if (!state.calc || typeof state.calc !== 'object') state.calc = freshCalcStats();
    let s = state.calc[topicId];
    if (!s || typeof s !== 'object') s = { attempts: 0, correct: 0, solved: 0, analyzed: 0 };
    s.attempts = Math.max(0, Number(s.attempts) || 0);
    s.correct = Math.max(0, Number(s.correct) || 0);
    s.solved = Math.max(0, Number(s.solved) || 0);
    s.analyzed = Math.max(0, Number(s.analyzed) || 0);
    state.calc[topicId] = s;
    return s;
  }

  function calcTotals() {
    const total = { attempts: 0, correct: 0, solved: 0, analyzed: 0 };
    for (const t of CALC_TOPICS) {
      const s = state.calc && state.calc[t.id];
      if (!s) continue;
      total.attempts += Number(s.attempts) || 0;
      total.correct += Number(s.correct) || 0;
      total.solved += Number(s.solved) || 0;
      total.analyzed += Number(s.analyzed) || 0;
    }
    return total;
  }

  function calcTopicTemplateCount(topicId) {
    const t = CALC_TOPIC_BY_ID.get(topicId);
    return t && Array.isArray(t.templates) ? t.templates.length : 0;
  }

  // Новый вариант для текущей темы/сложности. Предыдущий шаблон не повторяем,
  // если в теме есть из чего выбрать.
  function resetCalcTask(p) {
    if (!CALC || !CALC_TOPICS.length) return;
    const prevTemplateId = p.task ? p.task.templateId : null;
    const single = calcTopicTemplateCount(p.topicId) <= 1;
    let task = null;
    for (let i = 0; i < 8; i++) {
      task = CALC.generate(p.topicId, p.levelId);
      if (!task) break;
      if (single || task.templateId !== prevTemplateId) break;
    }
    p.task = task || null;
    p.input = '';
    p.wrongAttempts = 0;
    p.hintShown = false;
    p.solutionShown = false;
    p.resolved = null;
    p.answeredCorrectly = false;
    p.feedback = null;
    p.srStatus = '';
    p.goalStarted = false;
  }

  function makeCalcProblems(topicId, levelId) {
    const tid = CALC_TOPIC_BY_ID.has(topicId) ? topicId : calcDefaultTopicId();
    const lid = CALC_LEVEL_BY_ID.has(levelId) ? levelId : calcDefaultLevelId();
    const p = {
      topicId: tid, levelId: lid, taskNo: 1,
      task: null, input: '', wrongAttempts: 0, hintShown: false, solutionShown: false,
      resolved: null, answeredCorrectly: false, feedback: null, srStatus: '',
      goalStarted: false,
    };
    resetCalcTask(p);
    return p;
  }

  function startCalcProblems(topicId, levelId) {
    if (!CALC || !CALC_TOPICS.length) return false;
    ui.drills.mode = 'problems';
    ui.drills.view = 'problems';
    ui.drills.session = null;
    ui.drills.match = null;
    ui.drills.topic = null;
    ui.drills.result = null;
    ui.drills.problems = makeCalcProblems(topicId || '', levelId || '');
    return true;
  }

  function activeCalcProblems() {
    return ui.drills.mode === 'problems' && ui.drills.view === 'problems' ? ui.drills.problems : null;
  }

  function clearCalcProblems() {
    ui.drills.problems = null;
    ui.drills.mode = null;
    ui.drills.view = 'hub';
    ui.drills.session = null;
    ui.drills.match = null;
    ui.drills.topic = null;
    ui.drills.result = null;
  }

  function setCalcProblemsUrl() {
    const p = ui.drills.problems;
    if (!p || !p.task) return;
    const next = calcHubHref(p.topicId, p.levelId);
    if (String(location.hash || '') === next) return;
    try { history.replaceState(null, '', next); } catch (err) { location.hash = next; }
  }

  function calcHome() {
    clearCalcProblems();
    render();
    if (String(location.hash || '') !== '#drills') {
      try { history.replaceState(null, '', '#drills'); } catch (err) { location.hash = '#drills'; }
    }
    window.scrollTo(0, 0);
    focusAfterRender('#calcHubLink');
  }

  function toggleCalcHint() {
    const p = activeCalcProblems();
    if (!p) return;
    p.hintShown = !p.hintShown;
    render({ keepScroll: true });
    focusAfterRender('[data-action="calc-hint"]');
    if (p.hintShown) {
      const hintEl = $('#calcHint');
      if (hintEl) { try { hintEl.scrollIntoView({ block: 'nearest', inline: 'nearest' }); } catch (err) { /* ignore */ } }
    }
  }

  function revealCalcSolution() {
    const p = activeCalcProblems();
    if (!p || !p.task) return;
    if (!p.solutionShown) {
      p.solutionShown = true;
      if (p.resolved === null) {
        p.resolved = 'analyzed';
        calcStatsFor(p.topicId).analyzed += 1;
        saveState();
      }
      trackGoal('calculation_solution_revealed');
      p.srStatus = p.resolved === 'analyzed'
        ? 'Решение открыто. Задача отмечена как разобранная, а не решённая самостоятельно.'
        : 'Решение открыто.';
    }
    render({ keepScroll: true });
    focusAfterRender('#calcSolution');
    const solEl = $('#calcSolution');
    if (solEl) { try { solEl.scrollIntoView({ block: 'nearest', inline: 'nearest' }); } catch (err) { /* ignore */ } }
  }

  function nextCalcTask() {
    const p = activeCalcProblems();
    if (!p) return;
    p.taskNo += 1;
    resetCalcTask(p);
    render();
    focusAfterRender('#calcAnswer');
  }

  function submitCalcAnswer() {
    const p = activeCalcProblems();
    if (!p || !p.task || p.answeredCorrectly) return;
    const inputEl = $('#calcAnswer');
    if (inputEl) p.input = inputEl.value;
    const task = p.task;
    const ans = task.answer;
    const res = CALC.checkAnswer(task, p.input);
    if (res.status === 'empty' || res.status === 'invalid') {
      p.feedback = {
        kind: 'bad',
        title: res.status === 'empty' ? 'Нужен ответ' : 'Проверь запись',
        text: res.message,
      };
      p.srStatus = p.feedback.title + '. ' + res.message;
      render({ keepScroll: true });
      focusAfterRender('#calcAnswer');
      return;
    }
    const stats = calcStatsFor(p.topicId);
    const tolText = CALC.formatTolerance(ans);
    stats.attempts += 1;
    if (!p.goalStarted) {
      p.goalStarted = true;
      trackGoal('calculation_task_started');
    }
    if (res.ok) {
      stats.correct += 1;
      p.answeredCorrectly = true;
      if (p.resolved === null) {
        p.resolved = 'solved';
        stats.solved += 1;
        trackGoal('calculation_task_solved');
        p.feedback = {
          kind: 'ok', title: 'Верно! Задача решена самостоятельно',
          text: `Ответ в пределах допуска ${tolText}. Задача засчитана в «решённые самостоятельно».`,
        };
      } else {
        p.feedback = {
          kind: 'ok', title: 'Верно! Ответ в пределах допуска',
          text: 'Решение было открыто раньше, поэтому задача остаётся в «разобранных», а не в самостоятельных.',
        };
      }
      p.srStatus = p.feedback.title + '.';
    } else {
      p.wrongAttempts += 1;
      const close = typeof res.diff === 'number' && res.diff <= ans.tolerance * 4;
      if (p.resolved === 'analyzed') {
        p.feedback = {
          kind: 'bad', title: 'Пока неверно',
          text: `Задача уже отмечена как разобранная. Сверь шаги решения и попробуй снова: ответ должен попадать в допуск ${tolText}.`,
        };
      } else if (close) {
        p.feedback = {
          kind: 'bad', title: 'Почти! Но пока мимо',
          text: `До верного ответа совсем немного: число должно попадать в допуск ${tolText}. Проверь округление на последнем шаге.`,
        };
      } else {
        p.feedback = {
          kind: 'bad', title: 'Пока неверно',
          text: `Ответ не попадает в допуск ${tolText}. Проверь единицы и подстановку — можно попробовать снова или открыть подсказку.`,
        };
      }
      p.srStatus = p.feedback.title + '. ' + p.feedback.text;
    }
    saveState();
    render({ keepScroll: true });
    focusAfterRender(p.answeredCorrectly ? '#calcNext' : '#calcAnswer');
  }

  function calcProgressPanelHtml() {
    if (!CALC_TOPICS.length) return '';
    const total = calcTotals();
    const acc = total.attempts ? Math.round((total.correct / total.attempts) * 100) + '%' : '—';
    const rows = CALC_TOPICS.map(t => {
      const st = (state.calc && state.calc[t.id]) || { attempts: 0, correct: 0, solved: 0, analyzed: 0 };
      const a = st.attempts ? Math.round((st.correct / st.attempts) * 100) + '%' : '—';
      return `<li class="calc-progress-row">
        <div class="calc-progress-row-head">
          <span class="calc-progress-name">${escapeHtml(t.title)}</span>
          <span class="calc-progress-acc" title="Доля верных проверок">${a}</span>
        </div>
        <div class="calc-progress-meta">
          <span>самостоятельно: <b>${st.solved}</b></span>
          <span>разобрано: <b>${st.analyzed}</b></span>
          <span>верных проверок: <b>${st.correct}</b> из <b>${st.attempts}</b></span>
        </div>
      </li>`;
    }).join('');
    return `<section class="panel calc-progress-panel" id="calcProgressPanel" aria-labelledby="calcProgressTitle">
      <div class="section-head" style="margin:0 0 8px">
        <h3 class="section-title" id="calcProgressTitle">Расчётные задачи</h3>
        <span class="hint">по темам · без XP</span>
      </div>
      <div class="calc-progress-summary">
        <span class="stat-chip">Самостоятельно: <b>${total.solved}</b></span>
        <span class="stat-chip">Разобрано: <b>${total.analyzed}</b></span>
        <span class="stat-chip">Проверок: <b>${total.attempts}</b></span>
        <span class="stat-chip">Точность: <b>${acc}</b></span>
      </div>
      <ul class="calc-progress-list">${rows}</ul>
      <div class="calc-progress-actions">
        <a class="btn btn-primary btn-sm" href="${calcHubHref()}">${ICON.bolt}<span>Открыть тренажёр «Расчётные задачи»</span></a>
      </div>
    </section>`;
  }

  function calcStepHtml(step, index) {
    return `<li class="calc-step calc-step-${escapeHtml(step.kind)}">
      <span class="calc-step-label">${index + 1}. ${escapeHtml(step.label)}</span>
      <div class="calc-step-text">${escapeHtml(step.text)}</div>
    </li>`;
  }

  function renderCalcProblems() {
    const p = ui.drills.problems;
    if (!p || !p.task) { clearCalcProblems(); return renderDrillsHub(); }
    const task = p.task;
    const topic = CALC_TOPIC_BY_ID.get(p.topicId) || CALC_TOPICS[0];
    const st = calcStatsFor(p.topicId);
    const ans = task.answer;
    const locked = !!p.answeredCorrectly;
    const accuracy = st.attempts ? Math.round((st.correct / st.attempts) * 100) + '%' : '—';
    const topicOptions = CALC_TOPICS.map(t => `<option value="${escapeHtml(t.id)}"${t.id === p.topicId ? ' selected' : ''}>${escapeHtml(t.title)}</option>`).join('');
    const levelOptions = CALC_LEVELS.map(l => `<option value="${escapeHtml(l.id)}"${l.id === p.levelId ? ' selected' : ''}>${escapeHtml(l.title)}</option>`).join('');
    const stepsHtml = task.steps.map(calcStepHtml).join('');
    const fb = p.feedback;
    const feedbackHtml = `<div class="calc-feedback-slot" id="calcFeedback" role="status" aria-live="polite">${fb ? `<div class="feedback calc-feedback ${fb.kind === 'ok' ? 'is-ok' : 'is-bad'}">
        <div class="feedback-head">${fb.kind === 'ok' ? ICON.circleCheck : ICON.circleX}<span>${escapeHtml(fb.title)}</span></div>
        <div class="feedback-exp">${escapeHtml(fb.text)}</div>
      </div>` : ''}</div>`;
    const hintHtml = `<div class="calc-hint-box" id="calcHint"${p.hintShown ? '' : ' hidden'}>
      <span class="calc-hint-ico" aria-hidden="true">${ICON.info}</span>
      <div class="calc-hint-body">
        <div class="calc-hint-title">Подсказка · первый шаг</div>
        <p>${escapeHtml(task.hint)}</p>
      </div>
    </div>`;
    const solutionHtml = `<section class="calc-solution" id="calcSolution" tabindex="-1" aria-labelledby="calcSolutionTitle"${p.solutionShown ? '' : ' hidden'}>
      <div class="calc-solution-head">
        <h3 class="calc-solution-title" id="calcSolutionTitle">Решение по шагам</h3>
        <span class="calc-status-badge${p.resolved === 'analyzed' ? ' is-analyzed' : ''}">${p.resolved === 'analyzed' ? 'Разобрано' : 'Для самопроверки'}</span>
      </div>
      ${p.resolved === 'analyzed' ? `<p class="calc-solution-note">${ICON.info}<span>Решение открыто до верного ответа, поэтому задача отмечена как разобранная, а не решённая самостоятельно.</span></p>` : ''}
      <ol class="calc-steps">${stepsHtml}</ol>
    </section>`;
    const helpText = `Округли ${CALC.roundingText(ans.decimals)}. Допуск: ${CALC.formatTolerance(ans)} (0,5 % от ответа, но не меньше половины последнего разряда). Принимаются запятая и точка: 12,5 или 12.5.${ans.unit ? '' : ' Ответ безразмерный.'}`;
    const nextBtnClass = p.resolved ? 'btn-primary' : 'btn-soft';
    return `<div class="page calc-page">
      <div class="study-top calc-top">
        <button type="button" class="back-btn" data-action="calc-home" aria-keyshortcuts="Escape">${ICON.arrowLeft}<span>Тренажёры</span></button>
        <span class="counter">Задача №${p.taskNo}</span>
      </div>
      <div class="page-head calc-page-head">
        <span class="eyebrow">Тренажёр · расчётные задачи</span>
        <h2 class="page-title">Расчётные задачи</h2>
        <p class="page-sub">Новые числа каждый запуск · ${CALC_TOPICS.length} тем · ${CALC_TEMPLATE_COUNT} шаблонов. Прямая ссылка: <code>#drills/problems</code>.</p>
      </div>
      <section class="panel calc-filters-panel" aria-label="Настройки задачи">
        <div class="calc-filters">
          <label class="calc-filter" for="calcTopic">
            <span class="calc-filter-caption">Тема</span>
            <span class="select-wrap"><select id="calcTopic" class="select">${topicOptions}</select></span>
          </label>
          <label class="calc-filter" for="calcLevel">
            <span class="calc-filter-caption">Сложность</span>
            <span class="select-wrap"><select id="calcLevel" class="select">${levelOptions}</select></span>
          </label>
        </div>
        <p class="hint calc-filter-hint">${escapeHtml(topic.description || '')}</p>
      </section>
      <div class="calc-layout">
        <article class="panel calc-task-card" aria-labelledby="calcTaskTitle">
          <div class="calc-task-meta">
            <span class="calc-badge calc-badge-topic">${escapeHtml(topic.title)}</span>
            <span class="calc-badge">${escapeHtml(task.levelTitle)}</span>
            <span class="calc-badge">${escapeHtml(task.templateTitle)}</span>
          </div>
          <h3 class="calc-task-title" id="calcTaskTitle">Условие задачи</h3>
          <div class="calc-task-text">${escapeHtml(task.prompt)}</div>
          <form class="calc-form" id="calcForm" novalidate autocomplete="off">
            <label class="calc-answer-label" for="calcAnswer">Ответ</label>
            <div class="calc-answer-row">
              <div class="calc-field${fb && fb.kind === 'bad' ? ' is-wrong' : ''}${locked ? ' is-locked' : ''}">
                <input class="calc-input" id="calcAnswer" name="calc-answer" type="text" inputmode="${ans.value < 0 ? 'text' : 'decimal'}" autocomplete="off" autocapitalize="off" autocorrect="off" spellcheck="false" enterkeyhint="done" placeholder="например, 12,5" value="${escapeHtml(p.input)}" aria-describedby="calcHelp calcFeedback" aria-invalid="${fb && fb.kind === 'bad' ? 'true' : 'false'}"${locked ? ' disabled' : ''}>
                ${ans.unit ? `<span class="calc-unit">${escapeHtml(ans.unit)}</span>` : ''}
              </div>
              <button type="submit" class="btn btn-primary calc-check"${locked ? ' disabled' : ''}>${ICON.check}<span>Проверить</span></button>
            </div>
            <p class="calc-help" id="calcHelp">${escapeHtml(helpText)}</p>
          </form>
          ${feedbackHtml}
          <div class="calc-actions">
            <button type="button" class="btn btn-soft" data-action="calc-hint" aria-expanded="${p.hintShown ? 'true' : 'false'}" aria-controls="calcHint">${ICON.info}<span>${p.hintShown ? 'Скрыть подсказку' : 'Подсказка'}</span></button>
            <button type="button" class="btn btn-soft" data-action="calc-solution" aria-expanded="${p.solutionShown ? 'true' : 'false'}" aria-controls="calcSolution"${p.solutionShown ? ' disabled' : ''}>${ICON.eye}<span>${p.solutionShown ? 'Решение показано' : 'Показать решение'}</span></button>
            <button type="button" class="btn ${nextBtnClass} calc-next-btn" id="calcNext" data-action="calc-next">${ICON.arrowRight}<span>Следующая задача</span></button>
          </div>
          ${hintHtml}
          ${solutionHtml}
        </article>
        <aside class="panel calc-side" aria-label="Прогресс по выбранной теме">
          <span class="eyebrow">Прогресс темы</span>
          <h3 class="section-title calc-side-title">${escapeHtml(topic.title)}</h3>
          <div class="calc-stat-grid">
            <div class="calc-stat"><b>${st.solved}</b><span>самостоятельно</span></div>
            <div class="calc-stat"><b>${st.analyzed}</b><span>разобрано</span></div>
            <div class="calc-stat"><b>${st.attempts}</b><span>проверок</span></div>
            <div class="calc-stat"><b>${accuracy}</b><span>точность</span></div>
          </div>
          <p class="hint calc-side-note">Верных проверок: <b>${st.correct}</b> из ${st.attempts}. В «разобранные» попадают задачи, где решение открыли до верного ответа; подсказка самостоятельность не отменяет.</p>
          <p class="calc-xp-note">XP и серия за расчётные задачи не начисляются — прогресс ведётся по темам и не зависит от повторов.</p>
          <a class="btn btn-ghost btn-sm btn-block calc-side-link" href="#progress">${ICON.list}<span>Весь прогресс</span></a>
        </aside>
      </div>
      <p class="sr-only" id="calcSrStatus" role="status" aria-live="polite">${escapeHtml(p.srStatus || '')}</p>
    </div>`;
  }

  // ======================================================================
  // 10. Вкладка «Маршрут»: готовность, рекомендации и диагностика
  // ======================================================================

  function routeStatusFromReadiness(readiness) {
    if (readiness >= 100) return { key: 'done', label: 'Пройдено', icon: ICON.circleCheck };
    if (readiness > 0) return { key: 'progress', label: 'В процессе', icon: ICON.clock };
    return { key: 'todo', label: 'Не начато', icon: ICON.circle };
  }

  function diagnosticTopicResults(diag) {
    const byTopic = new Map();
    if (!diag) return byTopic;
    for (const step of ROUTE_STEPS) byTopic.set(step.topic, { topic: step.topic, total: 0, correct: 0, items: [] });
    const answerById = new Map((diag.answers || []).map(a => [a.id, a]));
    for (const q of DIAGNOSTIC_QUESTIONS) {
      const ans = answerById.get(q.id);
      if (!ans) continue;
      let g = byTopic.get(q.topic);
      if (!g) { g = { topic: q.topic, total: 0, correct: 0, items: [] }; byTopic.set(q.topic, g); }
      g.total++;
      if (ans.correct) g.correct++;
      g.items.push({ q, ans });
    }
    return byTopic;
  }

  function routeExamAction() {
    return {
      kind: 'exam',
      topic: 'mix',
      action: 'start-quiz',
      verb: 'Пройти экзаменационный микс',
      note: '15 случайных вопросов по всему курсу — проверка перед экзаменом.',
    };
  }

  function routeActionForKind(kind, row) {
    const t = row.t;
    const st = row.st;
    const drillMode = row.step.drill && row.step.drill.mode ? row.step.drill.mode : 'spot';
    const drillTitle = DRILL_TITLES[drillMode] || 'Тренажёр';
    if (kind === 'summary') {
      return { kind, topic: t.name, action: 'route-summary', verb: st.read ? 'Повторить конспект' : 'Прочитать конспект', note: 'Сводный конспект, ключевые формулы и типичные ошибки.' };
    }
    if (kind === 'cards') {
      return { kind, topic: t.name, action: 'practice-cards', verb: 'Разобрать карточки', note: 'Отмечено «Знаю»: ' + st.known + ' из ' + st.totalCards + '.' };
    }
    if (kind === 'quiz') {
      return {
        kind, topic: t.name, action: 'practice-quiz',
        verb: st.quizPct > 0 ? 'Улучшить результат квиза' : 'Пройти квиз по теме',
        note: st.best ? 'Лучший результат ' + st.quizPct + '%, цель — 100%.' : 'Вопросы идут в случайном порядке, после каждого — разбор.',
      };
    }
    if (kind === 'drill') {
      return {
        kind, topic: t.name, action: 'route-drill', mode: drillMode,
        verb: 'Закрепить в тренажёре',
        note: 'Тренажёр «' + drillTitle + '» по теме «' + t.name + '».',
      };
    }
    return null;
  }

  function routeActionButton(item, labelHtml, cls) {
    let attrs = 'type="button" class="' + escapeHtml(cls || 'btn btn-soft btn-sm') + '" data-action="' + escapeHtml(item.action) + '"';
    if (item.topic) attrs += ' data-topic="' + escapeHtml(item.topic) + '"';
    if (item.mode) attrs += ' data-mode="' + escapeHtml(item.mode) + '"';
    return '<button ' + attrs + '>' + labelHtml + '</button>';
  }

  function routeActionLabel(item) {
    if (item.kind === 'summary') return 'Открыть конспект';
    if (item.kind === 'cards') return 'Открыть карточки';
    if (item.kind === 'quiz') return 'Начать квиз';
    if (item.kind === 'drill') return 'Начать тренажёр';
    if (item.kind === 'exam') return 'Начать микс';
    return 'Открыть';
  }

  function buildFirstSteps(rows, startRow, allDone) {
    const out = [];
    if (allDone) {
      if (startRow && startRow.t) {
        const dm = startRow.step.drill && startRow.step.drill.mode ? startRow.step.drill.mode : 'spot';
        out.push({ kind: 'summary', topic: startRow.t.name, action: 'route-summary', verb: 'Повторить конспект', note: 'Освежи теорию темы, где диагностика нашла ошибки.' });
        out.push({ kind: 'quiz', topic: startRow.t.name, action: 'practice-quiz', verb: 'Пройти квиз ещё раз', note: 'Закрепи тему, где были ошибки, на новой попытке.' });
        out.push({ kind: 'drill', topic: startRow.t.name, mode: dm, action: 'route-drill', verb: 'Закрепить в тренажёре', note: 'Тренажёр «' + (DRILL_TITLES[dm] || 'Тренажёр') + '» по теме.' });
      } else {
        out.push(routeExamAction());
      }
      return out.slice(0, 3);
    }
    if (!startRow) return out;
    const startIdx = startRow.idx;
    for (let n = 0; n < rows.length && out.length < 3; n++) {
      const row = rows[(startIdx + n) % rows.length];
      if (!row || !row.t || !row.st) continue;
      if (row.st.readiness >= 100) continue;
      if (!row.st.read) {
        out.push(routeActionForKind('summary', row));
        if (out.length >= 3) break;
      }
      if (row.st.known < row.st.totalCards) {
        out.push(routeActionForKind('cards', row));
        if (out.length >= 3) break;
      }
      if (row.st.quizPct < 100) {
        out.push(routeActionForKind('quiz', row));
        if (out.length >= 3) break;
      }
      if (out.length < 3) out.push(routeActionForKind('drill', row));
    }
    if (out.length < 3) out.push(routeExamAction());
    return out.slice(0, 3);
  }

  function getRouteInsight() {
    const rows = ROUTE_STEPS.map((step, idx) => {
      const t = topicMap.get(step.topic) || null;
      const st = t ? topicStats(t) : null;
      const status = st ? routeStatusFromReadiness(st.readiness) : { key: 'todo', label: 'Не начато', icon: ICON.circle };
      return { step, idx, t, st, status };
    });
    const validRows = rows.filter(r => r.t && r.st);
    const doneCount = validRows.filter(r => r.st.readiness >= 100).length;
    const unpassed = validRows.filter(r => r.st.readiness < 100);
    const overall = overallReadiness();
    const diag = state.diagnostic || null;
    const byTopic = diagnosticTopicResults(diag);
    const level = diag ? diagnosticLevel(diag.correct) : null;
    const allDone = unpassed.length === 0;
    let startRow = null;
    let basis = 'sequence';
    let gapRow = null;
    if (unpassed.length) {
      if (diag) {
        if (level.key === 'novice') {
          startRow = unpassed[0];
          basis = 'diagnostic-novice';
        } else {
          gapRow = unpassed.find(r => { const g = byTopic.get(r.step.topic); return !!g && g.total > 0 && g.correct < g.total; }) || null;
          if (gapRow) { startRow = gapRow; basis = 'diagnostic-gap'; }
          else { startRow = unpassed[0]; basis = 'sequence'; }
        }
      } else {
        startRow = unpassed[0];
      }
    } else {
      let reviewRow = null;
      if (diag) {
        for (const r of validRows) {
          const g = byTopic.get(r.step.topic);
          if (g && g.total > 0 && g.correct < g.total) { reviewRow = r; break; }
        }
      }
      startRow = reviewRow || validRows[0] || null;
      basis = reviewRow ? 'review' : 'complete';
    }
    let nextAction = null;
    if (allDone) {
      nextAction = routeExamAction();
    } else if (startRow && startRow.t) {
      const st = startRow.st;
      if (!st.read) nextAction = routeActionForKind('summary', startRow);
      else if (st.known < st.totalCards) nextAction = routeActionForKind('cards', startRow);
      else if (st.quizPct < 100) nextAction = routeActionForKind('quiz', startRow);
      else nextAction = routeActionForKind('drill', startRow);
    }
    const strong = validRows.filter(r => {
      const g = byTopic.get(r.step.topic);
      return !!g && g.total > 0 && g.correct === g.total;
    });
    const attention = validRows.filter(r => {
      const g = byTopic.get(r.step.topic);
      return !!g && g.total > 0 && g.correct < g.total;
    });
    const firstSteps = buildFirstSteps(rows, startRow, allDone);
    return { rows, validRows, doneCount, total: rows.length, unpassed, overall, diag, byTopic, level, allDone, startRow, basis, gapRow, nextAction, strong, attention, firstSteps };
  }

  function routeRecommendationText(ins) {
    const start = ins.startRow;
    if (!start || !start.t) return 'Данных для рекомендации пока недостаточно.';
    const stage = ROUTE_STAGES[start.step.stage] || { title: '' };
    const base = 'Начни с этапа «' + stage.title + '» — темы «' + start.t.name + '».';
    const readiness = 'Сейчас готовность темы — ' + start.st.readiness + '%.';
    if (ins.allDone) {
      if (ins.basis === 'review') {
        return 'Все 10 тем уже пройдены. Для повторения начни с этапа «' + stage.title + '» — темы «' + start.t.name + '»: по диагностике здесь были ошибки. ' + readiness;
      }
      return 'Все 10 тем уже пройдены. Для повторения можно вернуться к этапу «' + stage.title + '» — теме «' + start.t.name + '» или пройти экзаменационный микс. ' + readiness;
    }
    if (ins.basis === 'diagnostic-novice') {
      return base + ' ' + readiness + ' Уровень «Новичок»: двигайся по маршруту с первой непройденной темы, не перескакивая через фундамент.';
    }
    if (ins.basis === 'diagnostic-gap') {
      return base + ' ' + readiness + ' Диагностика нашла пробел именно здесь — это самая ранняя из ещё не пройденных тем, где были ошибки.';
    }
    if (ins.diag) {
      return base + ' ' + readiness + ' По диагностике явных пробелов в ещё не пройденных темах нет — идём по порядку программы.';
    }
    return base + ' ' + readiness + ' Диагностика не пройдена, поэтому рекомендация по умолчанию — первая непройденная тема маршрута.';
  }

  function routeFlowButtonHtml(row, ins, no, kind, title, detail, done, mode) {
    const action = kind === 'summary' ? 'route-summary' : (kind === 'cards' ? 'practice-cards' : (kind === 'quiz' ? 'practice-quiz' : 'route-drill'));
    const next = !!ins.nextAction && ins.nextAction.kind === kind && ins.nextAction.topic === row.t.name && (kind !== 'drill' || (ins.nextAction.mode || '') === (mode || ''));
    let mark;
    if (done) mark = `<span class="route-flow-mark is-done">${ICON.check}<span>готово</span></span>`;
    else if (next) mark = `<span class="route-flow-mark is-next">${ICON.arrowRight}<span>следующий шаг</span></span>`;
    else mark = `<span class="route-flow-mark is-idle" aria-hidden="true">${ICON.arrowRight}</span>`;
    return `<li><button type="button" class="route-flow-btn${done ? ' is-done' : ''}${next ? ' is-next' : ''}" data-action="${action}" data-topic="${escapeHtml(row.t.name)}"${mode ? ` data-mode="${escapeHtml(mode)}"` : ''}>
      <span class="route-flow-no" aria-hidden="true">${no}</span>
      <span class="route-flow-text"><b>${escapeHtml(title)}</b><small>${escapeHtml(detail)}</small></span>
      ${mark}
    </button></li>`;
  }

  function routeStepHtml(row, ins) {
    const stage = ROUTE_STAGES[row.step.stage] || { no: '?', title: '' };
    const t = row.t;
    const st = row.st;
    const isRec = !!ins.startRow && ins.startRow.idx === row.idx;
    const drill = row.step.drill || { mode: 'spot' };
    const drillTitle = DRILL_TITLES[drill.mode] || 'Тренажёр';
    const skills = (row.step.skills || []).map(s => `<li>${escapeHtml(s)}</li>`).join('');
    const cardsDone = st.totalCards > 0 && st.known >= st.totalCards;
    const quizDone = st.quizPct >= 100;
    const flow = [
      routeFlowButtonHtml(row, ins, 1, 'summary', 'Конспект', st.read ? 'Прочитан' : 'Ещё не прочитан', st.read),
      routeFlowButtonHtml(row, ins, 2, 'cards', 'Карточки', 'Изучено «Знаю»: ' + st.known + ' из ' + st.totalCards, cardsDone),
      routeFlowButtonHtml(row, ins, 3, 'quiz', 'Квиз', 'Лучший результат: ' + (st.best ? st.quizPct + '%' : '—'), quizDone),
      routeFlowButtonHtml(row, ins, 4, 'drill', 'Тренажёр', drillTitle, false, drill.mode),
    ].join('');
    const criteria = [
      { done: st.read, text: st.read ? 'Конспект прочитан' : 'Конспект ещё не прочитан' },
      { done: cardsDone, text: 'Карточки: изучено ' + st.known + ' из ' + st.totalCards },
      { done: quizDone, text: st.best ? 'Квиз: лучший результат ' + st.quizPct + '% из 100%' : 'Квиз: ещё не пройден' },
    ].map(c => `<li class="${c.done ? 'is-done' : ''}"><span class="route-check-ico" aria-hidden="true">${c.done ? ICON.check : ''}</span><span>${escapeHtml(c.text)}</span></li>`).join('');
    return `<article class="route-step${isRec ? ' is-recommended' : ''}" id="route-step-${row.idx + 1}" aria-labelledby="route-step-title-${row.idx + 1}">
      <header class="route-step-head">
        <span class="route-step-no" aria-hidden="true">${String(row.idx + 1).padStart(2, '0')}</span>
        <div class="route-step-headmain">
          <div class="route-step-meta">Этап ${escapeHtml(stage.no)} · ${escapeHtml(stage.title)} · шаг ${row.idx + 1} из ${ROUTE_STEPS.length}</div>
          <h4 class="route-step-title" id="route-step-title-${row.idx + 1}">${escapeHtml(t.name)}</h4>
        </div>
        <span class="route-status is-${row.status.key}">${row.status.icon}<span>${escapeHtml(row.status.label)}</span></span>
        ${isRec ? `<span class="route-rec">${ICON.target}<span>Рекомендуемый старт</span></span>` : ''}
      </header>
      <div class="route-step-body">
        <div class="route-step-info">
          <p class="route-why">${escapeHtml(row.step.why)}</p>
          <div class="route-block">
            <h5 class="route-block-title">Что освоить</h5>
            <ul class="route-skills-list">${skills}</ul>
          </div>
        </div>
        <div class="route-step-do">
          <div class="route-block">
            <h5 class="route-block-title">Порядок работы</h5>
            <ol class="route-flow">${flow}</ol>
          </div>
          <div class="route-ready">
            <div class="route-ready-head"><span class="route-block-title">Готовность темы</span><b class="route-ready-pct">${st.readiness}%</b></div>
            <div class="progress-line" role="img" aria-label="Готовность темы: ${st.readiness}%"><i style="width:${st.readiness}%"></i></div>
            <ul class="route-checks">${criteria}</ul>
            <p class="route-criterion"><b>Критерий готовности:</b> 100% — конспект прочитан, все карточки (${st.totalCards}) отмечены «Знаю», лучший результат квиза — 100%.</p>
          </div>
        </div>
      </div>
    </article>`;
  }

  function renderRouteStages(ins) {
    return ROUTE_STAGES.map((stage, si) => {
      const rows = ins.rows.filter(r => r.step.stage === si);
      const stageOverall = rows.length ? Math.round(rows.reduce((sum, r) => sum + (r.st ? r.st.readiness : 0), 0) / rows.length) : 0;
      const stageDone = rows.filter(r => r.st && r.st.readiness >= 100).length;
      return `<section class="route-stage" aria-labelledby="route-stage-${stage.id}">
        <div class="route-stage-head">
          <span class="route-stage-no">Этап ${escapeHtml(stage.no)}</span>
          <div class="route-stage-main">
            <h3 class="route-stage-title" id="route-stage-${stage.id}">${escapeHtml(stage.title)}</h3>
            <p class="route-stage-lead">${escapeHtml(stage.lead)}</p>
            <p class="route-stage-meta">Пройдено ${stageDone} из ${rows.length} тем · готовность этапа ${stageOverall}%</p>
          </div>
        </div>
        <div class="route-steps">${rows.map(r => routeStepHtml(r, ins)).join('')}</div>
      </section>`;
    }).join('');
  }

  function renderRouteSummary(ins) {
    const counts = { done: 0, progress: 0, todo: 0 };
    ins.rows.forEach(r => { if (r.st && counts[r.status.key] != null) counts[r.status.key]++; });
    const next = ins.nextAction;
    let nextHtml = '';
    if (next) {
      const nextTitle = next.verb + (next.kind !== 'exam' && next.topic ? ' · ' + next.topic : '');
      nextHtml = `<div class="route-next">
        <div class="route-next-label">${ICON.target}<span>Следующий рекомендуемый шаг</span></div>
        <div class="route-next-title">${escapeHtml(nextTitle)}</div>
        <p class="route-next-sub">${escapeHtml(next.note)}</p>
        ${routeActionButton(next, `<span>${escapeHtml(routeActionLabel(next))}</span>${ICON.arrowRight}`, 'btn btn-primary')}
      </div>`;
    }
    return `<section class="panel route-overview" aria-labelledby="routeOverviewTitle">
      <div class="route-overview-top">
        <div class="route-overview-main">
          <span class="eyebrow">Общий прогресс</span>
          <h3 class="route-overview-title" id="routeOverviewTitle">Пройдено <b>${ins.doneCount}</b> из <b>${ins.total}</b> тем</h3>
          <p class="route-overview-sub">Среднее по всем ${ins.total} темам. Готовность та же, что на вкладке «Прогресс»: 35% за прочитанный конспект + 30% за изученные карточки + 35% за лучший результат квиза.</p>
        </div>
        <span class="route-big">${ins.overall}%</span>
      </div>
      <div class="progress-line" role="progressbar" aria-valuemin="0" aria-valuemax="100" aria-valuenow="${ins.overall}" aria-label="Общая готовность маршрута: ${ins.overall}%"><i style="width:${ins.overall}%"></i></div>
      <div class="route-legend">
        <span class="route-legend-item"><span class="route-dot is-done" aria-hidden="true"></span>Пройдено: ${counts.done}</span>
        <span class="route-legend-item"><span class="route-dot is-progress" aria-hidden="true"></span>В процессе: ${counts.progress}</span>
        <span class="route-legend-item"><span class="route-dot is-todo" aria-hidden="true"></span>Не начато: ${counts.todo}</span>
      </div>
      ${nextHtml}
    </section>`;
  }

  function diagnosticIntroHtml() {
    return `<section class="panel diag-panel diag-intro" aria-labelledby="diagTitle">
      <div class="diag-head">
        <span class="diag-ico" aria-hidden="true">${ICON.target}</span>
        <div class="diag-headmain">
          <span class="eyebrow">Входная диагностика</span>
          <h3 class="diag-title" id="diagTitle">С чего начать?</h3>
        </div>
      </div>
      <p class="diag-lede">Короткая самопроверка перед стартом: 12 вопросов с одним правильным ответом из четырёх, разной сложности и по всем 10 темам. Ответы можно менять до завершения, подсказок и таймера нет.</p>
      <p class="diag-note"><b>Это самопроверка для выбора старта.</b> Она не влияет на XP, ранги, карточки, квизы, статистику тренажёров и уже накопленный прогресс. На каждую тему приходится 1–2 вопроса, поэтому результат — ориентир, а не точный диагноз.</p>
      <div class="diag-meta">
        <span class="stat-chip">12 вопросов</span>
        <span class="stat-chip">≈ 10–15 минут</span>
        <span class="stat-chip">10 тем</span>
        <span class="stat-chip">без подсказок</span>
      </div>
      <div class="diag-actions">
        <button type="button" class="btn btn-primary" data-action="diag-start">${ICON.target}<span>Начать диагностику</span></button>
        <button type="button" class="btn btn-ghost" data-action="diag-skip">Пропустить</button>
      </div>
    </section>`;
  }

  function diagnosticSkippedHtml() {
    return `<section class="panel diag-panel diag-intro is-skipped" aria-labelledby="diagTitle">
      <div class="diag-head">
        <span class="diag-ico" aria-hidden="true">${ICON.target}</span>
        <div class="diag-headmain">
          <span class="eyebrow">Входная диагностика</span>
          <h3 class="diag-title" id="diagTitle">Диагностика пропущена</h3>
        </div>
      </div>
      <p class="diag-note">Можно сразу идти по полному маршруту: он показывает все 10 тем и подсказывает следующий шаг. Диагностика не влияет на прогресс — вернись к ней в любой момент.</p>
      <div class="diag-actions">
        <button type="button" class="btn btn-primary" data-action="diag-start">${ICON.target}<span>Пройти диагностику</span></button>
      </div>
    </section>`;
  }

  function diagnosticActiveHtml(d) {
    const total = DIAGNOSTIC_QUESTIONS.length;
    const idx = Math.min(Math.max(0, d.idx | 0), total - 1);
    const q = DIAGNOSTIC_QUESTIONS[idx];
    const chosen = d.answers[q.id];
    const hasChosen = chosen !== null && chosen !== undefined;
    const barPct = Math.round((idx / total) * 100);
    const keys = ['А', 'Б', 'В', 'Г'];
    const options = q.options.map((opt, i) => {
      const id = 'diag-opt-' + q.id + '-' + i;
      return `<label class="diag-option" for="${id}">
        <input type="radio" id="${id}" name="diag-option" value="${i}"${chosen === i ? ' checked' : ''}>
        <span class="diag-option-key" aria-hidden="true">${keys[i]}</span>
        <span class="diag-option-text">${inlineMd(opt)}</span>
      </label>`;
    }).join('');
    return `<section class="panel diag-panel diag-active" id="diagActive" aria-labelledby="diagLegend">
      <div class="diag-progress-head">
        <span class="eyebrow">Входная диагностика</span>
        <span class="diag-progress-text">Вопрос <b>${idx + 1}</b> из ${total}</span>
      </div>
      <div class="progress-line" aria-hidden="true"><i style="width:${barPct}%"></i></div>
      <div class="diag-tags">
        <span class="chip-topic"><span>${escapeHtml(q.topic)}</span></span>
        <span class="diag-diff">Сложность: ${escapeHtml(q.difficulty)}</span>
        <span class="hint">один правильный ответ</span>
      </div>
      <fieldset class="diag-fieldset">
        <legend class="diag-legend" id="diagLegend">${inlineMd(q.question)}</legend>
        <div class="diag-options">${options}</div>
      </fieldset>
      <div class="diag-nav">
        <button type="button" class="btn btn-ghost" data-action="diag-prev"${idx === 0 ? ' disabled' : ''}>${ICON.arrowLeft}<span>Назад</span></button>
        <button type="button" class="btn btn-primary" id="diagNext" data-action="diag-next"${hasChosen ? '' : ' disabled'}>
          <span>${idx + 1 >= total ? 'Показать результат' : 'Далее'}</span>${ICON.arrowRight}
        </button>
      </div>
      <div class="diag-foot">
        <button type="button" class="link-btn" data-action="diag-cancel">Прервать диагностику</button>
        <span class="hint">Ответы этой попытки сохранятся только после завершения. На XP и прогресс диагностика не влияет.</span>
      </div>
    </section>`;
  }

  function diagnosticResultHtml(ins) {
    const d = state.diagnostic;
    if (!d) return diagnosticIntroHtml();
    const level = ins.level || diagnosticLevel(d.correct);
    const strong = ins.strong;
    const attention = ins.attention;
    const tagHtml = (rows, kind) => `<div class="diag-topic-tags">${rows.map(r => {
      const g = ins.byTopic.get(r.step.topic) || { correct: 0, total: 0 };
      return `<span class="diag-topic-tag is-${kind}">${kind === 'strong' ? ICON.check : ICON.alert}<span>${escapeHtml(r.step.topic)}</span><b>${g.correct}/${g.total}</b></span>`;
    }).join('')}</div>`;
    const strongHtml = strong.length ? tagHtml(strong, 'strong') : '<p class="hint">Тем без ошибок пока нет — для старта это нормально.</p>';
    const attentionHtml = attention.length ? tagHtml(attention, 'attention') : '<p class="hint">Ошибок нет: все темы отвечены верно. Для уверенности пройди квизы и тренажёры.</p>';
    const stepsHtml = ins.firstSteps.map((s, i) => `<li class="diag-step">
      <span class="diag-step-no" aria-hidden="true">${i + 1}</span>
      <div class="diag-step-main">
        <div class="diag-step-title"><b>${escapeHtml(s.verb)}</b>${s.kind !== 'exam' && s.topic ? ' · ' + escapeHtml(s.topic) : ''}</div>
        <p class="diag-step-sub">${escapeHtml(s.note)}</p>
      </div>
      ${routeActionButton(s, 'Открыть', 'btn btn-soft btn-sm diag-step-btn')}
    </li>`).join('');
    const reviewTopics = ins.rows.filter(r => {
      const g = ins.byTopic.get(r.step.topic);
      return !!g && g.total > 0;
    });
    const reviewHtml = reviewTopics.map(r => {
      const g = ins.byTopic.get(r.step.topic);
      const items = g.items.map(({ q, ans }) => {
        const ok = ans.selected === q.correct_index;
        const selectedText = q.options[ans.selected] !== undefined ? q.options[ans.selected] : '';
        return `<div class="diag-review-item ${ok ? 'is-ok' : 'is-wrong'}">
          <div class="diag-review-head">
            <span class="diag-review-verdict">${ok ? ICON.circleCheck : ICON.circleX}<span>${ok ? 'Верно' : 'Ошибка'}</span></span>
            <span class="diag-diff">${escapeHtml(q.difficulty)}</span>
          </div>
          <div class="diag-review-q">${inlineMd(q.question)}</div>
          <p class="diag-review-answer"><b>Твой ответ:</b> ${inlineMd(selectedText)}${ok ? ' — верно.' : ''}</p>
          ${ok ? '' : `<p class="diag-review-answer"><b>Правильный ответ:</b> ${inlineMd(q.options[q.correct_index])}</p>`}
          <p class="diag-review-answer"><b>${ok ? 'Почему верно:' : 'Почему ошибка:'}</b> ${inlineMd(q.explanation)}</p>
          <p class="diag-review-source"><b>Источник:</b> ${escapeHtml(q.source)}</p>
        </div>`;
      }).join('');
      return `<div class="diag-review-topic">
        <div class="diag-review-topic-head">
          <span class="diag-review-topic-title">${escapeHtml(r.step.topic)}</span>
          <span class="diag-review-topic-meta">Верно: <b>${g.correct}</b> из ${g.total}</span>
        </div>
        ${items}
      </div>`;
    }).join('');
    return `<section class="panel diag-panel diag-result" id="diagResult" aria-labelledby="diagTitle">
      <div class="diag-progress-head">
        <span class="eyebrow" id="diagTitle">Входная диагностика · результат</span>
      </div>
      <div class="diag-result-top">
        <div class="diag-score" aria-label="Правильных ответов: ${d.correct} из ${d.total}"><b>${d.correct}</b> <span>из ${d.total}</span> <small>правильных ответов</small></div>
        <div class="diag-result-main">
          <div class="diag-level">Уровень: <b>${escapeHtml(level.label)}</b></div>
          <p class="diag-level-note">${escapeHtml(level.note)}</p>
        </div>
      </div>
      <p class="diag-note"><b>Это ориентир, а не диагноз:</b> на каждую тему приходится 1–2 вопроса. Сильная тема здесь — та, где все её вопросы отвечены верно; тема, требующая внимания, — та, где есть хотя бы одна ошибка.</p>
      <div class="diag-verdict-grid">
        <div class="diag-verdict is-strength">
          <h4 class="diag-verdict-title">${ICON.circleCheck}<span>Сильные темы</span></h4>
          ${strongHtml}
        </div>
        <div class="diag-verdict is-attention">
          <h4 class="diag-verdict-title">${ICON.alert}<span>Темы, требующие внимания</span></h4>
          ${attentionHtml}
        </div>
      </div>
      <div class="diag-reco">
        <div class="diag-reco-label">${ICON.target}<span>Рекомендация: с чего начать</span></div>
        <p class="diag-reco-text">${escapeHtml(routeRecommendationText(ins))}</p>
        ${ins.nextAction ? `<div class="diag-reco-action">${routeActionButton(ins.nextAction, `<span>${escapeHtml(routeActionLabel(ins.nextAction))}</span>${ICON.arrowRight}`, 'btn btn-primary btn-sm')}</div>` : ''}
      </div>
      <div class="diag-block">
        <h4 class="diag-subtitle">Первые три учебных шага</h4>
        <ol class="diag-steps">${stepsHtml}</ol>
      </div>
      <div class="diag-block">
        <h4 class="diag-subtitle">Разбор по темам</h4>
        <p class="hint">Здесь видно, где ответ верный, где ошибка и почему. Вопросы и темы идут в порядке маршрута.</p>
        <div class="diag-review">${reviewHtml}</div>
      </div>
      <div class="diag-actions">
        <button type="button" class="btn btn-soft" data-action="diag-start">${ICON.refresh}<span>Пройти диагностику заново</span></button>
      </div>
    </section>`;
  }

  function renderDiagnosticPanel(ins) {
    if (ui.route.diag && ui.route.diag.phase === 'active') return diagnosticActiveHtml(ui.route.diag);
    if (state.diagnostic) return diagnosticResultHtml(ins);
    if (ui.route.skipped) return diagnosticSkippedHtml();
    return diagnosticIntroHtml();
  }

  function renderRoute() {
    const ins = getRouteInsight();
    return `<div class="page route-page">
      <div class="page-head">
        <span class="eyebrow">Ориентация</span>
        <h2 class="page-title">Маршрут</h2>
        <p class="page-sub">С чего начать общую химию, что изучать дальше и как отслеживать продвижение по всей программе. Темы не заблокированы: открывай любую, а маршрут подскажет следующий шаг.</p>
      </div>
      ${renderRouteSummary(ins)}
      ${renderDiagnosticPanel(ins)}
      <div class="route-stages">${renderRouteStages(ins)}</div>
    </div>`;
  }

  function focusActiveDiagnostic() {
    const wrap = $('#diagActive');
    if (!wrap) return;
    try { wrap.scrollIntoView({ block: 'start', behavior: 'auto' }); } catch (err) { /* ignore */ }
    const target = wrap.querySelector('input[type="radio"]:checked') || wrap.querySelector('input[type="radio"]');
    if (target) {
      try { target.focus({ preventScroll: true }); } catch (err) { /* ignore */ }
    }
  }

  function startDiagnostic() {
    ui.route.diag = { phase: 'active', idx: 0, answers: {} };
    ui.route.skipped = false;
    render();
    focusActiveDiagnostic();
  }

  function skipDiagnostic() {
    ui.route.diag = null;
    ui.route.skipped = true;
    render({ keepScroll: true });
  }

  function cancelDiagnostic() {
    ui.route.diag = null;
    render();
  }

  function diagPrev() {
    const d = ui.route.diag;
    if (!d || d.phase !== 'active' || d.idx <= 0) return;
    d.idx--;
    render();
    focusActiveDiagnostic();
  }

  function finishDiagnostic() {
    const d = ui.route.diag;
    if (!d || d.phase !== 'active') return;
    const rawAnswers = DIAGNOSTIC_QUESTIONS.map(q => ({ id: q.id, selected: d.answers[q.id] }));
    if (rawAnswers.some(a => a.selected === null || a.selected === undefined)) return;
    const parsed = normalizeDiagnostic({ completedAt: Date.now(), answers: rawAnswers });
    if (!parsed) return;
    state.diagnostic = parsed;
    saveState();
    ui.route.diag = null;
    render();
    const res = $('#diagResult');
    if (res) {
      try { res.scrollIntoView({ block: 'start', behavior: 'auto' }); } catch (err) { /* ignore */ }
    }
    showToast('Диагностика завершена: ' + parsed.correct + ' из ' + parsed.total + ' · ' + parsed.level, 'ok');
  }

  function diagNext() {
    const d = ui.route.diag;
    if (!d || d.phase !== 'active') return;
    const q = DIAGNOSTIC_QUESTIONS[d.idx];
    if (!q) return;
    const sel = d.answers[q.id];
    if (sel === null || sel === undefined) return;
    if (d.idx + 1 >= DIAGNOSTIC_QUESTIONS.length) {
      finishDiagnostic();
      return;
    }
    d.idx++;
    render();
    focusActiveDiagnostic();
  }

  // ======================================================================
  // 11. Вкладка «Прогресс»
  // ======================================================================

  function mistakesPanelHtml() {
    const active = activeMistakeList();
    const quizPoolCount = active.filter(m => m.kind === 'q' || m.kind === 's' || m.kind === 'b').length;
    const byTopic = new Map();
    const items = state.items || {};
    for (const key of Object.keys(items)) {
      const it = items[key];
      if (!it) continue;
      const ref = mistakeRef(key);
      if (!ref || !ref.topic) continue;
      let g = byTopic.get(ref.topic);
      if (!g) { g = { topic: ref.topic, w: 0, r: 0 }; byTopic.set(ref.topic, g); }
      g.w += it.w || 0;
      g.r += it.r || 0;
    }
    const weak = Array.from(byTopic.values())
      .filter(g => g.w > 0)
      .sort((a, b) => {
        if (b.w !== a.w) return b.w - a.w;
        const ra = a.w / (a.w + a.r || 1);
        const rb = b.w / (b.w + b.r || 1);
        return rb - ra;
      })
      .slice(0, 5);
    const weakest = weak.length ? (topicMap.get(weak[0].topic) || ensureTopic(weak[0].topic)) : null;
    const top = active.slice().sort((a, b) => (b.w - a.w) || ((b.t || 0) - (a.t || 0))).slice(0, 8);
    const weakHtml = weak.length
      ? weak.map(g => {
        const t = topicMap.get(g.topic) || ensureTopic(g.topic);
        const total = g.w + g.r;
        const p = total ? Math.round((g.w / total) * 100) : 0;
        return `<div class="mist-weak-row">
          <div class="mist-weak-top">${topicChip(t)}<span class="mist-weak-meta">×${g.w} · верно ${g.r} · ${p}% ошибок</span></div>
          <span class="mist-weak-bar"><i style="width:${p}%"></i></span>
        </div>`;
      }).join('')
      : '<p class="hint">Ошибок по темам пока нет.</p>';
    const topHtml = top.length
      ? top.map(m => {
        const t = topicMap.get(m.topic) || ensureTopic(m.topic);
        return `<div class="mist-item">
          <div class="mist-item-head">
            <span class="mist-item-type">${escapeHtml(m.type)}</span>
            ${topicChip(t)}
            <span class="mist-item-count">×${m.w} · верно ${m.r}</span>
          </div>
          <div class="mist-item-text">${inlineMd(m.text)}</div>
        </div>`;
      }).join('')
      : '<p class="hint">Активных ошибок нет — пройди квиз или тренажёр, и ошибки появятся здесь.</p>';
    return `<section class="panel mist-panel">
      <div class="section-head" style="margin:0 0 8px">
        <h3 class="section-title">Работа над ошибками</h3>
        <span class="hint">повтор до двух верных подряд</span>
      </div>
      <div class="mist-summary">
        <span class="stat-chip">Активных ошибок: <b>${active.length}</b></span>
        <span class="stat-chip">Слабая тема: <b>${weakest ? escapeHtml(weakest.short) : '—'}</b></span>
      </div>
      <h4 class="mist-sub">Слабые темы</h4>
      <div class="mist-weak-list">${weakHtml}</div>
      <h4 class="mist-sub">Топ ошибок</h4>
      <div class="mist-top-list">${topHtml}</div>
      <div class="mist-actions">
        <button type="button" class="btn btn-primary" data-action="start-mistakes"${quizPoolCount ? '' : ' disabled'}>${ICON.refresh}<span>Работа над ошибками (${quizPoolCount})</span></button>
        <button type="button" class="btn btn-ghost" data-action="mistakes-reset">${ICON.x}<span>Сбросить статистику ошибок</span></button>
        <button type="button" class="btn btn-ghost" data-action="open-keys">${ICON.info}<span>Горячие клавиши и управление</span></button>
      </div>
    </section>`;
  }

  function renderProgress() {
    const ri = getRankInfo(state.xp);
    const ov = overallReadiness();
    const readCount = TOPICS.filter(t => state.read[t.name]).length;
    const knownCards = TICKETS.filter(t => state.cards[t.file] === 'know').length;
    const repeatCards = TICKETS.filter(t => state.cards[t.file] === 'repeat').length;

    let bestTopicPct = 0;
    let quizPassed = 0;
    for (const t of TOPICS) {
      const b = state.quizBest[t.name];
      if (b) {
        quizPassed++;
        if (b.pct > bestTopicPct) bestTopicPct = b.pct;
      }
    }

    const drillAnswered = state.drills.spot.answered + state.drills.blitz.answered;
    const drillCorrect = state.drills.spot.correct + state.drills.blitz.correct;
    const drillTotal = drillAnswered + state.drills.match.matched + state.drills.match.mistakes;
    const drillGood = drillCorrect + state.drills.match.matched;
    const drillDone = drillAnswered + state.drills.match.matched;
    const calcAll = calcTotals();

    const rows = TOPICS.map(t => {
      const st = topicStats(t);
      const readW = st.read ? READY_WEIGHTS.read : 0;
      const cardsW = st.totalCards ? READY_WEIGHTS.cards * (st.known / st.totalCards) : 0;
      const quizW = READY_WEIGHTS.quiz * (st.quizPct / 100);
      const seg = [];
      if (readW > 0) seg.push(`<i class="s-read" style="width:${readW.toFixed(2)}%"></i>`);
      if (cardsW > 0) seg.push(`<i class="s-cards" style="width:${cardsW.toFixed(2)}%"></i>`);
      if (quizW > 0) seg.push(`<i class="s-quiz" style="width:${quizW.toFixed(2)}%"></i>`);
      return `<div class="ready-row">
        <div class="ready-row-top">
          ${topicBadge(t)}
          <span class="ready-row-name">${escapeHtml(t.name)}</span>
          <span class="ready-row-pct">${st.readiness}%</span>
        </div>
        <div class="ready-seg" role="img" aria-label="Готовность темы: ${st.readiness}%">${seg.join('')}</div>
        <div class="ready-row-sub">
          <span>${st.read ? 'конспект прочитан' : 'конспект не прочитан'}</span>
          <span>карточки: ${st.known}/${st.totalCards}</span>
          <span>квиз: ${st.quizPct ? st.quizPct + '%' : '—'}</span>
        </div>
      </div>`;
    }).join('');

    const tiles = [
      {
        val: `${readCount}<small> / ${TOPICS.length}</small>`,
        label: 'разделов прочитано',
      },
      {
        val: `${knownCards}<small> / ${TICKETS.length}</small>`,
        label: `карточек изучено · на повторении: ${repeatCards}`,
      },
      {
        val: `${quizPassed}<small> / ${TOPICS.length}</small>`,
        label: `тем с квизом · лучший балл ${bestTopicPct ? bestTopicPct + '%' : '—'}`,
      },
      {
        val: state.examBest ? `${state.examBest.pct}%` : '—',
        label: state.examBest
          ? `экзаменационный микс · попыток: ${state.examBest.attempts}`
          : 'экзаменационный микс ещё не пройден',
      },
      {
        val: `${state.streak.best}`,
        label: `рекорд серии подряд · сейчас ${state.streak.current}`,
      },
      {
        val: `${drillDone}`,
        label: `упражнений в тренажёрах · точность ${drillTotal ? pct(drillGood, drillTotal) + '%' : '—'}`,
      },
      {
        val: `${calcAll.solved}`,
        label: `расчётных задач решено самостоятельно · разобрано: ${calcAll.analyzed} · проверок: ${calcAll.attempts}`,
      },
    ].map(t => `<div class="stat-tile"><div class="stat-val">${t.val}</div><div class="stat-label">${escapeHtml(t.label)}</div></div>`).join('');

    return `<div class="page">
      <div class="page-head">
        <span class="eyebrow">Итоги</span>
        <h2 class="page-title">Прогресс</h2>
        <p class="page-sub">Ранг растёт с каждым верным ответом, а готовность темы складывается из конспекта, карточек и квиза.</p>
      </div>

      <div class="rank-card">
        <div class="rank-top">
          <span class="rank-emblem">${ICON.medal}</span>
          <div class="rank-info">
            <div class="eyebrow">Ранг · ступень ${ri.idx + 1} из ${RANKS.length}</div>
            <div class="rank-title">${escapeHtml(ri.cur.name)}</div>
            <div class="rank-note">${escapeHtml(ri.cur.note)}</div>
          </div>
          <div class="rank-xp"><b>${state.xp}</b><span>XP</span></div>
        </div>
        <div class="rank-bar" role="progressbar" aria-valuemin="0" aria-valuemax="100" aria-valuenow="${ri.pct}" aria-label="Прогресс до следующего ранга"><i style="width:${ri.pct}%"></i></div>
        <div class="rank-next">
          <span>${ri.next ? 'Следующий ранг: «' + escapeHtml(ri.next.name) + '»' : 'Максимальный ранг достигнут'}</span>
          <b>${ri.next ? 'ещё ' + ri.left + ' XP' : 'MAX'}</b>
        </div>
      </div>

      <section class="panel readiness-panel">
        <div class="section-head" style="margin:0 0 4px">
          <h3 class="section-title">Готовность к экзамену</h3>
          <span class="hint">среднее по темам</span>
        </div>
        <div class="ready-hero">
          <span class="ready-big">${ov}%</span>
          <span class="progress-line"><i style="width:${ov}%"></i></span>
        </div>
        <p class="hint">Формула темы: 35% за прочитанный конспект + 30% за изученные карточки + 35% за лучший балл в квизе.</p>
        <div class="legend-row">
          <span class="legend-item"><span class="legend-dot s-read"></span>конспект · 35%</span>
          <span class="legend-item"><span class="legend-dot s-cards"></span>карточки · 30%</span>
          <span class="legend-item"><span class="legend-dot s-quiz"></span>квиз · 35%</span>
        </div>
        <div class="topic-ready-list">${rows}</div>
      </section>

      <div class="stats-grid">${tiles}</div>

      ${calcProgressPanelHtml()}

      ${mistakesPanelHtml()}

      <section class="panel transfer-panel">
        <h3>Перенос прогресса</h3>
        <p class="hint">Скопируй код на телефоне и вставь на ноутбуке (или наоборот) — перенесутся XP, темы, карточки, квизы, серии, статистика тренажёров (включая расчётные задачи) и результат диагностики.</p>
        <div class="transfer-actions">
          <button type="button" class="btn btn-soft" data-action="export-code">${ICON.copy}<span>Экспорт кода прогресса</span></button>
          <button type="button" class="btn btn-soft" data-action="import-code">${ICON.upload}<span>Импорт кода</span></button>
        </div>
      </section>

      <button type="button" class="reset-link" data-action="reset-progress">Сбросить весь прогресс</button>
    </div>`;
  }

  // ======================================================================
  // 12. Экспорт / импорт прогресса (компактный Base64 JSON)
  // ======================================================================

  const EXPORT_PREFIX = 'CHEM1.';

  function bytesToB64(bytes) {
    let bin = '';
    for (let i = 0; i < bytes.length; i++) bin += String.fromCharCode(bytes[i]);
    return btoa(bin);
  }

  function b64ToBytes(b64) {
    const bin = atob(b64);
    const bytes = new Uint8Array(bin.length);
    for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
    return bytes;
  }

  function utf8ToB64(str) {
    if (typeof TextEncoder !== 'undefined') return bytesToB64(new TextEncoder().encode(str));
    return btoa(unescape(encodeURIComponent(str)));
  }

  function b64ToUtf8(b64) {
    const bytes = b64ToBytes(b64);
    if (typeof TextDecoder !== 'undefined') return new TextDecoder('utf-8', { fatal: true }).decode(bytes);
    return decodeURIComponent(escape(atob(b64)));
  }

  function stateToCompact() {
    const r = [];
    TOPICS.forEach((t, i) => { if (state.read[t.name]) r.push(i); });
    const c = [];
    TICKETS.forEach((t, i) => {
      const st = state.cards[t.file];
      if (st === 'know') c.push([i, state.cardXp[t.file] ? 3 : 2]);
      else if (st === 'repeat') c.push([i, 1]);
    });
    const q = [];
    TOPICS.forEach((t, i) => {
      const b = state.quizBest[t.name];
      if (b) q.push([i, b.pct, b.correct, b.total, b.attempts]);
    });
    const e = state.examBest
      ? [state.examBest.pct, state.examBest.correct, state.examBest.total, state.examBest.attempts]
      : null;
    const d = [
      state.drills.spot.answered, state.drills.spot.correct,
      state.drills.blitz.answered, state.drills.blitz.correct,
      state.drills.match.matched, state.drills.match.mistakes, state.drills.match.batches,
    ];
    const ca = {};
    let hasCalc = false;
    for (const t of CALC_TOPICS) {
      const x = state.calc && state.calc[t.id];
      if (!x) continue;
      if (x.attempts || x.correct || x.solved || x.analyzed) {
        ca[t.id] = [x.attempts, x.correct, x.solved, x.analyzed];
        hasCalc = true;
      }
    }
    const mi = {};
    const items = state.items || {};
    for (const key of Object.keys(items)) {
      const it = items[key];
      if (!it || !(it.w > 0)) continue;
      mi[key] = [it.w, it.r, it.c, it.t];
    }
    const tr = {};
    const runs = state.ticketRuns || {};
    for (const key of Object.keys(runs)) {
      const x = runs[key];
      if (!x) continue;
      tr[key] = {
        attempts: x.attempts,
        bestKnown: x.bestKnown,
        total: x.total,
        lastSeconds: x.lastSeconds,
        lastAt: x.lastAt,
      };
    }
    const dg = state.diagnostic
      ? {
        t: state.diagnostic.completedAt,
        a: DIAGNOSTIC_QUESTIONS.map(q => {
          const ans = state.diagnostic.answers.find(x => x.id === q.id);
          return ans ? ans.selected : null;
        }),
      }
      : null;
    const compact = {
      v: 2,
      x: state.xp,
      r,
      c,
      q,
      e,
      d,
      s: [state.streak.current, state.streak.best],
      mi,
      tr,
      t: Date.now(),
    };
    if (hasCalc) compact.ca = ca;
    if (dg) compact.dg = dg;
    return compact;
  }

  function buildExportCode() {
    return EXPORT_PREFIX + utf8ToB64(JSON.stringify(stateToCompact()));
  }

  function compactToState(p) {
    if (!p || typeof p !== 'object' || Array.isArray(p)) throw new Error('Пустой код прогресса');
    if (p.v !== 1 && p.v !== 2 && p.v !== undefined) throw new Error('Код создан в несовместимой версии');
    if (!('x' in p) && !('r' in p) && !('c' in p) && !('q' in p)) throw new Error('Это не код прогресса IHateChemistry');

    const raw = defaultState();
    raw.xp = p.x;
    if (Array.isArray(p.r)) {
      for (const i of p.r) {
        const t = TOPICS[Number(i)];
        if (t) raw.read[t.name] = 1;
      }
    }
    if (Array.isArray(p.c)) {
      for (const entry of p.c) {
        if (!Array.isArray(entry)) continue;
        const t = TICKETS[Number(entry[0])];
        if (!t) continue;
        const code = Number(entry[1]);
        if (code === 1) {
          raw.cards[t.file] = 'repeat';
        } else if (code === 2 || code === 3) {
          raw.cards[t.file] = 'know';
          if (code === 3) raw.cardXp[t.file] = 1;
        }
      }
    }
    if (Array.isArray(p.q)) {
      for (const row of p.q) {
        if (!Array.isArray(row)) continue;
        const t = TOPICS[Number(row[0])];
        if (!t) continue;
        raw.quizBest[t.name] = { pct: row[1], correct: row[2], total: row[3], attempts: row[4] };
      }
    }
    if (Array.isArray(p.e)) {
      raw.examBest = { pct: p.e[0], correct: p.e[1], total: p.e[2], attempts: p.e[3] };
    }
    if (Array.isArray(p.d)) {
      raw.drills.spot = { answered: p.d[0], correct: p.d[1] };
      raw.drills.blitz = { answered: p.d[2], correct: p.d[3] };
      raw.drills.match = { matched: p.d[4], mistakes: p.d[5], batches: p.d[6] };
    }
    if (p.ca && typeof p.ca === 'object' && !Array.isArray(p.ca)) {
      for (const t of CALC_TOPICS) {
        const row = p.ca[t.id];
        if (!Array.isArray(row)) continue;
        raw.calc[t.id] = { attempts: row[0], correct: row[1], solved: row[2], analyzed: row[3] };
      }
    }
    if (Array.isArray(p.s)) {
      raw.streak = { current: p.s[0], best: p.s[1] };
    }
    if (p.mi && typeof p.mi === 'object' && !Array.isArray(p.mi)) {
      for (const key of Object.keys(p.mi)) {
        const row = p.mi[key];
        if (!Array.isArray(row)) continue;
        raw.items[key] = { w: row[0], r: row[1], c: row[2], t: row[3] };
      }
    }
    if (p.tr && typeof p.tr === 'object' && !Array.isArray(p.tr)) {
      for (const key of Object.keys(p.tr)) {
        const row = p.tr[key];
        if (!row || typeof row !== 'object') continue;
        raw.ticketRuns[key] = {
          attempts: row.attempts,
          bestKnown: row.bestKnown,
          total: row.total,
          lastSeconds: row.lastSeconds,
          lastAt: row.lastAt,
        };
      }
    }
    if (p.dg && typeof p.dg === 'object' && !Array.isArray(p.dg) && Array.isArray(p.dg.a)) {
      raw.diagnostic = {
        completedAt: p.dg.t,
        answers: DIAGNOSTIC_QUESTIONS.map((q, i) => ({ id: q.id, selected: p.dg.a[i] })),
      };
    }
    raw.updatedAt = Date.now();
    return normalizeState(raw);
  }

  function parseImportCode(input) {
    let code = String(input == null ? '' : input).trim();
    if (!code) throw new Error('Вставь код прогресса');
    code = code.replace(/\s+/g, '');
    code = code.replace(/^CHEM\d+\./i, '');
    code = code.replace(/-/g, '+').replace(/_/g, '/').replace(/=+$/, '');
    const pad = code.length % 4;
    if (pad === 1) throw new Error('Код повреждён: неверная длина');
    if (pad) code += '='.repeat(4 - pad);
    if (!/^[A-Za-z0-9+/]+={0,2}$/.test(code)) throw new Error('Код содержит недопустимые символы');

    let json;
    try {
      json = b64ToUtf8(code);
    } catch (err) {
      throw new Error('Не удалось декодировать Base64 — проверь, что код скопирован целиком');
    }
    let payload;
    try {
      payload = JSON.parse(json);
    } catch (err) {
      throw new Error('Внутри кода нет данных прогресса');
    }
    return compactToState(payload);
  }

  function hasProgress(s) {
    if (!s) return false;
    return s.xp > 0 ||
      Object.keys(s.read).length > 0 ||
      Object.keys(s.cards).length > 0 ||
      Object.keys(s.quizBest).length > 0 ||
      !!s.examBest ||
      s.streak.best > 0 ||
      s.drills.spot.answered > 0 ||
      s.drills.blitz.answered > 0 ||
      s.drills.match.matched > 0 ||
      CALC_TOPICS.some(t => {
        const x = s.calc && s.calc[t.id];
        return !!x && (x.attempts > 0 || x.correct > 0 || x.solved > 0 || x.analyzed > 0);
      }) ||
      Object.keys(s.items).length > 0 ||
      Object.keys(s.ticketRuns).length > 0 ||
      !!s.diagnostic;
  }

  function summaryOfState(s) {
    const readN = TOPICS.filter(t => s.read[t.name]).length;
    const knowN = TICKETS.filter(t => s.cards[t.file] === 'know').length;
    const diag = s.diagnostic ? ` · диагностика: ${s.diagnostic.level} (${s.diagnostic.correct}/${s.diagnostic.total})` : '';
    const calcDone = CALC_TOPICS.reduce((n, t) => {
      const x = s.calc && s.calc[t.id];
      return n + (x ? (x.solved || 0) + (x.analyzed || 0) : 0);
    }, 0);
    const calcPart = calcDone ? ` · расчётных задач: ${calcDone}` : '';
    return `${s.xp} XP · тем прочитано: ${readN}/${TOPICS.length} · карточек изучено: ${knowN}/${TICKETS.length}${diag}${calcPart}`;
  }

  function applyImportedState(next) {
    state = normalizeState(next);
    saveState();
    resetTabRoot('summaries');
    resetTabRoot('cards');
    resetTabRoot('quizzes');
    resetTabRoot('drills');
    ui.route.diag = null;
    ui.route.skipped = false;
    ui.drills.result = null;
    lastShownXp = state.xp;
    closeModal();
    updateHeader(false);
    render();
    window.scrollTo(0, 0);
    showToast('Прогресс импортирован: ' + state.xp + ' XP', 'ok');
  }

  function resetProgress() {
    const ok = window.confirm('Сбросить весь прогресс? XP, прочитанные темы, карточки, квизы, серии, статистика тренажёров (включая расчётные задачи) и результат диагностики будут удалены. Сначала можно сделать экспорт кода.');
    if (!ok) return;
    state = defaultState();
    saveState();
    resetTabRoot('summaries');
    resetTabRoot('cards');
    resetTabRoot('quizzes');
    resetTabRoot('drills');
    ui.route.diag = null;
    ui.route.skipped = false;
    ui.drills.result = null;
    lastShownXp = 0;
    updateHeader(false);
    render();
    window.scrollTo(0, 0);
    showToast('Прогресс сброшен', 'ok');
  }

  function copyText(text, textareaEl) {
    const done = () => showToast('Код скопирован в буфер обмена', 'ok');
    const fallback = () => {
      let ok = false;
      if (textareaEl) {
        try {
          textareaEl.focus();
          textareaEl.select();
          textareaEl.setSelectionRange(0, textareaEl.value.length);
          ok = document.execCommand('copy');
        } catch (err) { ok = false; }
      }
      if (ok) done();
      else showToast('Не удалось скопировать автоматически — код выделен, скопируй вручную');
    };
    if (navigator.clipboard && navigator.clipboard.writeText && window.isSecureContext) {
      navigator.clipboard.writeText(text).then(done, fallback);
    } else {
      fallback();
    }
  }

  // ======================================================================
  // 12b. Справочник: шпаргалки, формулы, реакции, термины
  // ======================================================================

  const REF_SECTIONS = [
    { id: 'cheatsheets', label: 'Шпаргалки' },
    { id: 'formulas', label: 'Формулы' },
    { id: 'reactions', label: 'Реакции' },
    { id: 'terms', label: 'Термины' },
    { id: 'tables', label: 'Таблицы' },
  ];

  let refMathRetries = 0;
  let refMathTimer = null;

  function scheduleReferenceMathRetry() {
    if (refMathTimer || refMathRetries >= 15) return;
    refMathRetries++;
    refMathTimer = setTimeout(() => {
      refMathTimer = null;
      if (window.katex && typeof window.katex.render === 'function') {
        renderReferenceMath($('#app'));
      } else {
        scheduleReferenceMathRetry();
      }
    }, 450);
  }

  function fitReferenceMath(root) {
    if (!root) return;
    const nodes = root.querySelectorAll('.ref-math.is-rendered');
    for (const el of nodes) {
      if (!el.clientWidth) continue;
      el.style.removeProperty('font-size');
      const available = el.clientWidth;
      const natural = el.scrollWidth;
      if (available > 0 && natural > available + 1) {
        let current = 16;
        try { current = parseFloat(window.getComputedStyle(el).fontSize) || 16; } catch (err) { current = 16; }
        const target = Math.max(current * 0.5, current * (available / natural) - 0.3);
        el.style.fontSize = target.toFixed(2) + 'px';
      }
    }
  }

  function renderReferenceMath(root) {
    if (!root) return;
    const nodes = root.querySelectorAll('.ref-math');
    if (!nodes.length) return;
    if (!window.katex || typeof window.katex.render !== 'function') {
      scheduleReferenceMathRetry();
      return;
    }
    refMathRetries = 0;
    for (const el of nodes) {
      const tex = el.getAttribute('data-latex') || '';
      const display = el.getAttribute('data-display') !== 'inline';
      try {
        window.katex.render(tex, el, { displayMode: display, throwOnError: true, strict: 'ignore', trust: false });
        el.classList.add('is-rendered');
        el.classList.remove('is-failed');
      } catch (err) {
        el.classList.add('is-failed');
        el.classList.remove('is-rendered');
        el.innerHTML = '<code>' + escapeHtml(tex) + '</code>';
        if (window.console && console.warn) console.warn('KaTeX reference render error:', el.getAttribute('data-formula-id') || '', err && err.message ? err.message : err);
      }
    }
    fitReferenceMath(root);
  }

  function fitReferenceMathForPrint(root) {
    if (!root) return;
    const nodes = root.querySelectorAll('.ref-math.is-rendered');
    const targetWidth = 640; // печатная область A4 с учётом полей и внутренних отступов карточек
    for (const el of nodes) {
      el.style.removeProperty('font-size');
      const natural = el.scrollWidth;
      if (!natural) continue;
      let current = 16;
      try { current = parseFloat(window.getComputedStyle(el).fontSize) || 16; } catch (err) { current = 16; }
      if (natural > targetWidth) {
        const target = Math.max(current * 0.5, current * (targetWidth / natural) - 0.3);
        el.style.fontSize = target.toFixed(2) + 'px';
      }
    }
  }

  function refSourceHtml(sources) {
    const list = Array.isArray(sources) ? sources : [];
    const seen = new Set();
    return list.map(src => {
      const topic = src && src.topic ? String(src.topic) : '';
      if (!topic || !topicMap.has(topic) || seen.has(topic)) return '';
      seen.add(topic);
      return `<button type="button" class="ref-source-link" data-action="route-summary" data-topic="${escapeHtml(topic)}" title="Открыть конспект темы «${escapeHtml(topic)}»">${ICON.book}<span>Конспект: ${escapeHtml(topic)}</span></button>`;
    }).join('');
  }

  function refControlsHtml(section) {
    if (section !== 'formulas') return '';
    const current = ui.reference.topic || 'all';
    const opts = [`<option value="all"${current === 'all' ? ' selected' : ''}>Все темы</option>`].concat(
      TOPICS.map(t => `<option value="${escapeHtml(t.name)}"${current === t.name ? ' selected' : ''}>${escapeHtml(t.name)}</option>`)
    ).join('');
    const hide = !!ui.reference.hideExplanations;
    const total = FORMULAS.length + COMPOUNDS.length;
    const shown = (current === 'all' ? FORMULAS.length : FORMULAS.filter(f => f.topic === current).length)
      + (current === 'all' ? COMPOUNDS.length : COMPOUNDS.filter(c => c.topic === current).length);
    return `<div class="ref-controls" id="refControls">
      <div class="ref-filter-field">
        <label for="refTopic">Тема</label>
        <div class="select-wrap ref-select-wrap"><select id="refTopic" class="select">${opts}</select></div>
      </div>
      <button type="button" class="btn btn-ghost btn-sm ref-explain-toggle${hide ? ' is-active' : ''}" id="refToggleExplain" data-action="ref-toggle-explain" aria-pressed="${hide}">${ICON.eye}<span>${hide ? 'Показать пояснения' : 'Скрыть пояснения'}</span></button>
      <span class="ref-controls-meta" aria-live="polite">${shown === total ? 'Все ' + total : shown + ' из ' + total} ${plural(shown, 'формула', 'формулы', 'формул')}</span>
    </div>`;
  }

  function cheatCardHtml(sheet, index) {
    const defs = Array.isArray(sheet.keyDefinitions) ? sheet.keyDefinitions : [];
    const pitfalls = Array.isArray(sheet.pitfalls) ? sheet.pitfalls : [];
    const formulas = (Array.isArray(sheet.formulaIds) ? sheet.formulaIds : []).map(id => FORMULA_BY_ID.get(String(id))).filter(Boolean);
    const self = sheet.selfCheck || {};
    const defsHtml = defs.map(d => `<div class="cheat-def"><dt>${inlineMd(d.term)}</dt><dd>${inlineMd(d.definition)}</dd></div>`).join('');
    const formulasHtml = formulas.map(f => `<div class="cheat-formula">
      <span class="cheat-formula-name">${escapeHtml(f.name)}</span>
      <span class="ref-math ref-math-inline" data-latex="${escapeHtml(f.latex)}" data-display="inline" data-formula-id="${escapeHtml(f.id)}"><code class="ref-math-fallback">${escapeHtml(f.latex)}</code></span>
    </div>`).join('');
    const pitfallsHtml = pitfalls.map(p => `<li>${inlineMd(p)}</li>`).join('');
    return `<article class="ref-card cheat-card" id="ref-cheat-${escapeHtml(sheet.id)}" data-cheat-id="${escapeHtml(sheet.id)}">
      <header class="cheat-head">
        <span class="cheat-no" aria-hidden="true">${String(index + 1).padStart(2, '0')}</span>
        <div class="cheat-head-main">
          <h3 class="cheat-title">${escapeHtml(sheet.title || sheet.topic)}</h3>
          <span class="cheat-topic">${escapeHtml(sheet.topic)}</span>
        </div>
      </header>
      <section class="cheat-section cheat-main">
        <h4 class="cheat-label">Главная идея</h4>
        <p>${inlineMd(sheet.mainIdea || '')}</p>
      </section>
      <section class="cheat-section">
        <h4 class="cheat-label">Ключевые определения</h4>
        <dl class="cheat-defs">${defsHtml}</dl>
      </section>
      ${formulasHtml ? `<section class="cheat-section">
        <h4 class="cheat-label">Формулы</h4>
        <div class="cheat-formulas">${formulasHtml}</div>
      </section>` : ''}
      <section class="cheat-section">
        <h4 class="cheat-label">Типичные ошибки</h4>
        <ul class="cheat-pitfalls">${pitfallsHtml}</ul>
      </section>
      <section class="cheat-section cheat-selfcheck">
        <h4 class="cheat-label">Самопроверка</h4>
        <p class="cheat-question">${inlineMd(self.question || '')}</p>
        <details class="ref-details cheat-answer">
          <summary>Показать ответ</summary>
          <p>${inlineMd(self.answer || '')}</p>
        </details>
      </section>
      <footer class="ref-card-foot">${refSourceHtml(sheet.source)}</footer>
    </article>`;
  }

  function renderCheatsheets() {
    if (!CHEAT_SHEETS.length) return refEmpty('Шпаргалки не загружены', 'Проверьте подключение reference/cheatsheets.js.');
    const ordered = CHEAT_SHEETS.slice().sort((a, b) => topicPos(a.topic) - topicPos(b.topic));
    return `<div class="ref-cheat-list">${ordered.map((s, i) => cheatCardHtml(s, i)).join('')}</div>`;
  }

  function formulaCardHtml(f, hide) {
    const symbols = (Array.isArray(f.symbols) ? f.symbols : []).map(s => `<li>${inlineMd(s)}</li>`).join('');
    const aliases = Array.isArray(f.aliases) && f.aliases.length
      ? `<p class="ref-aliases"><span class="ref-label">Синонимы:</span> ${f.aliases.map(a => escapeHtml(a)).join(' · ')}</p>` : '';
    return `<article class="ref-card ref-formula-card" id="ref-formula-${escapeHtml(f.id)}" data-formula-id="${escapeHtml(f.id)}">
      <header class="ref-card-head">
        <div class="ref-card-title-wrap">
          <h3 class="ref-card-title">${escapeHtml(f.name)}</h3>
          <span class="ref-card-id">${escapeHtml(f.id)}</span>
        </div>
      </header>
      <div class="ref-math" data-latex="${escapeHtml(f.latex)}" data-formula-id="${escapeHtml(f.id)}"><code class="ref-math-fallback">${escapeHtml(f.latex)}</code></div>
      <p class="ref-plain"><span class="ref-label">Запись:</span> ${escapeHtml(f.plain)}</p>
      <div class="ref-explain"${hide ? ' hidden' : ''}>
        <div class="ref-explain-block">
          <div class="ref-block-label">Назначение</div>
          <p>${inlineMd(f.purpose)}</p>
        </div>
        <div class="ref-explain-block">
          <div class="ref-block-label">Символы и единицы</div>
          <ul class="ref-symbol-list">${symbols}</ul>
        </div>
        <div class="ref-explain-block">
          <div class="ref-block-label">Условия применения</div>
          <p>${inlineMd(f.conditions)}</p>
        </div>
        ${aliases}
      </div>
      ${hide ? `<p class="ref-selfcheck-note">${ICON.eye}<span>Самопроверка: пояснения скрыты. Вспомните смысл формулы, затем нажмите «Показать пояснения».</span></p>` : ''}
      <footer class="ref-card-foot">${refSourceHtml(f.source)}</footer>
    </article>`;
  }

  function renderFormulas() {
    if (!FORMULAS.length && !COMPOUNDS.length) return refEmpty('Формулы не загружены', 'Проверьте подключение reference/formulas.js.');
    const current = ui.reference.topic || 'all';
    const hide = !!ui.reference.hideExplanations;
    const list = current === 'all' ? FORMULAS : FORMULAS.filter(f => f.topic === current);
    const compounds = (current === 'all' ? COMPOUNDS.slice() : COMPOUNDS.filter(c => c.topic === current))
      .sort((a, b) => topicPos(a.topic) - topicPos(b.topic) || String(a.name).localeCompare(String(b.name), 'ru'));
    if (!list.length && !compounds.length) return refEmpty('В этой теме пока нет формул', 'Выберите другую тему в фильтре.');
    const groups = TOPICS.map(topic => ({
      topic,
      items: list.filter(f => f.topic === topic.name),
    })).filter(g => g.items.length);
    const known = new Set(TOPICS.map(t => t.name));
    const rest = list.filter(f => !known.has(f.topic));
    if (rest.length) groups.push({ topic: { name: rest[0].topic, short: rest[0].topic }, items: rest });
    const formulaSections = groups.map(g => `<section class="ref-group" aria-labelledby="ref-group-${slugId(g.topic.name)}">
      <div class="ref-group-head">
        <h3 class="ref-group-title" id="ref-group-${slugId(g.topic.name)}">${escapeHtml(g.topic.name)}</h3>
        <span class="ref-group-count">${countWord(g.items.length, 'формула', 'формулы', 'формул')}</span>
      </div>
      <div class="ref-formula-grid">${g.items.map(f => formulaCardHtml(f, hide)).join('')}</div>
    </section>`).join('');
    const compoundsSection = compounds.length ? `<section class="ref-group ref-compounds-group" aria-labelledby="ref-compounds-title">
      <div class="ref-group-head">
        <h3 class="ref-group-title" id="ref-compounds-title">Формулы веществ</h3>
        <span class="ref-group-count">${countWord(compounds.length, 'вещество', 'вещества', 'веществ')}</span>
      </div>
      <p class="hint ref-compounds-lead">Короткие карточки распространённых веществ: формула, название, синонимы и пояснение. Их можно найти поиском по формуле или названию.</p>
      <div class="ref-compound-grid">${compounds.map(compoundCardHtml).join('')}</div>
    </section>` : '';
    return formulaSections + compoundsSection;
  }

  function compoundCardHtml(c) {
    const syn = Array.isArray(c.synonyms) ? c.synonyms.filter(Boolean) : [];
    return `<article class="ref-card ref-compound-card" id="ref-compound-${escapeHtml(c.id)}" data-compound-id="${escapeHtml(c.id)}" data-formula="${escapeHtml(c.formula)}">
      <header class="ref-card-head">
        <div class="ref-card-title-wrap">
          <h3 class="ref-card-title">${escapeHtml(c.name)}</h3>
          <span class="ref-card-id">${escapeHtml(c.id)}</span>
        </div>
        <span class="ref-pill ref-compound-topic">${escapeHtml(c.topic || '')}</span>
      </header>
      <div class="ref-compound-formula" aria-label="Химическая формула ${escapeHtml(c.formula)}">${molarFormulaHtml(c.formula)}</div>
      ${syn.length ? `<p class="ref-aliases"><span class="ref-label">Синонимы:</span> ${syn.map(escapeHtml).join(' · ')}</p>` : ''}
      <p class="ref-compound-note">${inlineMd(c.note || '')}</p>
    </article>`;
  }

  function slugId(value) {
    let hash = 0;
    const str = String(value || '');
    for (let i = 0; i < str.length; i++) hash = ((hash << 5) - hash + str.charCodeAt(i)) | 0;
    return 'g' + Math.abs(hash).toString(36);
  }

  function chargeHtml(charge) {
    const q = Number(charge) || 0;
    if (!q) return '';
    const mag = Math.abs(q);
    const sign = q > 0 ? '+' : '−';
    return `<sup>${mag === 1 ? '' : mag}${sign}</sup>`;
  }

  function molarFormulaHtml(formula) {
    return escapeHtml(formula == null ? '' : formula).replace(/([A-Za-z\)\]])(\d+)/g, '$1<sub>$2</sub>');
  }

  function speciesHtml(sp) {
    const coef = Number(sp.coef) || 1;
    const phase = sp.phase === 's' ? '↓' : sp.phase === 'g' ? '↑' : '';
    return `<span class="reaction-species">${coef !== 1 ? `<span class="reaction-coef">${coef}</span>` : ''}${molarFormulaHtml(sp.formula)}${chargeHtml(sp.charge)}${phase ? `<span class="reaction-phase">${phase}</span>` : ''}</span>`;
  }

  function reactionSideHtml(side) {
    return (Array.isArray(side) ? side : []).map(sp => speciesHtml(sp)).join('<span class="reaction-plus"> + </span>');
  }

  function speciesPlain(sp) {
    const coef = Number(sp.coef) || 1;
    const q = Number(sp.charge) || 0;
    const charge = q ? (Math.abs(q) === 1 ? '' : Math.abs(q)) + (q > 0 ? '+' : '-') : '';
    return (coef !== 1 ? coef : '') + String(sp.formula || '') + charge;
  }

  function reactionPlainText(r) {
    return (r.reactants || []).map(speciesPlain).join(' + ') + (r.reversible ? ' ⇌ ' : ' → ') + (r.products || []).map(speciesPlain).join(' + ');
  }

  function reactionCardHtml(r) {
    return `<article class="ref-card ref-reaction-card" id="ref-reaction-${escapeHtml(r.id)}" data-reaction-id="${escapeHtml(r.id)}">
      <header class="ref-card-head">
        <h3 class="ref-card-title">${escapeHtml(r.title)}</h3>
        <span class="ref-pill ${r.reversible ? 'is-reversible' : 'is-irreversible'}">${r.reversible ? 'Обратимая' : 'Необратимая'}</span>
      </header>
      <div class="ref-equation" role="math" aria-label="${escapeHtml(reactionPlainText(r))}">
        <span class="reaction-side">${reactionSideHtml(r.reactants)}</span>
        <span class="reaction-arrow" aria-hidden="true">${r.reversible ? '⇌' : '→'}</span>
        <span class="reaction-side">${reactionSideHtml(r.products)}</span>
      </div>
      <dl class="ref-meta-list">
        <div><dt>Тип</dt><dd>${inlineMd(r.type || '')}</dd></div>
        <div><dt>Условия</dt><dd>${inlineMd(r.conditions || '')}</dd></div>
        ${r.note ? `<div><dt>Примечание</dt><dd>${inlineMd(r.note)}</dd></div>` : ''}
      </dl>
      <footer class="ref-card-foot">${refSourceHtml(r.source)}</footer>
    </article>`;
  }

  function renderReactions() {
    if (!REACTIONS.length) return refEmpty('Реакции не загружены', 'Проверьте подключение reference/reactions.js.');
    const groups = TOPICS.map(topic => ({ topic, items: REACTIONS.filter(r => r.topic === topic.name) })).filter(g => g.items.length);
    const known = new Set(TOPICS.map(t => t.name));
    const rest = REACTIONS.filter(r => !known.has(r.topic));
    if (rest.length) groups.push({ topic: { name: rest[0].topic }, items: rest });
    return groups.map(g => `<section class="ref-group" aria-labelledby="ref-rgroup-${slugId(g.topic.name)}">
      <div class="ref-group-head">
        <h3 class="ref-group-title" id="ref-rgroup-${slugId(g.topic.name)}">${escapeHtml(g.topic.name)}</h3>
        <span class="ref-group-count">${countWord(g.items.length, 'уравнение', 'уравнения', 'уравнений')}</span>
      </div>
      <div class="ref-reaction-list">${g.items.map(reactionCardHtml).join('')}</div>
    </section>`).join('');
  }

  function refRelatedHtml(term) {
    const formulas = (Array.isArray(term.relatedFormulas) ? term.relatedFormulas : []).map(id => FORMULA_BY_ID.get(String(id))).filter(Boolean);
    const reactions = (Array.isArray(term.relatedReactions) ? term.relatedReactions : []).map(id => REACTION_BY_ID.get(String(id))).filter(Boolean);
    if (!formulas.length && !reactions.length) return '';
    const fHtml = formulas.map(f => `<button type="button" class="ref-related-link" data-action="ref-goto-formula" data-id="${escapeHtml(f.id)}"><span class="ref-related-kind">Формула</span><span>${escapeHtml(f.name)}</span></button>`).join('');
    const rHtml = reactions.map(r => `<button type="button" class="ref-related-link" data-action="ref-goto-reaction" data-id="${escapeHtml(r.id)}"><span class="ref-related-kind">Реакция</span><span>${escapeHtml(r.title)}</span></button>`).join('');
    return `<div class="ref-related"><span class="ref-related-label">Связанные материалы</span><div class="ref-related-links">${fHtml}${rHtml}</div></div>`;
  }

  function termCardHtml(term) {
    const syn = (Array.isArray(term.synonyms) ? term.synonyms : []).filter(Boolean);
    const synHtml = syn.length
      ? `<div class="ref-term-syn"><span class="ref-label">Синонимы:</span> ${syn.map(s => escapeHtml(s)).join(' · ')}</div>` : '';
    return `<article class="ref-card ref-term-card" id="ref-term-${escapeHtml(term.id)}" data-term-id="${escapeHtml(term.id)}">
      <header class="ref-card-head">
        <h3 class="ref-card-title">${escapeHtml(term.term)}</h3>
      </header>
      ${synHtml}
      <p class="ref-term-def">${inlineMd(term.definition)}</p>
      ${refRelatedHtml(term)}
      <footer class="ref-card-foot">${refSourceHtml(term.source)}</footer>
    </article>`;
  }

  function renderTerms() {
    if (!TERMS.length) return refEmpty('Термины не загружены', 'Проверьте подключение reference/terms.js.');
    const groups = TOPICS.map(topic => ({ topic, items: TERMS.filter(t => t.topic === topic.name) })).filter(g => g.items.length);
    const known = new Set(TOPICS.map(t => t.name));
    const rest = TERMS.filter(t => !known.has(t.topic));
    if (rest.length) groups.push({ topic: { name: rest[0].topic }, items: rest });
    return groups.map(g => `<section class="ref-group" aria-labelledby="ref-tgroup-${slugId(g.topic.name)}">
      <div class="ref-group-head">
        <h3 class="ref-group-title" id="ref-tgroup-${slugId(g.topic.name)}">${escapeHtml(g.topic.name)}</h3>
        <span class="ref-group-count">${countWord(g.items.length, 'термин', 'термина', 'терминов')}</span>
      </div>
      <div class="ref-term-list">${g.items.map(termCardHtml).join('')}</div>
    </section>`).join('');
  }

  function refEmpty(title, text) {
    return `<div class="empty-state">${ICON.book}<div class="empty-title">${escapeHtml(title)}</div><p class="hint">${escapeHtml(text)}</p></div>`;
  }

  function renderTables() {
    const hasPeriodic = !!(PERIODIC && PERIODIC_LIST.length);
    const hasSol = !!SOLUBILITY;
    if (!hasPeriodic && !hasSol) {
      return refEmpty('Таблицы не загружены', 'Проверьте файлы periodic_data.js, solubility_data.js и atomic_weights.js рядом с index.html.');
    }
    const cards = [];
    if (hasPeriodic) {
      cards.push(`<button type="button" class="ref-table-card ref-table-card-periodic" data-action="open-periodic" aria-haspopup="dialog">
        <span class="ref-table-card-icon" aria-hidden="true">
          <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="4" width="4" height="4" rx=".8"/><rect x="10" y="4" width="4" height="4" rx=".8"/><rect x="17" y="4" width="4" height="4" rx=".8"/><rect x="3" y="10" width="4" height="4" rx=".8"/><rect x="10" y="10" width="4" height="4" rx=".8"/><rect x="17" y="10" width="4" height="4" rx=".8"/><rect x="3" y="16" width="4" height="4" rx=".8"/><rect x="10" y="16" width="4" height="4" rx=".8"/></svg>
        </span>
        <span class="ref-table-card-eyebrow">Периодическая система</span>
        <span class="ref-table-card-title">Таблица Менделеева</span>
        <span class="ref-table-card-text">Все 118 элементов в короткой 18-колоночной форме: периоды, группы, отдельные ряды лантаноидов и актиноидов. В клетке — символ, Z, русское название и атомная масса; клик по клетке открывает карточку элемента.</span>
        <span class="ref-table-card-meta"><span class="ref-table-chip">118 элементов</span><span class="ref-table-chip">7 периодов · 18 групп</span><span class="ref-table-chip">IUPAC/CIAAW 2024</span></span>
        <span class="ref-table-card-cta">Открыть таблицу <span aria-hidden="true">→</span></span>
      </button>`);
    }
    if (hasSol) {
      cards.push(`<button type="button" class="ref-table-card ref-table-card-sol" data-action="open-solubility" aria-haspopup="dialog">
        <span class="ref-table-card-icon" aria-hidden="true">
          <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3.2c3.3 4.1 5.6 7 5.6 10.2a5.6 5.6 0 0 1-11.2 0C6.4 10.2 8.7 7.3 12 3.2z"/><path d="M8.3 14.6c.5 1.8 1.8 2.8 3.7 2.9"/></svg>
        </span>
        <span class="ref-table-card-eyebrow">Вода · 20–25 °C</span>
        <span class="ref-table-card-title">Растворимость</span>
        <span class="ref-table-card-text">16 катионов × 12 анионов: средние соли, кислоты (столбец H⁺) и основания (строка OH⁻). Обозначения Р/М/Н/—, источник и условия — внутри окна; подсветка строки и столбца, карточка каждой клетки, липкие заголовки.</span>
        <span class="ref-table-card-meta"><span class="ref-table-chip">16 × 12 = 192 клетки</span><span class="ref-table-chip">ФИПИ · ЕГЭ-2026</span><span class="ref-table-chip">Р / М / Н / —</span></span>
        <span class="ref-table-card-cta">Открыть таблицу <span aria-hidden="true">→</span></span>
      </button>`);
    }
    return `<div class="ref-tables-page">
      <div class="ref-tables-intro">
        <span class="eyebrow">Справочник · таблицы</span>
        <h3 class="ref-tables-title">Две таблицы, которые всегда под рукой</h3>
        <p class="ref-tables-lead">Открываются в одном окне поверх страницы; на телефоне — на весь экран. Внутри — легенда, источник и условия, клавиатурная навигация и карточка каждого элемента или клетки.</p>
      </div>
      <div class="ref-table-grid">${cards.join('')}</div>
    </div>`;
  }

  function renderReference() {
    if (!CHEAT_SHEETS.length && !FORMULAS.length && !REACTIONS.length && !TERMS.length && !(PERIODIC && PERIODIC_LIST.length) && !SOLUBILITY) {
      return `<div class="page reference-page"><div class="page-head"><span class="eyebrow">Справочник</span><h2 class="page-title">Справочник</h2></div>${refEmpty('Данные справочника не загружены', 'Проверьте файлы в папке reference/ рядом с index.html.')}</div>`;
    }
    if (!REF_SECTIONS.some(s => s.id === ui.reference.section)) ui.reference.section = 'cheatsheets';
    const section = ui.reference.section;
    const hide = section === 'formulas' && !!ui.reference.hideExplanations;
    const canPrint = section === 'cheatsheets' || section === 'formulas';
    let content = '';
    if (section === 'formulas') content = renderFormulas();
    else if (section === 'reactions') content = renderReactions();
    else if (section === 'terms') content = renderTerms();
    else if (section === 'tables') content = renderTables();
    else content = renderCheatsheets();
    const tabsHtml = REF_SECTIONS.map(s => `<button type="button" class="seg-btn ref-tab${s.id === section ? ' is-active' : ''}" data-action="ref-section" data-section="${s.id}" aria-pressed="${s.id === section}"><span>${s.label}</span></button>`).join('');
    return `<div class="page reference-page${hide ? ' is-selfcheck' : ''}" data-ref-section="${escapeHtml(section)}">
      <div class="ref-top">
        <div class="ref-top-main">
          <span class="eyebrow">Справочник</span>
          <h2 class="page-title">Справочник</h2>
          <p class="page-sub">${CHEAT_SHEETS.length} шпаргалок · ${FORMULAS.length} расчётных формул · ${COMPOUNDS.length} формул веществ · ${REACTIONS.length} реакций · ${TERMS.length} терминов · 2 таблицы. Всё — из конспектов, карточек и study pack.</p>
        </div>
        ${canPrint ? `<button type="button" class="btn btn-ghost ref-print-btn" data-action="ref-print">${ICON.print}<span>Печать</span></button>` : ''}
      </div>
      <div class="ref-tabs" role="group" aria-label="Разделы справочника">${tabsHtml}</div>
      ${refControlsHtml(section)}
      <div class="ref-content" id="refContent">${content}</div>
    </div>`;
  }

  function focusAfterRender(selector) {
    const el = selector ? $(selector) : null;
    if (!el) return;
    try { el.focus({ preventScroll: true }); } catch (err) { try { el.focus(); } catch (e2) { /* ignore */ } }
  }

  function scrollToReferenceAnchor(id) {
    const target = id ? document.getElementById(id) : null;
    if (!target) return;
    target.classList.add('is-ref-highlight');
    try { target.scrollIntoView({ block: 'start' }); } catch (err) { target.scrollIntoView(); }
    setTimeout(() => target.classList.remove('is-ref-highlight'), 1800);
  }

  function prepareReferencePrint() {
    if (activeTab !== 'reference') return;
    const root = $('#app');
    if (!root) return;
    if (!document.body.classList.contains('is-printing-reference')) {
      document.body.classList.add('is-printing-reference');
      root.querySelectorAll('details.ref-details').forEach(d => {
        d.dataset.refWasOpen = d.open ? '1' : '0';
        d.open = true;
      });
      root.querySelectorAll('.ref-explain[hidden]').forEach(el => {
        el.dataset.refWasHidden = '1';
        el.hidden = false;
      });
    }
    fitReferenceMath(root);
    fitReferenceMathForPrint(root);
  }

  function cleanupReferencePrint() {
    if (!document.body.classList.contains('is-printing-reference')) return;
    document.body.classList.remove('is-printing-reference');
    const root = $('#app');
    if (root) {
      root.querySelectorAll('details.ref-details[data-ref-was-open]').forEach(d => {
        d.open = d.dataset.refWasOpen === '1';
        delete d.dataset.refWasOpen;
      });
      root.querySelectorAll('.ref-explain[data-ref-was-hidden]').forEach(el => {
        el.hidden = true;
        delete el.dataset.refWasHidden;
      });
      fitReferenceMath(root);
    }
  }

  function printReference() {
    if (activeTab !== 'reference') return;
    trackGoal('cheatsheet_printed', { scope: ui.reference.section });
    prepareReferencePrint();
    window.print();
  }

  // ---- Калькулятор молярной массы (общая логика для десктопа и мобильной панели) ----

  const molarUi = {
    mobileOpen: false,
    lastFocus: null,
    debounce: null,
    resultVisible: false,
    lastResult: null,
    lastTrackedSig: null,
  };

  function isMobileMolar() {
    return !!(window.matchMedia && window.matchMedia('(max-width: 680px)').matches);
  }

  function updateMolarClear() {
    const inp = $('#molarInput');
    const btn = $('#molarClear');
    if (btn) btn.hidden = !(inp && inp.value);
  }

  function molarResultHtml(r) {
    if (!r || !r.ok) {
      const isNoStandard = r && r.code === 'no_standard_weight';
      const title = isNoStandard ? 'Нужна стандартная атомная масса' : 'Проверьте формулу';
      const parsed = isNoStandard && r.formula
        ? `<p class="molar-alert-parsed">Формула разобрана: <span class="molar-formula-inline">${molarFormulaHtml(r.formula)}</span>, атомов: ${Number(r.totalAtoms) || 0}.</p>` : '';
      return `<div class="molar-alert${isNoStandard ? ' is-notice' : ''}" role="alert" data-code="${escapeHtml((r && r.code) || 'error')}">
        <div class="molar-alert-title">${escapeHtml(title)}</div>
        <p>${escapeHtml((r && r.message) || 'Не удалось выполнить расчёт.')}</p>
        ${parsed}
      </div>`;
    }
    const rows = r.elements.map(e => `<tr data-symbol="${escapeHtml(e.symbol)}" data-percent="${Number(e.percent).toFixed(2)}" data-percent-units="${e.percentUnits}">
      <th scope="row"><span class="molar-el-symbol">${escapeHtml(e.symbol)}</span><span class="molar-el-name">${escapeHtml(e.name)}</span></th>
      <td>${e.count}</td>
      <td>${escapeHtml(e.contributionText)}</td>
      <td>${escapeHtml(e.percentText)}&nbsp;%</td>
    </tr>`).join('');
    const sumText = Number(r.percentSumUnits / 100).toFixed(2).replace('.', ',');
    return `<div class="molar-summary">
      <div class="molar-summary-main">
        <span class="molar-summary-label">Формула</span>
        <span class="molar-summary-formula">${molarFormulaHtml(r.formula)}</span>
      </div>
      <div class="molar-summary-answer">
        <span class="molar-summary-label">Молярная масса</span>
        <span class="molar-summary-value"><b data-molar-mass="${Number(r.molarMass.toFixed(3))}">${escapeHtml(r.molarMassText)}</b><span>г/моль</span></span>
      </div>
    </div>
    <div class="molar-table-wrap" tabindex="0" role="region" aria-label="Элементы, число атомов, вклад в массу и массовая доля">
      <table class="molar-table">
        <thead><tr><th scope="col">Элемент</th><th scope="col">Атомов</th><th scope="col">Вклад,<br>г/моль</th><th scope="col">Массовая<br>доля</th></tr></thead>
        <tbody>${rows}</tbody>
        <tfoot><tr><td colspan="3">Сумма массовых долей</td><td data-percent-sum="100.00">${sumText}&nbsp;%</td></tr></tfoot>
      </table>
    </div>
    <p class="molar-footnote">${escapeHtml(r.precisionNote || '')} Таблица: IUPAC, CIAAW 2024 (abridged).</p>`;
  }

  function setMolarResult(result) {
    const box = $('#molarResult');
    const bar = $('#molarBar');
    if (!box) return;
    molarUi.lastResult = result || null;
    if (!result) {
      box.hidden = true;
      box.innerHTML = '';
      molarUi.resultVisible = false;
      if (bar) bar.classList.remove('is-expanded');
      return;
    }
    box.innerHTML = molarResultHtml(result);
    box.hidden = false;
    molarUi.resultVisible = true;
    if (bar) bar.classList.add('is-expanded');
  }

  function hideMolarResult() {
    setMolarResult(null);
  }

  function runMolarCalculation() {
    const inp = $('#molarInput');
    if (!inp) return null;
    updateMolarClear();
    const raw = String(inp.value || '').trim();
    if (!raw) {
      hideMolarResult();
      return null;
    }
    let result;
    if (!window.MolarMass || typeof window.MolarMass.calculate !== 'function') {
      result = { ok: false, code: 'not-loaded', message: 'Модуль расчёта молярной массы не загружен (molar_mass.js).' };
    } else {
      result = window.MolarMass.calculate(raw);
    }
    setMolarResult(result);
    if (result && result.ok) {
      const sig = String(result.formula || raw) + '|' + String(result.molarMass);
      if (molarUi.lastTrackedSig !== sig) {
        molarUi.lastTrackedSig = sig;
        trackGoal('molar_mass_calculated');
      }
    }
    return result;
  }

  function scheduleMolarLive() {
    if (molarUi.debounce) clearTimeout(molarUi.debounce);
    molarUi.debounce = setTimeout(() => {
      molarUi.debounce = null;
      runMolarCalculation();
    }, 180);
  }

  function syncMolarDialogAttrs(open) {
    const panel = $('#molarPanel');
    const trigger = $('#molarTrigger');
    const bar = $('#molarBar');
    if (bar) bar.classList.toggle('is-open', open);
    if (trigger) trigger.setAttribute('aria-expanded', open ? 'true' : 'false');
    if (panel) {
      if (open && isMobileMolar()) {
        panel.setAttribute('role', 'dialog');
        panel.setAttribute('aria-modal', 'true');
      } else {
        panel.setAttribute('role', 'region');
        panel.removeAttribute('aria-modal');
      }
    }
  }

  function openMolarMobile() {
    if (molarUi.mobileOpen) return;
    molarUi.mobileOpen = true;
    molarUi.lastFocus = document.activeElement;
    if (isMobileMolar()) document.body.classList.add('molar-open');
    syncMolarDialogAttrs(true);
    updateMolarClear();
    const inp = $('#molarInput');
    if (inp) { try { inp.focus({ preventScroll: true }); } catch (err) { try { inp.focus(); } catch (e2) { /* ignore */ } } }
  }

  function closeMolarMobile(restoreFocus) {
    if (!molarUi.mobileOpen) return;
    molarUi.mobileOpen = false;
    document.body.classList.remove('molar-open');
    syncMolarDialogAttrs(false);
    if (restoreFocus !== false) {
      const trigger = $('#molarTrigger');
      if (trigger) { try { trigger.focus({ preventScroll: true }); } catch (err) { try { trigger.focus(); } catch (e2) { /* ignore */ } } }
    }
    molarUi.lastFocus = null;
  }

  function clearMolarInput() {
    const inp = $('#molarInput');
    if (!inp) return;
    inp.value = '';
    if (molarUi.debounce) { clearTimeout(molarUi.debounce); molarUi.debounce = null; }
    hideMolarResult();
    updateMolarClear();
    try { inp.focus({ preventScroll: true }); } catch (err) { try { inp.focus(); } catch (e2) { /* ignore */ } }
  }

  function handleMolarSubmit(e) {
    const form = e.target;
    if (form && form.id === 'calcForm') {
      e.preventDefault();
      submitCalcAnswer();
      return;
    }
    if (!form || form.id !== 'molarForm') return;
    e.preventDefault();
    if (molarUi.debounce) { clearTimeout(molarUi.debounce); molarUi.debounce = null; }
    runMolarCalculation();
  }

  function handleMolarResize() {
    if (molarUi.mobileOpen) {
      if (isMobileMolar()) document.body.classList.add('molar-open');
      else document.body.classList.remove('molar-open');
      syncMolarDialogAttrs(true);
    }
    if (activeTab === 'reference') fitReferenceMath($('#app'));
  }

  // ======================================================================
  // 12c. Периодическая таблица и таблица растворимости (общие окна)
  // ======================================================================

  const ATOMIC_TABLE = window.ATOMIC_WEIGHTS && window.ATOMIC_WEIGHTS.elements ? window.ATOMIC_WEIGHTS.elements : null;
  const PERIODIC = window.PERIODIC_DATA && Array.isArray(window.PERIODIC_DATA.categories) && window.PERIODIC_DATA.elements ? window.PERIODIC_DATA : null;
  const SOLUBILITY = window.SOLUBILITY_DATA && window.SOLUBILITY_DATA.cells ? window.SOLUBILITY_DATA : null;

  const PERIODIC_LIST = (() => {
    if (!PERIODIC || !ATOMIC_TABLE) return [];
    return Object.keys(PERIODIC.elements).map(sym => {
      const p = PERIODIC.elements[sym];
      const w = ATOMIC_TABLE[sym];
      if (!w) return null;
      const cat = PERIODIC.categories.find(c => c.id === p.category) || { label: p.category, short: '' };
      return Object.assign({}, p, {
        symbol: sym, z: w.z, name: w.name, weight: w.weight,
        standard: !!w.standard, note: w.note || '',
        catLabel: cat.label, catShort: cat.short,
      });
    }).filter(Boolean).sort((a, b) => a.z - b.z);
  })();
  const PERIODIC_BY_Z = new Map(PERIODIC_LIST.map(e => [e.z, e]));

  const SOL_VALUE_TEXT = {
    'Р': 'растворимо',
    'М': 'малорастворимо',
    'Н': 'нерастворимо',
    '—': 'не существует или разлагается в данных условиях',
  };
  const SOL_VALUE_CLASS = { 'Р': 'r', 'М': 'm', 'Н': 'n', '—': 'dash' };

  function ruNumber(value) {
    return String(value).replace('.', ',');
  }

  function periodicMassText(e) {
    return e && e.weight != null ? ruNumber(e.weight) : '—';
  }

  function periodicMassFull(e) {
    if (!e) return '';
    return e.weight == null ? 'атомная масса не установлена' : ruNumber(e.weight) + ' а.е.м.';
  }

  function ptCellHtml(e) {
    const mass = periodicMassText(e);
    const massAria = e.weight == null ? 'стандартная атомная масса не установлена' : mass + ' а.е.м.';
    const aria = e.name + ', ' + e.symbol + ': порядковый номер ' + e.z + ', атомная масса ' + massAria +
      ', период ' + e.period + ', группа ' + e.group + ', категория: ' + e.catLabel;
    return '<td class="pt-slot" data-z="' + e.z + '">' +
      '<button type="button" class="pt-el" data-action="open-element" data-z="' + e.z + '" data-cat="' + e.category +
      '" data-lrow="' + e.layoutRow + '" data-lcol="' + e.layoutCol + '" aria-label="' + escapeHtml(aria) + '">' +
      '<span class="pt-top"><span class="pt-z">' + e.z + '</span><span class="pt-cat" aria-hidden="true">' + escapeHtml(e.catShort) + '</span></span>' +
      '<span class="pt-sym">' + escapeHtml(e.symbol) + '</span>' +
      '<span class="pt-nm">' + escapeHtml(e.name) + '</span>' +
      '<span class="pt-mass">' + escapeHtml(mass) + '</span>' +
      '</button></td>';
  }

  function periodicTableHtml() {
    if (!PERIODIC || !PERIODIC_LIST.length) {
      return '<div class="tbl-empty">Данные периодической таблицы не загружены. Проверьте periodic_data.js и atomic_weights.js.</div>';
    }
    const byPos = new Map(PERIODIC_LIST.map(e => [e.layoutRow + ':' + e.layoutCol, e]));
    let head = '<tr><th class="pt-corner" scope="col"><span class="pt-corner-main">Группа</span><span class="pt-corner-sub" aria-hidden="true">→</span></th>';
    for (let g = 1; g <= 18; g++) head += '<th class="pt-group" scope="col" aria-label="Группа ' + g + '">' + g + '</th>';
    head += '</tr>';
    let rows = '';
    for (let p = 1; p <= 7; p++) {
      rows += '<tr class="pt-row" data-period="' + p + '">';
      rows += '<th class="pt-period" scope="row" aria-label="Период ' + p + '">' + p + '</th>';
      for (let g = 1; g <= 18; g++) {
        const e = byPos.get(p + ':' + g);
        if (e) rows += ptCellHtml(e);
        else if (g === 3 && (p === 6 || p === 7)) {
          const label = p === 6 ? '57–71' : '89–103';
          rows += '<td class="pt-slot pt-slot-placeholder" aria-hidden="true"><span class="pt-placeholder">' + label + '</span></td>';
        } else rows += '<td class="pt-slot pt-slot-empty" aria-hidden="true"></td>';
      }
      rows += '</tr>';
    }
    const main = '<table class="pt-table" id="ptTable">' +
      '<caption class="sr-only">Периодическая таблица химических элементов Д. И. Менделеева: 118 элементов, 7 периодов, 18 групп. Лантаноиды и актиноиды показаны отдельными рядами.</caption>' +
      '<thead>' + head + '</thead><tbody>' + rows + '</tbody></table>';

    function fBlock(rowId, captionText, ariaTitle, periodLabel) {
      const layoutRow = rowId === 'lanthanides' ? 8 : 9;
      let cells = '';
      for (let g = 1; g <= 18; g++) {
        const e = byPos.get(layoutRow + ':' + g);
        cells += e ? ptCellHtml(e) : '<td class="pt-slot pt-slot-empty" aria-hidden="true"></td>';
      }
      return '<table class="pt-table pt-table-f" aria-label="' + escapeHtml(ariaTitle) + '">' +
        '<caption class="pt-f-caption">' + escapeHtml(captionText) + '</caption>' +
        '<tbody><tr><th class="pt-period pt-period-f" scope="row" aria-label="' + escapeHtml(ariaTitle) + ', период ' + (rowId === 'lanthanides' ? '6' : '7') + '">' + periodLabel + '</th>' +
        cells + '</tr></tbody></table>';
    }
    return main +
      fBlock('lanthanides', 'Лантаноиды · 57–71', 'Лантаноиды', '6*') +
      fBlock('actinides', 'Актиноиды · 89–103', 'Актиноиды', '7**');
  }

  function ptLegendHtml() {
    if (!PERIODIC) return '';
    return '<ul class="pt-legend" aria-label="Категории элементов">' + PERIODIC.categories.map(c =>
      '<li class="pt-legend-item"><span class="pt-swatch" data-cat="' + escapeHtml(c.id) + '" aria-hidden="true">' + escapeHtml(c.short) + '</span>' +
      '<span class="pt-legend-name">' + escapeHtml(c.label) + '</span><span class="pt-legend-count">' + c.count + '</span></li>'
    ).join('') + '</ul>';
  }

  function periodicSourceHtml() {
    if (!PERIODIC) return '';
    const s = PERIODIC.source;
    return '<p><b>Атомные массы и названия:</b> <a href="' + escapeHtml(s.weights.url) + '" target="_blank" rel="noopener noreferrer">' + escapeHtml(s.weights.title) + '</a>. ' + escapeHtml(s.weights.note || '') + '</p>' +
      '<p><b>Категории:</b> <a href="' + escapeHtml(s.categories.url) + '" target="_blank" rel="noopener noreferrer">' + escapeHtml(s.categories.title) + '</a>. ' + escapeHtml(s.categories.note || '') + '</p>' +
      '<p>Сетка: 7 периодов и 18 групп; лантаноиды (57–71) и актиноиды (89–103) вынесены в отдельные ряды. Числа в клетках — стандартные атомные массы в а.е.м. (численно равны молярной массе в г/моль). Для 34 элементов стандартная атомная масса IUPAC не установлена — в клетке стоит «—», в карточке дано пояснение.</p>';
  }

  function periodicTableViewHtml() {
    return '<div class="pt-info" id="ptInfo" aria-live="polite"><span class="pt-info-dot" aria-hidden="true">i</span>' +
      '<span class="pt-info-text">Наведите курсор или сфокусируйте клетку — здесь появятся название, атомная масса и категория.</span></div>' +
      '<div class="pt-scroll" id="ptScroll" tabindex="0" role="region" aria-label="Периодическая таблица, прокрутка вбок">' + periodicTableHtml() + '</div>' +
      '<p class="tbl-scroll-hint">На телефоне таблица прокручивается вбок. Стрелки ← ↑ ↓ → перемещают фокус по клеткам, Enter открывает карточку.</p>' +
      '<section class="pt-legend-wrap" aria-labelledby="ptLegendTitle"><h3 class="tbl-h3" id="ptLegendTitle">Категории элементов</h3>' + ptLegendHtml() + '</section>' +
      '<footer class="tbl-source">' + periodicSourceHtml() + '</footer>';
  }

  function setPeriodicInfo(e) {
    const box = $('#ptInfo');
    if (!box) return;
    const txt = box.querySelector('.pt-info-text');
    if (!txt) return;
    if (!e) {
      txt.textContent = 'Наведите курсор или сфокусируйте клетку — здесь появятся название, атомная масса и категория.';
      box.classList.remove('is-active');
      return;
    }
    txt.textContent = e.z + ' · ' + e.symbol + ' · ' + e.name + ' · ' + periodicMassFull(e) + ' · ' + e.catLabel + ' · период ' + e.period + ', группа ' + e.group;
    box.classList.add('is-active');
  }

  function periodicCardHtml(m) {
    const e = PERIODIC_BY_Z.get(Number(m.z));
    if (!e) return '<div class="tbl-empty">Элемент не найден.</div>';
    const isF = e.row !== 'main';
    const fNote = e.row === 'lanthanides' ? 'лантаноид, f-элемент' : 'актиноид, f-элемент';
    const weightHtml = e.weight == null
      ? '<b class="pt-card-dash">—</b> <span class="pt-fact-note">стандартная атомная масса IUPAC не установлена</span>'
      : '<b>' + escapeHtml(ruNumber(e.weight)) + '</b> <span class="pt-unit">а.е.м.</span>';
    const groupHtml = e.group + (isF ? ' <span class="pt-fact-note">(' + fNote + ')</span>' : '');
    return '<article class="pt-card" aria-labelledby="ptCardTitle">' +
      '<div class="pt-card-head">' +
      '<div class="pt-card-symbol" data-cat="' + escapeHtml(e.category) + '" aria-hidden="true"><span class="pt-card-sym">' + escapeHtml(e.symbol) + '</span><span class="pt-card-z">' + e.z + '</span></div>' +
      '<div class="pt-card-titles"><span class="tbl-eyebrow">Элемент ' + e.z + ' · ' + escapeHtml(e.catLabel) + '</span>' +
      '<h3 class="pt-card-title" id="ptCardTitle">' + escapeHtml(e.name) + '</h3>' +
      '<p class="pt-card-sub">' + escapeHtml(e.symbol) + ' · ' + escapeHtml(e.block) + '-блок' + (isF ? ' · ' + fNote : '') + '</p></div>' +
      '</div>' +
      '<dl class="pt-card-facts">' +
      '<div><dt>Символ</dt><dd><b>' + escapeHtml(e.symbol) + '</b></dd></div>' +
      '<div><dt>Порядковый номер</dt><dd><b>' + e.z + '</b></dd></div>' +
      '<div><dt>Атомная масса</dt><dd>' + weightHtml + '</dd></div>' +
      '<div><dt>Категория</dt><dd>' + escapeHtml(e.catLabel) + '</dd></div>' +
      '<div><dt>Период</dt><dd>' + e.period + '</dd></div>' +
      '<div><dt>Группа</dt><dd>' + groupHtml + '</dd></div>' +
      '<div><dt>Блок</dt><dd>' + escapeHtml(e.block) + '-блок</dd></div>' +
      '</dl>' +
      (e.weight == null
        ? '<p class="pt-card-alert">У этого элемента нет установленной стандартной атомной массы IUPAC (как правило, из-за отсутствия стабильных изотопов или недостатка данных). Поэтому в клетке и карточке стоит «—»; массовое число отдельного изотопа стандартную атомную массу не заменяет.</p>'
        : '') +
      '<div class="pt-card-actions"><button type="button" class="btn btn-ghost btn-sm tbl-back" data-action="periodic-back">← К таблице</button></div>' +
      '<footer class="tbl-source"><p><b>Источники:</b> атомные массы и русские названия — IUPAC/CIAAW, Abridged Standard Atomic Weights 2024; категории — PubChem Periodic Table (NIH); сетка — 18-колоночная форма периодической таблицы.</p></footer>' +
      '</article>';
  }

  function solCellHtml(cat, an, ci, ai) {
    const x = SOLUBILITY.cells[cat.id + '|' + an.id];
    if (!x) return '<td class="sol-cell sol-cell-empty" aria-hidden="true"></td>';
    const cls = SOL_VALUE_CLASS[x.v] || 'dash';
    const valText = SOL_VALUE_TEXT[x.v] || x.v;
    const aria = x.n + ' (' + x.f + '): ' + x.v + ' — ' + valText + '. Катион — ' + cat.name + ', анион — ' + an.name + '.';
    return '<td class="sol-cell sol-tone-' + cls + '" data-cation="' + cat.id + '" data-anion="' + an.id + '">' +
      '<button type="button" class="sol-btn" data-action="sol-cell" data-cation="' + cat.id + '" data-anion="' + an.id + '" data-ci="' + ci + '" data-ai="' + ai + '" data-val="' + escapeHtml(x.v) + '" aria-label="' + escapeHtml(aria) + '" title="' + escapeHtml(x.n + ' · ' + x.f) + '">' +
      '<span class="sol-mark" aria-hidden="true">' + escapeHtml(x.v) + '</span></button></td>';
  }

  function solubilityTableHtml() {
    if (!SOLUBILITY) return '<div class="tbl-empty">Данные таблицы растворимости не загружены. Проверьте solubility_data.js.</div>';
    const cats = SOLUBILITY.cations, anis = SOLUBILITY.anions;
    let head = '<tr><th class="sol-corner" scope="col"><span class="sol-corner-an">Анионы ↓</span><span class="sol-corner-cat">Катионы →</span></th>';
    cats.forEach(c => {
      head += '<th class="sol-cation-head" scope="col" data-cation="' + c.id + '" aria-label="' + escapeHtml(c.name + ', катион') + '"><span class="sol-ion">' + c.html + '</span></th>';
    });
    head += '</tr>';
    let body = '';
    anis.forEach((a, ai) => {
      body += '<tr class="sol-row" data-anion="' + a.id + '"><th class="sol-anion-head" scope="row" data-anion="' + a.id + '" aria-label="' + escapeHtml(a.name + ', анион') + '"><span class="sol-ion">' + a.html + '</span></th>';
      cats.forEach((c, ci) => { body += solCellHtml(c, a, ci, ai); });
      body += '</tr>';
    });
    return '<table class="sol-table" id="solTable">' +
      '<caption class="sr-only">Растворимость кислот, оснований и средних солей в воде при 20–25 °C. Строки — анионы, столбцы — катионы. Столбец H⁺ отвечает кислотам, строка OH⁻ — основаниям, на их пересечении — вода.</caption>' +
      '<thead>' + head + '</thead><tbody>' + body + '</tbody></table>';
  }

  function solLegendHtml() {
    if (!SOLUBILITY) return '';
    return '<ul class="sol-legend" id="solLegend" aria-label="Обозначения растворимости">' + SOLUBILITY.legend.map(item => {
      const cls = SOL_VALUE_CLASS[item.symbol] || 'dash';
      return '<li class="sol-legend-item"><span class="sol-chip sol-tone-' + cls + '" aria-hidden="true">' + escapeHtml(item.symbol) + '</span>' +
        '<span class="sol-legend-text"><b>' + escapeHtml(item.symbol) + '</b> — ' + escapeHtml(item.label) +
        (item.hint ? ' <span class="sol-legend-hint">(' + escapeHtml(item.hint) + ')</span>' : '') + '</span></li>';
    }).join('') + '</ul>';
  }

  function solubilitySourceHtml() {
    if (!SOLUBILITY) return '';
    const s = SOLUBILITY.source;
    return '<p><b>Источник:</b> ' + escapeHtml(s.title) + '. <a href="' + escapeHtml(s.pdfUrl) + '" target="_blank" rel="noopener noreferrer">Демоверсия ФИПИ (ZIP)</a> · <a href="' + escapeHtml(s.pageUrl) + '" target="_blank" rel="noopener noreferrer">раздел ФИПИ «Демоверсии, спецификации, кодификаторы»</a>.</p>' +
      '<p><b>Условия:</b> ' + escapeHtml(SOLUBILITY.conditions) + '</p>' +
      '<p><b>Шкала ФИПИ:</b> Р — более 1 г на 100 г H₂O; М — от 0,1 до 1 г на 100 г H₂O; Н — менее 0,01 г на 1000 г воды; «—» — в водной среде разлагается (в этой таблице также «не существует»). «?» в ФИПИ — нет достоверных сведений о существовании соединения.</p>' +
      '<p>' + escapeHtml(s.note) + '</p>' +
      '<p><b>Дополнительная сверка:</b> ' + s.crossCheck.map(escapeHtml).join(' ') + ' <a href="' + escapeHtml(s.crossCheckUrl) + '" target="_blank" rel="noopener noreferrer">Текст «Краткого химического справочника» (1978)</a>.</p>' +
      '<p><b>Как читать:</b> строки — анионы, столбцы — катионы. Столбец H⁺ соответствует кислотам, строка OH⁻ — основаниям; в клетке H⁺/OH⁻ — вода (в таблице ФИПИ она оставлена пустой).</p>';
  }

  function solubilityTableViewHtml() {
    return '<div class="sol-top">' +
      '<p class="sol-lead">Растворимость средних солей, а также кислот (столбец H⁺) и оснований (строка OH⁻) в воде при 20–25 °C. Наведите курсор или сфокусируйте клетку — подсветятся её строка и столбец; клик или Enter открывает карточку.</p>' +
      solLegendHtml() +
      '</div>' +
      '<div class="sol-scroll" id="solScroll" tabindex="0" role="region" aria-label="Таблица растворимости, прокрутка вбок">' + solubilityTableHtml() + '</div>' +
      '<p class="tbl-scroll-hint">На телефоне таблица прокручивается вбок. Стрелки ← ↑ ↓ → перемещают фокус по клеткам, Enter открывает карточку.</p>' +
      '<footer class="tbl-source">' + solubilitySourceHtml() + '</footer>';
  }

  function solubilityCardHtml(m) {
    if (!SOLUBILITY) return '<div class="tbl-empty">Данные таблицы растворимости не загружены.</div>';
    const cat = SOLUBILITY.cations.find(c => c.id === m.cation);
    const an = SOLUBILITY.anions.find(a => a.id === m.anion);
    const x = cat && an ? SOLUBILITY.cells[cat.id + '|' + an.id] : null;
    if (!x) return '<div class="tbl-empty">Клетка не найдена.</div>';
    const cls = SOL_VALUE_CLASS[x.v] || 'dash';
    const valText = SOL_VALUE_TEXT[x.v] || x.v;
    const officialHtml = x.off === '?'
      ? '<div><dt>В таблице ФИПИ</dt><dd>«?» — нет достоверных сведений о существовании соединения; значение уточнено по химическим данным</dd></div>'
      : (x.off === 'blank' ? '<div><dt>В таблице ФИПИ</dt><dd>клетка пустая: H⁺ + OH⁻ → H₂O (вода — не средняя соль)</dd></div>' : '');
    return '<article class="sol-card" aria-labelledby="solCardTitle">' +
      '<div class="sol-card-top">' +
      '<div class="sol-card-titles"><span class="tbl-eyebrow">Карточка вещества</span>' +
      '<h3 class="sol-card-formula" id="solCardTitle">' + molarFormulaHtml(x.f) + '</h3>' +
      '<p class="sol-card-name">' + escapeHtml(x.n) + '</p></div>' +
      '<div class="sol-card-value sol-tone-' + cls + '"><span class="sol-card-mark">' + escapeHtml(x.v) + '</span><span class="sol-card-meaning">' + escapeHtml(valText) + '</span></div>' +
      '</div>' +
      '<dl class="pt-card-facts sol-facts">' +
      '<div><dt>Катион</dt><dd><span class="sol-ion">' + cat.html + '</span> ' + escapeHtml(cat.name) + '</dd></div>' +
      '<div><dt>Анион</dt><dd><span class="sol-ion">' + an.html + '</span> ' + escapeHtml(an.name) + '</dd></div>' +
      '<div><dt>Значение</dt><dd><b>' + escapeHtml(x.v) + '</b> — ' + escapeHtml(valText) + '</dd></div>' +
      officialHtml +
      '<div><dt>Условия</dt><dd>' + escapeHtml(SOLUBILITY.conditions) + '</dd></div>' +
      '</dl>' +
      '<div class="tbl-note"><div class="tbl-note-label">Примечание</div><p>' + escapeHtml(x.note) + '</p></div>' +
      '<div class="pt-card-actions"><button type="button" class="btn btn-ghost btn-sm tbl-back" data-action="solubility-back">← К таблице</button></div>' +
      '<footer class="tbl-source"><p><b>Источник:</b> ' + escapeHtml(SOLUBILITY.source.short) + ' (справочные материалы, с. 2). <a href="' + escapeHtml(SOLUBILITY.source.pageUrl) + '" target="_blank" rel="noopener noreferrer">ФИПИ</a> · <a href="' + escapeHtml(SOLUBILITY.source.pdfUrl) + '" target="_blank" rel="noopener noreferrer">демоверсия ФИПИ (ZIP)</a>.</p></footer>' +
      '</article>';
  }

  function modalTablesHtml(m) {
    const isP = m.type === 'periodic';
    const view = m.view || 'table';
    let body;
    if (isP) {
      if (!PERIODIC || !PERIODIC_LIST.length) body = '<div class="tbl-empty">Данные периодической таблицы не загружены. Проверьте periodic_data.js и atomic_weights.js.</div>';
      else if (view === 'element') body = periodicCardHtml(m);
      else body = periodicTableViewHtml();
    } else {
      if (!SOLUBILITY) body = '<div class="tbl-empty">Данные таблицы растворимости не загружены. Проверьте solubility_data.js.</div>';
      else if (view === 'cell') body = solubilityCardHtml(m);
      else body = solubilityTableViewHtml();
    }
    const eyebrow = isP ? 'Справочник · периодическая система' : 'Справочник · растворимость';
    const title = isP ? 'Таблица Менделеева' : 'Растворимость';
    const sub = isP
      ? '118 элементов · 7 периодов · 18 групп · атомные массы IUPAC/CIAAW 2024'
      : (SOLUBILITY ? '20–25 °C · вода · 16 катионов × 12 анионов · 192 клетки · источник: ФИПИ, ЕГЭ-2026' : 'Данные не загружены');
    return '<div class="modal-backdrop" data-action="tables-backdrop"></div>' +
      '<div class="tbl-dialog" role="dialog" aria-modal="true" aria-labelledby="tblModalTitle" tabindex="-1">' +
      '<header class="tbl-head"><div class="tbl-head-main"><span class="tbl-eyebrow">' + eyebrow + '</span>' +
      '<h2 class="tbl-title" id="tblModalTitle">' + title + '</h2><p class="tbl-sub">' + sub + '</p></div>' +
      '<button type="button" class="modal-close" data-action="close-modal" aria-label="Закрыть окно">' + ICON.x + '</button></header>' +
      '<div class="tbl-body" id="tblBody">' + body + '</div></div>';
  }

  function openPeriodicTable(opener) {
    if (!PERIODIC || !PERIODIC_LIST.length) { showToast('Данные периодической таблицы не загружены', 'warn'); return; }
    if (molarUi.mobileOpen) closeMolarMobile(false);
    trackGoal('periodic_table_opened');
    openModal({ type: 'periodic', view: 'table', z: null }, opener);
  }

  function openSolubilityTable(opener) {
    if (!SOLUBILITY) { showToast('Данные таблицы растворимости не загружены', 'warn'); return; }
    if (molarUi.mobileOpen) closeMolarMobile(false);
    trackGoal('solubility_table_opened');
    openModal({ type: 'solubility', view: 'table', cation: null, anion: null }, opener);
  }

  function focusButtonQuiet(btn) {
    if (!btn) return;
    try { btn.focus({ preventScroll: true }); } catch (err) { try { btn.focus(); } catch (e2) { /* ignore */ } }
    if (btn.scrollIntoView) { try { btn.scrollIntoView({ block: 'nearest', inline: 'nearest' }); } catch (err) { /* ignore */ } }
  }

  function openPeriodicElement(z) {
    const m = ui.modal;
    if (!m || m.type !== 'periodic' || !PERIODIC_BY_Z.has(Number(z))) return;
    trackGoal('element_details_opened', { atomic_number: Number(z) });
    m.view = 'element';
    m.z = Number(z);
    syncModal();
    focusModal();
  }

  function closePeriodicCard() {
    const m = ui.modal;
    if (!m || m.type !== 'periodic' || m.view !== 'element') return;
    const z = m.z;
    m.view = 'table';
    m.z = null;
    syncModal();
    const btn = $('#modalRoot .pt-el[data-z="' + z + '"]');
    if (btn) focusButtonQuiet(btn); else focusModal();
  }

  function openSolCell(cation, anion) {
    const m = ui.modal;
    if (!m || m.type !== 'solubility' || !SOLUBILITY || !SOLUBILITY.cells[cation + '|' + anion]) return;
    trackGoal('solubility_cell_opened', { cation: String(cation), anion: String(anion) });
    m.view = 'cell';
    m.cation = cation;
    m.anion = anion;
    syncModal();
    focusModal();
  }

  function closeSolCell() {
    const m = ui.modal;
    if (!m || m.type !== 'solubility' || m.view !== 'cell') return;
    const cation = m.cation, anion = m.anion;
    m.view = 'table';
    m.cation = null;
    m.anion = null;
    syncModal();
    const btn = $('#modalRoot .sol-btn[data-cation="' + cation + '"][data-anion="' + anion + '"]');
    if (btn) focusButtonQuiet(btn); else focusModal();
  }

  function highlightSolubility(cation, anion) {
    const table = $('#solTable');
    if (!table) return;
    table.querySelectorAll('.is-sol-hi').forEach(el => el.classList.remove('is-sol-hi'));
    if (!cation && !anion) return;
    if (cation) {
      table.querySelectorAll('td.sol-cell[data-cation="' + cation + '"], th.sol-cation-head[data-cation="' + cation + '"]').forEach(el => el.classList.add('is-sol-hi'));
    }
    if (anion) {
      table.querySelectorAll('td.sol-cell[data-anion="' + anion + '"], th.sol-anion-head[data-anion="' + anion + '"]').forEach(el => el.classList.add('is-sol-hi'));
    }
  }

  function bindSolubilityTable() {
    const table = $('#solTable');
    if (!table) return;
    const onCell = e => {
      const btn = e.target && e.target.closest ? e.target.closest('.sol-btn') : null;
      if (!btn) return;
      highlightSolubility(btn.dataset.cation || '', btn.dataset.anion || '');
    };
    table.addEventListener('mouseover', onCell);
    table.addEventListener('focusin', onCell);
    table.addEventListener('mouseleave', () => {
      const a = document.activeElement;
      if (a && a.closest && a.closest('#solTable') && a.classList.contains('sol-btn')) return;
      highlightSolubility('', '');
    });
    table.addEventListener('focusout', () => {
      setTimeout(() => {
        const a = document.activeElement;
        if (!a || !a.closest || !a.closest('#solTable')) highlightSolubility('', '');
      }, 0);
    });
  }

  function movePeriodicFocus(btn, key) {
    const cur = PERIODIC_BY_Z.get(Number(btn.dataset.z));
    if (!cur) return;
    let best = null, bestScore = Infinity;
    for (const e of PERIODIC_LIST) {
      const dr = e.layoutRow - cur.layoutRow, dc = e.layoutCol - cur.layoutCol;
      let ok = false, score = 0;
      if (key === 'ArrowLeft') { ok = dr === 0 && dc < 0; score = -dc; }
      else if (key === 'ArrowRight') { ok = dr === 0 && dc > 0; score = dc; }
      else if (key === 'ArrowUp') { ok = dr < 0; score = (-dr) * 1000 + Math.abs(dc); }
      else if (key === 'ArrowDown') { ok = dr > 0; score = dr * 1000 + Math.abs(dc); }
      if (ok && score < bestScore) { bestScore = score; best = e; }
    }
    if (!best) return;
    focusButtonQuiet($('#modalRoot .pt-el[data-z="' + best.z + '"]'));
  }

  function moveSolFocus(btn, key) {
    if (!SOLUBILITY) return;
    let ci = Number(btn.dataset.ci), ai = Number(btn.dataset.ai);
    if (!Number.isFinite(ci) || !Number.isFinite(ai)) return;
    const nc = SOLUBILITY.cations.length, na = SOLUBILITY.anions.length;
    if (key === 'ArrowLeft') ci = Math.max(0, ci - 1);
    else if (key === 'ArrowRight') ci = Math.min(nc - 1, ci + 1);
    else if (key === 'ArrowUp') ai = Math.max(0, ai - 1);
    else if (key === 'ArrowDown') ai = Math.min(na - 1, ai + 1);
    const next = $('#modalRoot .sol-btn[data-ci="' + ci + '"][data-ai="' + ai + '"]');
    if (!next || next === btn) return;
    focusButtonQuiet(next);
  }

  function handleTableModalKeydown(e) {
    if (!ui.modal) return;
    const key = e.key;
    const t = e.target;
    if (!t || !t.closest) return;
    // Кнопки-клетки открывают карточку и по Enter (в том числе в средах,
    // где синтетический Enter не порождает нативный click кнопки).
    if (key === 'Enter' && !e.repeat && !e.isComposing) {
      const cellBtn = t.closest('.pt-el, .sol-btn');
      if (cellBtn) { e.preventDefault(); cellBtn.click(); return; }
    }
    if (e.altKey || e.ctrlKey || e.metaKey) return;
    if (key !== 'ArrowLeft' && key !== 'ArrowRight' && key !== 'ArrowUp' && key !== 'ArrowDown') return;
    const ptBtn = t.closest('.pt-el');
    if (ptBtn) { e.preventDefault(); movePeriodicFocus(ptBtn, key); return; }
    const solBtn = t.closest('.sol-btn');
    if (solBtn) { e.preventDefault(); moveSolFocus(solBtn, key); }
  }

  function handleTableHoverFocus(e) {
    const t = e.target;
    if (!t || !t.closest) return;
    const ptBtn = t.closest('#modalRoot .pt-el');
    if (!ptBtn) return;
    setPeriodicInfo(PERIODIC_BY_Z.get(Number(ptBtn.dataset.z)));
  }

  function modalFocusables() {
    const root = $('#modalRoot');
    if (!root) return [];
    const nodes = root.querySelectorAll('a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])');
    return Array.prototype.slice.call(nodes).filter(el => {
      if (el.hidden || el.getAttribute('aria-hidden') === 'true') return false;
      return !!(el.offsetWidth || el.offsetHeight || el.getClientRects().length);
    });
  }

  function trapModalFocus(e) {
    const root = $('#modalRoot');
    if (!root) return;
    const list = modalFocusables();
    if (!list.length) { e.preventDefault(); return; }
    const first = list[0], last = list[list.length - 1];
    const active = document.activeElement;
    const idx = list.indexOf(active);
    if (e.shiftKey) {
      if (active === first || idx === -1) { e.preventDefault(); try { last.focus(); } catch (err) { /* ignore */ } }
    } else if (active === last || idx === -1) {
      e.preventDefault();
      try { first.focus(); } catch (err) { /* ignore */ }
    }
  }

  // ======================================================================
  // 13. Модальные окна
  // ======================================================================

  let lastFocusEl = null;

  function modalImageHtml(m) {
    return `<div class="modal-full" role="dialog" aria-modal="true" aria-label="Оригинал скрина">
      <div class="modal-full-top">
        <div class="modal-full-title">${escapeHtml(m.title || 'Оригинал скрина')}<span class="modal-full-sub">${escapeHtml(m.topicName || '')}</span></div>
        <button type="button" class="modal-close" data-action="close-modal" aria-label="Закрыть">${ICON.x}</button>
      </div>
      <div class="modal-full-body">
        <img src="./photos_web/${encodeURIComponent(m.file)}" alt="${escapeHtml(m.alt || 'Оригинал скрина конспекта')}" decoding="async" id="modalImage">
        ${m.caption ? `<p class="image-caption">${escapeHtml(m.caption)}</p>` : ''}
      </div>
    </div>`;
  }

  function modalExportHtml(m) {
    return `<div class="modal-backdrop" data-action="close-modal"></div>
    <div class="modal-sheet" role="dialog" aria-modal="true" aria-labelledby="modalTitle">
      <div class="modal-head">
        <h3 class="modal-title" id="modalTitle">Экспорт кода прогресса</h3>
        <button type="button" class="modal-close" data-action="close-modal" aria-label="Закрыть">${ICON.x}</button>
      </div>
      <p class="modal-note" style="margin-top:0">Скопируй код и вставь его в поле «Импорт кода» на другом устройстве. В коде — весь прогресс: XP, темы, карточки, квизы, серии, тренажёры (включая расчётные задачи) и результат диагностики. Это Base64 JSON без личных данных.</p>
      <textarea class="modal-textarea" id="exportTextarea" readonly rows="5" aria-label="Код прогресса">${escapeHtml(m.code || '')}</textarea>
      <div class="modal-actions">
        <button type="button" class="btn btn-primary" data-action="copy-export" id="copyExportBtn">${ICON.copy}<span>Скопировать код</span></button>
        <button type="button" class="btn btn-ghost" data-action="close-modal">Закрыть</button>
      </div>
    </div>`;
  }

  function modalImportHtml(m) {
    let bodyHtml;
    if (m.pending) {
      bodyHtml = `<p class="modal-note" style="margin-top:0">Код распознан. На этом устройстве уже есть прогресс — импорт полностью заменит его.</p>
        <div class="import-confirm">
          <b>Сейчас:</b> ${escapeHtml(m.curSummary || '')}<br>
          <b>Из кода:</b> ${escapeHtml(m.newSummary || '')}
        </div>
        <div class="modal-actions">
          <button type="button" class="btn btn-primary" data-action="import-confirm">${ICON.upload}<span>Заменить и импортировать</span></button>
          <button type="button" class="btn btn-ghost" data-action="import-back">Назад</button>
        </div>`;
    } else {
      bodyHtml = `<p class="modal-note" style="margin-top:0">Вставь код прогресса, экспортированный на другом устройстве (телефон ↔ ноутбук). Прогресс сохранится в этом браузере.</p>
        <textarea class="modal-textarea" id="importTextarea" placeholder="CHEM1.…" autocomplete="off" autocapitalize="off" spellcheck="false" aria-label="Код прогресса для импорта">${escapeHtml(m.code || '')}</textarea>
        <div class="modal-error" id="importError"${m.error ? '' : ' hidden'}>${escapeHtml(m.error || '')}</div>
        <div class="modal-actions">
          <button type="button" class="btn btn-primary" data-action="import-parse">${ICON.upload}<span>Импортировать</span></button>
          <button type="button" class="btn btn-ghost" data-action="close-modal">Отмена</button>
        </div>`;
    }
    return `<div class="modal-backdrop" data-action="close-modal"></div>
    <div class="modal-sheet" role="dialog" aria-modal="true" aria-labelledby="modalTitle">
      <div class="modal-head">
        <h3 class="modal-title" id="modalTitle">Импорт кода</h3>
        <button type="button" class="modal-close" data-action="close-modal" aria-label="Закрыть">${ICON.x}</button>
      </div>
      ${bodyHtml}
    </div>`;
  }

  function modalKeysHtml() {
    const sections = [
      {
        title: 'Навигация',
        rows: [
          ['<kbd class="kbd">Alt</kbd><kbd class="kbd">1…7</kbd>', 'Переключение вкладок'],
          ['<kbd class="kbd">?</kbd>', 'Эта справка'],
          ['<kbd class="kbd">/</kbd> <kbd class="kbd">Ctrl/Cmd</kbd><kbd class="kbd">K</kbd>', 'Глобальный поиск по формулам, справочнику, конспектам и карточкам'],
          ['<kbd class="kbd">↑</kbd> <kbd class="kbd">↓</kbd> <kbd class="kbd">Enter</kbd>', 'Выбрать результат поиска · открыть запись'],
          ['<kbd class="kbd">Esc</kbd>', 'Закрыть окно или очистить поиск'],
        ],
      },
      {
        title: 'Карточки и билеты',
        rows: [
          ['<kbd class="kbd">←</kbd> <kbd class="kbd">→</kbd>', 'Листать карточки'],
          ['<kbd class="kbd">Space</kbd> <kbd class="kbd">Enter</kbd>', 'Показать или скрыть разбор'],
          ['<kbd class="kbd">K</kbd>', 'Знаю (+XP)'],
          ['<kbd class="kbd">R</kbd>', 'Повторить'],
          ['<kbd class="kbd">Esc</kbd>', 'Назад к списку'],
        ],
      },
      {
        title: 'Квизы и тренажёры',
        rows: [
          ['<kbd class="kbd">1</kbd>–<kbd class="kbd">4</kbd>', 'Ответ: квиз 1–4, «Найди ошибку» 1–3, блиц 1 — Верно, 2 — Неверно'],
          ['<kbd class="kbd">Enter</kbd> <kbd class="kbd">Space</kbd>', 'Следующий вопрос'],
          ['<kbd class="kbd">Enter</kbd> в поле ответа', 'Проверить ответ в расчётной задаче'],
          ['<kbd class="kbd">Esc</kbd>', 'Выйти из квиза, раунда или расчётной задачи, к тренажёрам из пар'],
        ],
      },
      {
        title: 'Телефон и мышь',
        rows: [
          ['Свайп влево', 'Вперёд в изучении карточки или билета'],
          ['Свайп вправо', 'Назад в изучении карточки или билета'],
          ['Кнопка «Наверх»', 'Появляется при прокрутке ниже 600 px'],
        ],
      },
    ];
    const body = sections.map(sec => `<div class="kbd-section">
      <div class="kbd-section-title">${sec.title}</div>
      ${sec.rows.map(r => `<div class="kbd-row"><span class="kbd-keys">${r[0]}</span><span class="kbd-desc">${r[1]}</span></div>`).join('')}
    </div>`).join('');
    return `<div class="modal-backdrop" data-action="close-modal"></div>
    <div class="modal-sheet" role="dialog" aria-modal="true" aria-labelledby="modalTitle">
      <div class="modal-head">
        <h3 class="modal-title" id="modalTitle">Горячие клавиши и управление</h3>
        <button type="button" class="modal-close" data-action="close-modal" aria-label="Закрыть">${ICON.x}</button>
      </div>
      <div class="kbd-list">${body}</div>
      <div class="modal-actions">
        <button type="button" class="btn btn-primary" data-action="close-modal">Понятно</button>
      </div>
    </div>`;
  }

  function modalPrivacyHtml() {
    return `<div class="modal-backdrop" data-action="close-modal"></div>
    <div class="modal-sheet" role="dialog" aria-modal="true" aria-labelledby="modalTitle">
      <div class="modal-head">
        <h3 class="modal-title" id="modalTitle">Прогресс и статистика</h3>
        <button type="button" class="modal-close" data-action="close-modal" aria-label="Закрыть">${ICON.x}</button>
      </div>
      <div class="privacy-body">
        <p>Прогресс (XP, прочитанные темы, результаты квизов и тренажёров, коды прогресса) хранится только в <code>localStorage</code> этого браузера и никуда не отправляется. Перенести его на другое устройство можно вручную — кодом из вкладки «Прогресс».</p>
        <p>Если в <code>dist/config.js</code> задан числовой ID Яндекс Метрики (<code>window.CHEM_CONFIG.yandexMetrikaId</code>), подключается один счётчик для статистики посещений и перечисленных в README действий. В Метрику уходят только имя JavaScript-цели и обезличенные параметры: id темы или шпаргалки, атомный номер, id катиона и аниона, длина запроса и число результатов, тип и id открытого результата поиска.</p>
        <p><b>Формулы, ответы, текст поисковых запросов, коды прогресса, содержимое localStorage и личные данные в статистику не передаются.</b> При пустом или некорректном ID скрипт Метрики не загружается; переключение вкладок не создаёт лишних pageview.</p>
      </div>
      <div class="modal-actions">
        <button type="button" class="btn btn-primary" data-action="close-modal">Понятно</button>
      </div>
    </div>`;
  }

  function syncModal() {
    const root = $('#modalRoot');
    if (!root) return;
    const m = ui.modal;
    document.body.classList.toggle('modal-open', !!m);
    const isTables = !!(m && (m.type === 'periodic' || m.type === 'solubility'));
    const isSearch = !!(m && m.type === 'search');
    root.classList.toggle('is-tables', isTables);
    root.classList.toggle('is-search', isSearch);
    if (!m) {
      root.hidden = true;
      root.classList.remove('is-full', 'is-search');
      root.innerHTML = '';
      return;
    }
    let html = '';
    if (m.type === 'image') html = modalImageHtml(m);
    else if (m.type === 'export') html = modalExportHtml(m);
    else if (m.type === 'import') html = modalImportHtml(m);
    else if (m.type === 'keys') html = modalKeysHtml(m);
    else if (m.type === 'privacy') html = modalPrivacyHtml(m);
    else if (m.type === 'search') html = searchModalHtml(m);
    else if (m.type === 'periodic' || m.type === 'solubility') html = modalTablesHtml(m);
    root.hidden = false;
    root.classList.toggle('is-full', m.type === 'image');
    root.innerHTML = html;
    if (m.type === 'image') {
      const img = $('#modalImage');
      if (img) {
        img.addEventListener('error', function () {
          const err = document.createElement('div');
          err.className = 'image-error';
          err.textContent = 'Не удалось загрузить оригинал скрина «' + m.file + '». Проверь, что папка photos_web лежит рядом с index.html.';
          if (img.parentNode) img.parentNode.replaceChild(err, img);
        });
      }
    }
    if (m.type === 'solubility' && m.view !== 'cell') bindSolubilityTable();
    if (m.type === 'search') updateSearchActive();
  }

  function focusModal() {
    const m = ui.modal;
    if (!m) return;
    let target = null;
    if (m.type === 'periodic' || m.type === 'solubility') {
      const cardOpen = (m.type === 'periodic' && m.view === 'element') || (m.type === 'solubility' && m.view === 'cell');
      target = cardOpen ? $('#modalRoot .tbl-back') : $('#modalRoot .modal-close');
    } else if (m.type === 'import' && m.pending) target = $('#modalRoot .modal-actions .btn-primary');
    else if (m.type === 'import') target = $('#importTextarea');
    else if (m.type === 'search') target = $('#globalSearchInput');
    if (!target) target = $('#modalRoot .modal-close');
    if (target) {
      try { target.focus({ preventScroll: true }); } catch (err) { /* ignore */ }
    }
  }

  function openModal(spec, opener) {
    lastFocusEl = opener && opener.nodeType === 1 && typeof opener.focus === 'function' ? opener : document.activeElement;
    ui.modal = spec;
    syncModal();
    focusModal();
  }

  function closeModal() {
    if (!ui.modal) return;
    if (ui.modal.type === 'search' && searchUi.timer) {
      clearTimeout(searchUi.timer);
      searchUi.timer = null;
    }
    ui.modal = null;
    syncModal();
    if (lastFocusEl && document.contains(lastFocusEl) && typeof lastFocusEl.focus === 'function') {
      try { lastFocusEl.focus({ preventScroll: true }); } catch (err) { /* ignore */ }
    }
    lastFocusEl = null;
  }

  function handleImportParse() {
    const m = ui.modal;
    if (!m || m.type !== 'import') return;
    const ta = $('#importTextarea');
    const errEl = $('#importError');
    const raw = ta ? ta.value : (m.code || '');
    m.code = raw;
    let next;
    try {
      next = parseImportCode(raw);
    } catch (err) {
      const msg = err && err.message ? err.message : 'Не удалось разобрать код';
      m.error = msg;
      if (errEl) {
        errEl.textContent = msg;
        errEl.hidden = false;
      }
      if (ta) { try { ta.focus(); } catch (e2) { /* ignore */ } }
      return;
    }
    if (hasProgress(state)) {
      ui.modal = {
        type: 'import',
        code: raw,
        error: '',
        pending: next,
        curSummary: summaryOfState(state),
        newSummary: summaryOfState(next),
      };
      syncModal();
      focusModal();
    } else {
      applyImportedState(next);
    }
  }

  // ======================================================================
  // 14. Рендер, роутер и события
  // ======================================================================

  function render(opts) {
    const appEl = $('#app');
    if (!appEl) return;
    const scrollY = window.scrollY || 0;
    let html;
    const noData = !TICKETS.length && !SUMMARIES.length && !QUIZZES.length && !DRILL_SPOT.length && !DRILL_BLITZ.length && !DRILL_MATCH.length && !CHEAT_SHEETS.length && !FORMULAS.length && !REACTIONS.length && !TERMS.length;
    if (noData) {
      html = `<div class="page"><div class="empty-state">${ICON.alert}<div class="empty-title">Данные не загружены</div><p class="hint">Проверь, что файлы data.js и study_pack.js лежат рядом с index.html и подключены раньше app.js.</p></div></div>`;
    } else if (activeTab === 'cards') {
      html = renderCards();
    } else if (activeTab === 'quizzes') {
      html = renderQuizzes();
    } else if (activeTab === 'drills') {
      html = renderDrills();
    } else if (activeTab === 'route') {
      html = renderRoute();
    } else if (activeTab === 'progress') {
      html = renderProgress();
    } else if (activeTab === 'reference') {
      html = renderReference();
    } else {
      html = renderSummaries();
    }
    appEl.innerHTML = html + SITE_FOOTER_HTML;
    renderMath(appEl);
    renderReferenceMath(appEl);
    const timerActive = activeTab === 'cards' && ui.cards.view === 'ticket-study' && ui.cards.ticketRun && !ui.cards.ticketRun.finished && !!$('#ticketTimer');
    if (timerActive) {
      if (!ticketTimerId) startTicketTimer();
      else updateTicketTimerEl();
    } else {
      stopTicketTimer();
    }
    let hitApplied = false;
    if (activeTab === 'summaries' && ui.summaries.view === 'detail' && ui.summaries.hitQuery) {
      hitApplied = applySumHit(ui.summaries.hitQuery, !(opts && opts.keepScroll));
    }
    updateNav();
    updateHeader(false);
    if (opts && opts.keepScroll) {
      if (typeof opts.scrollTo === 'number') window.scrollTo(0, opts.scrollTo);
      else window.scrollTo(0, scrollY);
    } else if (!hitApplied) {
      window.scrollTo(0, 0);
    }
    updateToTop();
    if (activeTab === 'reference' && ui.reference.section === 'cheatsheets') trackVisibleCheatsheets();
  }

  function activateTab(tab) {
    activeTab = TABS.includes(tab) ? tab : 'summaries';
    updateNav();
    render();
  }

  function goTab(tab) {
    if (!TABS.includes(tab)) return;
    const targetHash = '#' + tab;
    if (activeTab !== tab) activateTab(tab);
    else render();
    if (location.hash !== targetHash) location.hash = targetHash;
  }

  function returnToCardsList() {
    stopTicketTimer();
    ui.cards.view = 'list';
    ui.cards.queue = [];
    ui.cards.pos = 0;
    ui.cards.revealed = false;
    ui.cards.ticketRun = null;
    render({ keepScroll: true, scrollTo: ui.cards.listScroll || 0 });
  }

  function handleClick(e) {
    if (e.defaultPrevented) return;

    const tabLink = e.target.closest ? e.target.closest('a[href^="#"]') : null;
    if (tabLink) {
      const href = tabLink.getAttribute('href') || '';
      const tab = href.length > 1 ? href.slice(1) : '';
      if (TABS.includes(tab)) {
        if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || (typeof e.button === 'number' && e.button !== 0)) return;
        e.preventDefault();
        resetTabRoot(tab);
        if (tab === activeTab) {
          render();
          if (location.hash !== '#' + tab) {
            try { history.replaceState(null, '', '#' + tab); } catch (err) { location.hash = tab; }
          }
        } else {
          activateTab(tab);
          if (location.hash !== '#' + tab) location.hash = '#' + tab;
        }
        return;
      }
    }

    const el = e.target.closest ? e.target.closest('[data-action]') : null;
    if (!el) return;
    const action = el.dataset.action;
    const file = el.dataset.file || '';
    const topic = el.dataset.topic || '';

    switch (action) {
      // ----- Глобальный поиск -----
      case 'global-search-open': {
        let prefill = '';
        if (el.dataset.prefill === '1') {
          if (activeTab === 'summaries') prefill = ui.summaries.query || '';
          else if (activeTab === 'cards') prefill = ui.cards.query || '';
        }
        openGlobalSearch(prefill, el);
        break;
      }
      case 'gs-clear':
        clearGlobalSearch();
        break;
      case 'gs-example': {
        const q = el.dataset.query || '';
        searchUi.query = q;
        searchUi.lastTracked = '';
        const inp = $('#globalSearchInput');
        if (inp) { inp.value = q; try { inp.focus(); } catch (err) { /* ignore */ } }
        runGlobalSearch();
        break;
      }
      case 'gs-open':
        openSearchResultByIndex(el.dataset.gsIndex);
        break;
      case 'open-privacy':
        openModal({ type: 'privacy' }, el);
        break;

      // ----- Калькулятор молярной массы -----
      case 'molar-open':
        if (molarUi.mobileOpen && !isMobileMolar()) closeMolarMobile();
        else openMolarMobile();
        break;
      case 'molar-close':
        closeMolarMobile();
        break;
      case 'molar-clear':
        clearMolarInput();
        break;

      // ----- Периодическая таблица и растворимость -----
      case 'open-periodic':
        openPeriodicTable(el);
        break;
      case 'open-solubility':
        openSolubilityTable(el);
        break;
      case 'open-element':
        openPeriodicElement(el.dataset.z);
        break;
      case 'sol-cell':
        openSolCell(el.dataset.cation || '', el.dataset.anion || '');
        break;
      case 'periodic-back':
        closePeriodicCard();
        break;
      case 'solubility-back':
        closeSolCell();
        break;
      case 'tables-backdrop': {
        const m = ui.modal;
        if (m && m.type === 'periodic' && m.view === 'element') closePeriodicCard();
        else if (m && m.type === 'solubility' && m.view === 'cell') closeSolCell();
        else closeModal();
        break;
      }

      // ----- Справочник -----
      case 'ref-section': {
        const section = el.dataset.section || '';
        if (!REF_SECTIONS.some(s => s.id === section)) return;
        ui.reference.section = section;
        render();
        focusAfterRender('.ref-tab[data-section="' + section + '"]');
        break;
      }
      case 'ref-toggle-explain':
        ui.reference.hideExplanations = !ui.reference.hideExplanations;
        render({ keepScroll: true });
        focusAfterRender('#refToggleExplain');
        break;
      case 'ref-print':
        printReference();
        break;
      case 'ref-goto-formula': {
        const f = FORMULA_BY_ID.get(String(el.dataset.id || ''));
        if (!f) return;
        ui.reference.section = 'formulas';
        ui.reference.topic = f.topic;
        ui.reference.hideExplanations = false;
        render();
        scrollToReferenceAnchor('ref-formula-' + f.id);
        break;
      }
      case 'ref-goto-reaction': {
        const r = REACTION_BY_ID.get(String(el.dataset.id || ''));
        if (!r) return;
        ui.reference.section = 'reactions';
        render();
        scrollToReferenceAnchor('ref-reaction-' + r.id);
        break;
      }

      // ----- Маршрут и диагностика -----
      case 'diag-start':
        startDiagnostic();
        break;
      case 'diag-skip':
        skipDiagnostic();
        break;
      case 'diag-next':
        diagNext();
        break;
      case 'diag-prev':
        diagPrev();
        break;
      case 'diag-cancel':
        cancelDiagnostic();
        break;
      case 'route-summary':
        if (!topic || !topicMap.has(topic)) return;
        ui.summaries.view = 'detail';
        ui.summaries.topic = topic;
        ui.summaries.simple = false;
        ui.summaries.hitQuery = '';
        goTab('summaries');
        break;
      case 'route-drill':
        startDrill(el.dataset.mode || 'spot', topic);
        break;

      // ----- Конспекты -----
      case 'open-summary':
        if (!topic) return;
        ui.summaries.view = 'detail';
        ui.summaries.topic = topic;
        ui.summaries.simple = false;
        ui.summaries.hitQuery = '';
        render();
        break;
      case 'back-summaries':
        ui.summaries.view = 'list';
        ui.summaries.topic = null;
        ui.summaries.simple = false;
        ui.summaries.hitQuery = '';
        render();
        break;
      case 'summary-mode': {
        const t = topicMap.get(ui.summaries.topic);
        const hasSimple = !!(t && t.summary && typeof t.summary.simple_explanation === 'string' && t.summary.simple_explanation.trim());
        const next = el.dataset.mode === 'simple' && hasSimple;
        if (ui.summaries.simple === next) return;
        ui.summaries.simple = next;
        ui.summaries.hitQuery = '';
        render({ keepScroll: true });
        const again = document.querySelector('.sum-mode [data-mode="' + (next ? 'simple' : 'full') + '"]');
        if (again) { try { again.focus({ preventScroll: true }); } catch (err) { /* ignore */ } }
        break;
      }
      case 'sum-goto': {
        const anchor = el.dataset.anchor || '';
        const target = anchor ? document.getElementById(anchor) : null;
        if (!target) return;
        const reduce = !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
        scrollToSummaryEl(target, reduce ? 'auto' : 'smooth');
        break;
      }
      case 'sum-search-clear': {
        ui.summaries.query = '';
        const inp = $('#sumSearch');
        if (inp) {
          inp.value = '';
          try { inp.focus(); } catch (err) { /* ignore */ }
        }
        updateSummarySearch();
        break;
      }
      case 'sum-open-hit': {
        if (!topic) return;
        const t = topicMap.get(topic);
        if (!t) return;
        const hasSimple = !!(t.summary && typeof t.summary.simple_explanation === 'string' && t.summary.simple_explanation.trim());
        ui.summaries.view = 'detail';
        ui.summaries.topic = topic;
        ui.summaries.simple = el.dataset.mode === 'simple' && hasSimple;
        ui.summaries.hitQuery = el.dataset.query || '';
        render();
        break;
      }
      case 'mark-read':
        markTopicRead(topic);
        break;
      case 'practice-quiz':
        startQuiz('topic', topic);
        break;
      case 'practice-cards':
        resetTabRoot('cards');
        ui.cards.topic = topicMap.has(topic) ? topic : 'all';
        goTab('cards');
        break;

      // ----- Карточки -----
      case 'cards-clear': {
        ui.cards.query = '';
        const inp = $('#cardsSearch');
        if (inp) {
          inp.value = '';
          try { inp.focus(); } catch (err) { /* ignore */ }
        }
        updateCardsResults();
        break;
      }
      case 'cards-status':
        ui.cards.status = el.dataset.status || 'all';
        updateCardsResults();
        break;
      case 'cards-reset':
        ui.cards.query = '';
        ui.cards.topic = 'all';
        ui.cards.ticket = 'all';
        ui.cards.status = 'all';
        render();
        break;
      case 'open-card':
        if (file && TICKET_BY_FILE.has(file)) openCard(file);
        break;
      case 'cards-back':
        returnToCardsList();
        break;
      case 'card-restart':
        if (ui.cards.queue.length) {
          ui.cards.view = 'study';
          ui.cards.pos = 0;
          ui.cards.revealed = false;
          ui.cards.pass = { know: 0, repeat: 0 };
          render();
        }
        break;
      case 'card-prev':
        goCard(-1);
        break;
      case 'card-next':
        goCard(1);
        break;
      case 'card-reveal':
        if (ui.cards.view === 'ticket-study' && ui.cards.ticketRun) ui.cards.ticketRun.revealed = true;
        else ui.cards.revealed = true;
        render({ keepScroll: true });
        break;
      case 'card-hide':
        if (ui.cards.view === 'ticket-study' && ui.cards.ticketRun) ui.cards.ticketRun.revealed = false;
        else ui.cards.revealed = false;
        render({ keepScroll: true });
        break;
      case 'card-know':
        markCurrentCard('know');
        break;
      case 'card-repeat':
        markCurrentCard('repeat');
        break;
      case 'tickets-open':
        openTicketsList();
        break;
      case 'ticket-random':
        startRandomTicket();
        break;
      case 'ticket-start':
        if (ui.cards.ticket !== 'all') startTicket(ui.cards.ticket);
        break;
      case 'ticket-open':
        if (el.dataset.ticket) startTicket(el.dataset.ticket);
        break;
      case 'ticket-prev':
        ticketGo(-1);
        break;
      case 'ticket-next':
        ticketGo(1);
        break;
      case 'ticket-know':
        markTicketCard('know');
        break;
      case 'ticket-repeat':
        markTicketCard('repeat');
        break;
      case 'ticket-finish':
        finishTicket();
        break;
      case 'open-image': {
        if (!file) return;
        const t = TICKET_BY_FILE.get(file);
        const title = t ? String(t.title || 'Оригинал скрина').replace(/\$/g, '').replace(/\s+/g, ' ').trim() : 'Оригинал скрина';
        const info = t ? cardInfo(t) : null;
        const ticketPrefix = info && info.label ? info.label + ' · ' : '';
        openModal({
          type: 'image',
          file,
          title,
          topicName: t ? t.topic : '',
          alt: 'Оригинал скрина: ' + title,
          caption: (t ? ticketPrefix + t.topic + ' · ' : '') + file,
        });
        break;
      }

      // ----- Квизы -----
      case 'start-quiz':
        if (topic === 'mix') startQuiz('mix', 'mix');
        else startQuiz('topic', topic);
        break;
      case 'quiz-answer':
        answerQuiz(Number(el.dataset.opt));
        break;
      case 'quiz-next':
        nextQuizQuestion();
        break;
      case 'quiz-exit':
        exitQuiz();
        break;
      case 'quiz-retry': {
        const run = ui.quizzes.run;
        if (!run) return;
        if (run.mode === 'mistakes') startMistakesQuiz();
        else if (run.mode === 'mix') startQuiz('mix', 'mix');
        else startQuiz('topic', run.topic);
        break;
      }
      case 'quiz-home':
        quizHome();
        break;
      case 'quiz-to-progress':
        goTab('progress');
        break;

      // ----- Тренажёры -----
      case 'start-drill':
        startDrill(el.dataset.mode || '');
        break;
      case 'drill-answer': {
        if (el.dataset.opt !== undefined && el.dataset.opt !== '') answerDrill(Number(el.dataset.opt));
        else answerDrill(Number(el.dataset.val) === 1 ? 1 : 0);
        break;
      }
      case 'drill-next':
        nextDrillQuestion();
        break;
      case 'drill-exit':
        exitDrill();
        break;
      case 'drill-again':
        startDrill(el.dataset.mode || ui.drills.mode || '', ui.drills.topic || '');
        break;
      case 'drills-home':
        drillsHome();
        break;
      case 'match-left':
        matchSelectLeft(el.dataset.pair);
        break;
      case 'match-right':
        matchPickRight(el.dataset.pair);
        break;
      case 'match-next':
        matchNextBatch();
        break;
      case 'calc-home':
        calcHome();
        break;
      case 'calc-hint':
        toggleCalcHint();
        break;
      case 'calc-solution':
        revealCalcSolution();
        break;
      case 'calc-next':
        nextCalcTask();
        break;

      // ----- Прогресс и перенос -----
      case 'export-code':
        openModal({ type: 'export', code: buildExportCode() });
        break;
      case 'import-code':
        openModal({ type: 'import', code: '', error: '', pending: null });
        break;
      case 'copy-export': {
        const ta = $('#exportTextarea');
        if (ta) copyText(ta.value, ta);
        break;
      }
      case 'import-parse':
        handleImportParse();
        break;
      case 'import-confirm': {
        const m = ui.modal;
        if (m && m.type === 'import' && m.pending) applyImportedState(m.pending);
        break;
      }
      case 'import-back': {
        const m = ui.modal;
        if (m && m.type === 'import') {
          ui.modal = { type: 'import', code: m.code || '', error: '', pending: null };
          syncModal();
          focusModal();
        }
        break;
      }
      case 'reset-progress':
        resetProgress();
        break;
      case 'start-mistakes':
        startMistakesQuiz();
        break;
      case 'mistakes-reset': {
        if (!Object.keys(state.items || {}).length) { showToast('Статистика ошибок уже пуста', 'ok'); break; }
        if (!window.confirm('Сбросить статистику ошибок? Активные ошибки и слабые темы исчезнут.')) break;
        state.items = {};
        saveState();
        showToast('Статистика ошибок сброшена', 'ok');
        render({ keepScroll: true });
        break;
      }
      case 'open-keys':
        openModal({ type: 'keys' });
        break;
      case 'to-top': {
        const reduce = !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
        window.scrollTo({ top: 0, behavior: reduce ? 'auto' : 'smooth' });
        break;
      }
      case 'close-modal':
        closeModal();
        break;
      default:
        break;
    }
  }

  function handleInput(e) {
    const t = e.target;
    if (t && t.id === 'globalSearchInput') {
      searchUi.query = t.value || '';
      const clearBtn = $('#gsClear');
      if (clearBtn) clearBtn.hidden = !searchUi.query;
      if (searchUi.timer) { clearTimeout(searchUi.timer); searchUi.timer = null; }
      if (String(searchUi.query).trim().length < 2) runGlobalSearch();
      else scheduleGlobalSearch();
    } else if (t && t.id === 'cardsSearch') {
      ui.cards.query = t.value || '';
      updateCardsResults();
    } else if (t && t.id === 'sumSearch') {
      ui.summaries.query = t.value || '';
      updateSummarySearch();
    } else if (t && t.id === 'molarInput') {
      updateMolarClear();
      if (!String(t.value || '').trim()) {
        if (molarUi.debounce) { clearTimeout(molarUi.debounce); molarUi.debounce = null; }
        hideMolarResult();
      } else {
        scheduleMolarLive();
      }
    } else if (t && t.id === 'calcAnswer') {
      const p = activeCalcProblems();
      if (p) p.input = t.value || '';
    }
  }

  function handleChange(e) {
    const t = e.target;
    if (!t) return;
    if (t.name === 'diag-option') {
      const d = ui.route.diag;
      if (!d || d.phase !== 'active') return;
      const q = DIAGNOSTIC_QUESTIONS[d.idx];
      const val = Number(t.value);
      if (!q || !Number.isInteger(val) || val < 0 || val >= q.options.length) return;
      d.answers[q.id] = val;
      const next = $('#diagNext');
      if (next) next.disabled = false;
      return;
    }
    if (t.id === 'calcTopic' || t.id === 'calcLevel') {
      const p = activeCalcProblems();
      if (!p) return;
      if (t.id === 'calcTopic') {
        const v = String(t.value || '');
        if (!CALC_TOPIC_BY_ID.has(v) || v === p.topicId) return;
        p.topicId = v;
      } else {
        const v = String(t.value || '');
        if (!CALC_LEVEL_BY_ID.has(v) || v === p.levelId) return;
        p.levelId = v;
      }
      p.taskNo = 1;
      resetCalcTask(p);
      setCalcProblemsUrl();
      render();
      focusAfterRender(t.id === 'calcTopic' ? '#calcTopic' : '#calcLevel');
      return;
    }
    if (t.id === 'cardsTopic') {
      ui.cards.topic = t.value || 'all';
      if (ui.cards.ticket !== 'all') {
        const g = TICKET_GROUPS.find(x => String(x.ticket) === String(ui.cards.ticket));
        if (!g || (ui.cards.topic !== 'all' && g.topic !== ui.cards.topic)) ui.cards.ticket = 'all';
      }
      updateCardsResults();
      syncTicketEntry();
    } else if (t.id === 'cardsTicket') {
      ui.cards.ticket = t.value || 'all';
      updateCardsResults();
      syncTicketEntry();
    } else if (t.id === 'refTopic') {
      ui.reference.topic = t.value || 'all';
      render({ keepScroll: true });
      focusAfterRender('#refTopic');
    }
  }

  function isTypingTarget(t) {
    if (!t || !t.tagName) return false;
    const tag = t.tagName.toUpperCase();
    return tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || !!t.isContentEditable;
  }

  function isInteractiveTarget(t) {
    return !!(t && t.closest && t.closest('button, a, input, select, textarea, summary, [role="button"]'));
  }

  function clearSummarySearch() {
    if (!ui.summaries.query) return false;
    ui.summaries.query = '';
    const inp = $('#sumSearch');
    if (inp) inp.value = '';
    updateSummarySearch();
    return true;
  }

  function focusSummarySearch() {
    if (activeTab !== 'summaries' || ui.summaries.view !== 'list') {
      ui.summaries.view = 'list';
      ui.summaries.topic = null;
      ui.summaries.simple = false;
      ui.summaries.hitQuery = '';
      if (activeTab !== 'summaries') goTab('summaries');
      else render();
    }
    const inp = $('#sumSearch');
    if (inp) {
      try { inp.focus(); } catch (err) { /* ignore */ }
    }
  }

  function digitFromKey(e) {
    const code = String(e.code || '');
    let m = /^Digit([1-9])$/.exec(code);
    if (m) return Number(m[1]);
    m = /^Numpad([1-9])$/.exec(code);
    if (m) return Number(m[1]);
    const key = String(e.key || '');
    if (/^[1-9]$/.test(key)) return Number(key);
    return 0;
  }

  function handleKeydown(e) {
    const key = String(e.key || '');
    const code = String(e.code || '');
    const target = e.target;
    const mod = e.ctrlKey || e.metaKey;

    if (ui.modal) {
      const modalType = ui.modal.type;
      if (modalType === 'search') {
        if (key === 'Escape' || key === 'Esc') {
          e.preventDefault();
          closeModal();
          return;
        }
        if (key === 'Tab') {
          trapModalFocus(e);
          return;
        }
        const isSearchInput = !!(target && target.id === 'globalSearchInput');
        const row = target && target.closest ? target.closest('.gs-row') : null;
        if (key === 'ArrowDown' || key === 'ArrowUp') {
          const delta = key === 'ArrowDown' ? 1 : -1;
          if (isSearchInput) {
            e.preventDefault();
            moveSearchActive(delta);
            return;
          }
          if (row) {
            e.preventDefault();
            const cur = Number(row.dataset.gsIndex);
            if (Number.isFinite(cur)) searchUi.activeIndex = cur;
            moveSearchActive(delta);
            const nextRow = searchUi.activeIndex >= 0 ? document.getElementById('gs-opt-' + searchUi.activeIndex) : null;
            if (nextRow) { try { nextRow.focus({ preventScroll: true }); } catch (err) { try { nextRow.focus(); } catch (e2) { /* ignore */ } } }
            return;
          }
        }
        if ((key === 'Enter' || code === 'Enter' || code === 'NumpadEnter') && isSearchInput) {
          if (e.isComposing) return;
          e.preventDefault();
          if (searchUi.timer) {
            clearTimeout(searchUi.timer);
            searchUi.timer = null;
            if (String(searchUi.query || '').trim().length >= 2) runGlobalSearch();
          }
          if (searchUi.flat.length) openSearchResultByIndex(searchUi.activeIndex >= 0 ? searchUi.activeIndex : 0);
          return;
        }
        return;
      }
      if (key === 'Escape' || key === 'Esc') {
        e.preventDefault();
        const m = ui.modal;
        if (m.type === 'periodic' && m.view === 'element') closePeriodicCard();
        else if (m.type === 'solubility' && m.view === 'cell') closeSolCell();
        else closeModal();
      } else if (key === 'Tab') {
        trapModalFocus(e);
      }
      return;
    }
    if (mod && !e.altKey && !e.shiftKey && (code === 'KeyK' || key.toLowerCase() === 'k')) {
      e.preventDefault();
      openGlobalSearch('', document.getElementById('globalSearchBtn'));
      return;
    }
    if (molarUi.mobileOpen) {
      if (key === 'Escape' || key === 'Esc') {
        e.preventDefault();
        closeMolarMobile();
      } else if ((key === 'Enter' || code === 'Enter' || code === 'NumpadEnter') && target && target.id === 'molarInput') {
        if (!e.isComposing) {
          e.preventDefault();
          if (molarUi.debounce) { clearTimeout(molarUi.debounce); molarUi.debounce = null; }
          runMolarCalculation();
        }
      }
      return;
    }
    if (e.repeat) return;

    if (isTypingTarget(target)) {
      if ((key === 'Enter' || code === 'Enter' || code === 'NumpadEnter') && target && target.id === 'molarInput') {
        if (e.isComposing) return;
        e.preventDefault();
        if (molarUi.debounce) { clearTimeout(molarUi.debounce); molarUi.debounce = null; }
        runMolarCalculation();
      } else if ((key === 'Escape' || key === 'Esc') && target && target.id === 'sumSearch') {
        if (clearSummarySearch()) e.preventDefault();
      } else if ((key === 'Escape' || key === 'Esc') && target && target.closest && target.closest('#molarBar')) {
        e.preventDefault();
        if (molarUi.mobileOpen) closeMolarMobile();
        else if (molarUi.resultVisible) hideMolarResult();
      } else if ((key === 'Escape' || key === 'Esc') && target && target.id === 'calcAnswer') {
        e.preventDefault();
        calcHome();
      }
      return;
    }

    if ((key === 'Escape' || key === 'Esc') && target && target.closest && target.closest('#molarBar')) {
      e.preventDefault();
      if (molarUi.mobileOpen) closeMolarMobile();
      else if (molarUi.resultVisible) hideMolarResult();
      return;
    }

    if (e.altKey && !e.ctrlKey && !e.metaKey) {
      if (!e.shiftKey) {
        let n = 0;
        if (/^Digit[1-7]$/.test(code)) n = Number(code.slice(5));
        else if (/^Numpad[1-7]$/.test(code)) n = Number(code.slice(6));
        else if (/^[1-7]$/.test(key)) n = Number(key);
        if (n >= 1 && n <= TABS.length) {
          e.preventDefault();
          const tab = TABS[n - 1];
          resetTabRoot(tab);
          goTab(tab);
        }
      }
      return;
    }
    if (e.ctrlKey || e.metaKey) return;

    if (key === '?' || (code === 'Slash' && e.shiftKey)) {
      e.preventDefault();
      openModal({ type: 'keys' });
      return;
    }
    if (key === '/' || code === 'Slash') {
      e.preventDefault();
      openGlobalSearch('', document.getElementById('globalSearchBtn'));
      return;
    }

    if ((key === 'Escape' || key === 'Esc') && activeTab === 'summaries' && ui.summaries.view === 'list' && ui.summaries.query) {
      e.preventDefault();
      clearSummarySearch();
      return;
    }

    if (activeTab === 'cards') {
      const view = ui.cards.view;
      if (view === 'study' || view === 'ticket-study') {
        const isTicket = view === 'ticket-study';
        const tr = ui.cards.ticketRun;
        if (isTicket ? !tr : !(ui.cards.queue && ui.cards.queue.length)) return;
        if (key === 'Escape' || key === 'Esc') {
          e.preventDefault();
          if (isTicket) openTicketsList();
          else returnToCardsList();
          return;
        }
        if (key === 'ArrowLeft') {
          e.preventDefault();
          if (isTicket) ticketGo(-1);
          else goCard(-1);
          return;
        }
        if (key === 'ArrowRight') {
          e.preventDefault();
          if (isTicket) ticketGo(1);
          else goCard(1);
          return;
        }
        if (key === ' ' || code === 'Space' || key === 'Enter' || code === 'Enter' || code === 'NumpadEnter') {
          if (isInteractiveTarget(document.activeElement)) return;
          e.preventDefault();
          if (isTicket) tr.revealed = !tr.revealed;
          else ui.cards.revealed = !ui.cards.revealed;
          render({ keepScroll: true });
          return;
        }
        if (code === 'KeyK' || key.toLowerCase() === 'k') {
          e.preventDefault();
          if (isTicket) markTicketCard('know');
          else markCurrentCard('know');
          return;
        }
        if (code === 'KeyR' || key.toLowerCase() === 'r') {
          e.preventDefault();
          if (isTicket) markTicketCard('repeat');
          else markCurrentCard('repeat');
          return;
        }
        return;
      }
      if (key === 'Escape' || key === 'Esc') {
        if (view === 'tickets') {
          e.preventDefault();
          returnToCardsList();
          return;
        }
        if (view === 'ticket-done') {
          e.preventDefault();
          openTicketsList();
          return;
        }
      }
      return;
    }

    if (activeTab === 'quizzes' && ui.quizzes.view === 'play' && ui.quizzes.session && ui.quizzes.run) {
      const sess = ui.quizzes.session;
      const q = sess.questions[sess.idx];
      if (key === 'Escape' || key === 'Esc') {
        e.preventDefault();
        exitQuiz();
        return;
      }
      if (!sess.answered) {
        const n = digitFromKey(e);
        if (n >= 1 && q && n <= q.options.length) {
          e.preventDefault();
          answerQuiz(n - 1);
        }
        return;
      }
      if (key === 'Enter' || code === 'Enter' || code === 'NumpadEnter' || key === ' ' || code === 'Space') {
        if (isInteractiveTarget(document.activeElement)) return;
        e.preventDefault();
        nextQuizQuestion();
      }
      return;
    }

    if (activeTab === 'drills' && ui.drills.view === 'problems') {
      if (key === 'Escape' || key === 'Esc') {
        e.preventDefault();
        calcHome();
      }
      return;
    }

    if (activeTab === 'drills' && ui.drills.view === 'play') {
      const mode = ui.drills.mode;
      if (mode === 'match') {
        if (key === 'Escape' || key === 'Esc') {
          e.preventDefault();
          drillsHome();
        }
        return;
      }
      const sess = ui.drills.session;
      if (!sess) return;
      const q = sess.questions[sess.idx];
      if (key === 'Escape' || key === 'Esc') {
        e.preventDefault();
        exitDrill();
        return;
      }
      if (!sess.answered) {
        const n = digitFromKey(e);
        if (n >= 1 && q) {
          if (mode === 'spot' && n <= q.options.length) {
            e.preventDefault();
            answerDrill(n - 1);
          } else if (mode === 'blitz' && (n === 1 || n === 2)) {
            e.preventDefault();
            answerDrill(n === 1 ? 1 : 0);
          }
        }
        return;
      }
      if (key === 'Enter' || code === 'Enter' || code === 'NumpadEnter' || key === ' ' || code === 'Space') {
        if (isInteractiveTarget(document.activeElement)) return;
        e.preventDefault();
        nextDrillQuestion();
      }
    }
  }

  let touchStartInfo = null;

  function isHorizontalScrollTarget(target) {
    if (!target || !target.closest) return false;
    if (target.closest('input, textarea, select')) return true;
    const ce = target.closest('[contenteditable]');
    if (ce && ce.isContentEditable) return true;
    if (target.closest('.table-wrap, .formula-box, .katex-display, .math-block, pre')) return true;
    const tabbar = target.closest('.tabbar');
    if (tabbar) {
      const inner = tabbar.querySelector('.tabbar-inner') || tabbar;
      if (inner.scrollWidth > inner.clientWidth + 1 || tabbar.scrollWidth > tabbar.clientWidth + 1) return true;
    }
    let el = target.nodeType === 1 ? target : target.parentElement;
    while (el && el !== document.body && el !== document.documentElement) {
      if (el.scrollWidth > el.clientWidth + 1) {
        let ox = '';
        try { ox = window.getComputedStyle(el).overflowX; } catch (err) { ox = ''; }
        if (ox === 'auto' || ox === 'scroll') return true;
      }
      el = el.parentElement;
    }
    return false;
  }

  function handleTouchStart(e) {
    touchStartInfo = null;
    if (ui.modal) return;
    if (!e.touches || e.touches.length !== 1) return;
    if (activeTab !== 'cards') return;
    const view = ui.cards.view;
    if (view !== 'study' && view !== 'ticket-study') return;
    const t = e.touches[0];
    touchStartInfo = { x: t.clientX, y: t.clientY, time: Date.now(), target: e.target };
  }

  function handleTouchEnd(e) {
    const s = touchStartInfo;
    touchStartInfo = null;
    if (!s || ui.modal) return;
    if (activeTab !== 'cards') return;
    const view = ui.cards.view;
    if (view !== 'study' && view !== 'ticket-study') return;
    if (e.touches && e.touches.length > 0) return;
    if (!e.changedTouches || e.changedTouches.length !== 1) return;
    const t = e.changedTouches[0];
    const dx = t.clientX - s.x;
    const dy = t.clientY - s.y;
    const dt = Date.now() - s.time;
    if (dt >= 700) return;
    if (Math.abs(dx) < 60) return;
    if (Math.abs(dx) <= 1.6 * Math.abs(dy)) return;
    if (isHorizontalScrollTarget(s.target) || isHorizontalScrollTarget(e.target)) return;
    const forward = dx < 0;
    if (view === 'ticket-study') {
      if (!ui.cards.ticketRun) return;
      ticketGo(forward ? 1 : -1);
    } else {
      if (!ui.cards.queue || !ui.cards.queue.length) return;
      goCard(forward ? 1 : -1);
    }
  }

  let toTopBtn = null;

  function ensureToTop() {
    if (toTopBtn && document.body.contains(toTopBtn)) return;
    toTopBtn = document.createElement('button');
    toTopBtn.type = 'button';
    toTopBtn.className = 'to-top';
    toTopBtn.setAttribute('data-action', 'to-top');
    toTopBtn.setAttribute('aria-label', 'Наверх');
    toTopBtn.setAttribute('title', 'Наверх');
    toTopBtn.innerHTML = svg('<path d="M12 19V5M6 11l6-6 6 6"/>');
    document.body.appendChild(toTopBtn);
  }

  function updateToTop() {
    ensureToTop();
    if (!toTopBtn) return;
    const visible = (window.scrollY || 0) > 600 && !ui.modal;
    const aboveNav = activeTab === 'cards' && !!document.querySelector('#app .card-nav');
    toTopBtn.classList.toggle('is-visible', visible);
    toTopBtn.classList.toggle('is-above-nav', aboveNav);
    toTopBtn.setAttribute('aria-hidden', visible ? 'false' : 'true');
    toTopBtn.tabIndex = visible ? 0 : -1;
  }

  // Единый разбор адреса: обычные вкладки (#quizzes, #progress…) и прямая
  // ссылка на расчётные задачи (#drills/problems, алиас #problems).
  function applyRouteFromHash(forceRender) {
    if (ui.modal) closeModal();
    if (molarUi.mobileOpen) closeMolarMobile(false);
    const r = routeInfo();

    if (r.tab === 'drills' && r.problems) {
      if (!CALC || !CALC_TOPICS.length) {
        activeTab = 'drills';
        updateNav();
        clearCalcProblems();
        render();
        return;
      }
      const cur = (ui.drills.mode === 'problems' && ui.drills.problems) ? ui.drills.problems : null;
      const tabChanged = activeTab !== 'drills';
      activeTab = 'drills';
      updateNav();
      if (!cur) {
        startCalcProblems(r.topic, r.level);
        setCalcProblemsUrl();
        render();
        return;
      }
      const tid = CALC_TOPIC_BY_ID.has(r.topic) ? r.topic : cur.topicId;
      const lid = CALC_LEVEL_BY_ID.has(r.level) ? r.level : cur.levelId;
      let changed = false;
      if (tid !== cur.topicId || lid !== cur.levelId) {
        cur.topicId = tid;
        cur.levelId = lid;
        cur.taskNo = 1;
        resetCalcTask(cur);
        changed = true;
      }
      setCalcProblemsUrl();
      if (tabChanged || changed) render();
      return;
    }

    if (r.tab === 'drills') {
      const wasActive = activeTab === 'drills';
      const wasProblems = ui.drills.mode === 'problems' || ui.drills.view === 'problems' || !!ui.drills.problems;
      activeTab = 'drills';
      updateNav();
      if (wasProblems) {
        clearCalcProblems();
        render();
        return;
      }
      if (!wasActive) render();
      return;
    }

    // Постоянные ссылки на конкретные записи: справочник (#reference?section=…&item=…),
    // конспект темы (#summaries?topic=…&q=…) и карточка (#cards?card=…&reveal=1&q=…).
    if (r.tab === 'reference' && (r.item || r.section)) {
      const wasActive = activeTab === 'reference';
      activeTab = 'reference';
      updateNav();
      let changed = !!forceRender || !wasActive;
      const target = r.item ? findReferenceTarget(r.item) : null;
      if (target) {
        if (ui.reference.section !== target.section) { ui.reference.section = target.section; changed = true; }
        if (ui.reference.topic !== 'all') { ui.reference.topic = 'all'; changed = true; }
        if (ui.reference.hideExplanations) { ui.reference.hideExplanations = false; changed = true; }
      }
      if (r.section && REF_SECTIONS.some(s => s.id === r.section) && ui.reference.section !== r.section) {
        ui.reference.section = r.section;
        ui.reference.topic = 'all';
        changed = true;
      }
      if (changed) render();
      if (target) {
        scrollToReferenceAnchor(target.anchor);
        if (target.type === 'cheatsheet') trackCheatOpen(target.id);
      }
      return;
    }

    if (r.tab === 'summaries' && r.topic) {
      const topic = r.topic;
      const t = topicMap.get(topic);
      if (t) {
        activeTab = 'summaries';
        updateNav();
        ui.summaries.view = 'detail';
        ui.summaries.topic = topic;
        ui.summaries.simple = false;
        ui.summaries.hitQuery = r.q || '';
        render();
        highlightSummaryRoute(r);
        return;
      }
    }

    if (r.tab === 'cards' && r.card) {
      const file = r.card;
      if (TICKET_BY_FILE.has(file)) {
        activeTab = 'cards';
        updateNav();
        stopTicketTimer();
        ui.cards.view = 'study';
        ui.cards.query = '';
        ui.cards.topic = 'all';
        ui.cards.ticket = 'all';
        ui.cards.status = 'all';
        ui.cards.queue = [file];
        ui.cards.pos = 0;
        ui.cards.revealed = r.reveal === '1' || !!r.q;
        ui.cards.pass = { know: 0, repeat: 0 };
        ui.cards.ticketRun = null;
        render();
        highlightCardRoute(r);
        return;
      }
    }

    if (r.tab === activeTab) {
      if (forceRender) { updateNav(); render(); }
      return;
    }
    activeTab = r.tab;
    updateNav();
    render();
  }

  function handleHashChange() {
    applyRouteFromHash();
  }

  function handleRoutePop() {
    applyRouteFromHash();
  }

  function startLabClock() {
    const el = $('#labTime');
    if (!el) return;
    const pad = n => (n < 10 ? '0' : '') + n;
    const tick = () => {
      const now = new Date();
      el.textContent = pad(now.getHours()) + ':' + pad(now.getMinutes());
    };
    tick();
    setInterval(tick, 30000);
  }

  function handleToggle(e) {
    const t = e.target;
    if (t && t.classList && t.classList.contains('sum-toc')) ui.summaries.tocOpen = !!t.open;
  }

  function init() {
    const initialRoute = routeInfo();
    activeTab = initialRoute.tab;
    let routeRendered = false;
    if (activeTab === 'drills' && initialRoute.problems && CALC && CALC_TOPICS.length) {
      startCalcProblems(initialRoute.topic, initialRoute.level);
      setCalcProblemsUrl();
    }
    updateNav();
    updateHeader(false);
    startLabClock();
    updateMolarClear();
    if ((activeTab === 'reference' && (initialRoute.item || initialRoute.section))
      || (activeTab === 'summaries' && initialRoute.topic)
      || (activeTab === 'cards' && initialRoute.card)) {
      applyRouteFromHash(true);
      routeRendered = true;
    }
    if (!routeRendered) render();
    ensureToTop();
    updateToTop();
    window.addEventListener('hashchange', handleHashChange);
    window.addEventListener('popstate', handleRoutePop);
    document.addEventListener('click', handleClick);
    document.addEventListener('input', handleInput);
    document.addEventListener('change', handleChange);
    document.addEventListener('submit', handleMolarSubmit);
    document.addEventListener('keydown', handleKeydown);
    document.addEventListener('toggle', handleToggle, true);
    document.addEventListener('touchstart', handleTouchStart, { passive: true });
    document.addEventListener('touchend', handleTouchEnd, { passive: true });
    window.addEventListener('scroll', updateToTop, { passive: true });
    window.addEventListener('scroll', scheduleCheatTracking, { passive: true });
    window.addEventListener('resize', updateToTop);
    window.addEventListener('resize', handleMolarResize);
    window.addEventListener('beforeprint', prepareReferencePrint);
    window.addEventListener('afterprint', cleanupReferencePrint);
    const modalRoot = $('#modalRoot');
    if (modalRoot) {
      modalRoot.addEventListener('keydown', handleTableModalKeydown);
      modalRoot.addEventListener('mouseover', handleTableHoverFocus);
      modalRoot.addEventListener('focusin', handleTableHoverFocus);
    }
    updateMolarClear();
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
