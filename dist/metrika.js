/* IHateChemistry — необязательная интеграция Яндекс Метрики.
   Скрипт счётчика загружается только для корректного числового ID из
   window.CHEM_CONFIG.yandexMetrikaId. Цели отправляются через trackGoal(name, params),
   безопасный без инициализированного счётчика. Параметры целей проходят белый список:
   формулы, ответы, поисковые запросы, коды прогресса и localStorage сюда не попадают. */
(function (root, factory) {
  var api = factory(root);
  if (typeof module === 'object' && module.exports) module.exports = api;
  if (root) root.CHEM_METRIKA = api;
})(typeof window !== 'undefined' ? window : (typeof globalThis !== 'undefined' ? globalThis : this), function (root) {
  'use strict';

  var GOAL_PARAMS = {
    molar_mass_calculated: [],
    cheatsheet_opened: ['topic_id'],
    cheatsheet_printed: ['scope'],
    calculation_task_started: [],
    calculation_task_solved: [],
    calculation_solution_revealed: [],
    periodic_table_opened: [],
    element_details_opened: ['atomic_number'],
    solubility_table_opened: [],
    solubility_cell_opened: ['cation', 'anion'],
    global_search_opened: [],
    global_search_performed: ['query_length', 'result_count'],
    global_search_result_opened: ['result_type', 'result_id']
  };

  var GOAL_NAMES = Object.keys(GOAL_PARAMS);
  var cfg = root && root.CHEM_CONFIG && typeof root.CHEM_CONFIG === 'object' ? root.CHEM_CONFIG : {};
  var rawId = cfg.yandexMetrikaId;
  var id = '';
  if (typeof rawId === 'number') rawId = String(rawId);
  if (typeof rawId === 'string') {
    var trimmed = rawId.trim();
    if (/^[1-9]\d{0,11}$/.test(trimmed)) id = trimmed;
  }

  var initialized = false;
  var scriptRequested = false;

  function sanitizeParams(name, params) {
    var allowed = GOAL_PARAMS[name];
    var out = {};
    if (!allowed || !allowed.length) return out;
    if (!params || typeof params !== 'object' || Array.isArray(params)) return out;
    for (var i = 0; i < allowed.length; i++) {
      var key = allowed[i];
      if (!Object.prototype.hasOwnProperty.call(params, key)) continue;
      var value = params[key];
      if (typeof value === 'number' && isFinite(value)) out[key] = value;
      else if (typeof value === 'boolean') out[key] = value;
      else if (typeof value === 'string') out[key] = value.slice(0, 80);
    }
    return out;
  }

  function trackGoal(name, params) {
    if (!id || !initialized) return false;
    if (!Object.prototype.hasOwnProperty.call(GOAL_PARAMS, name)) return false;
    if (typeof root.ym !== 'function') return false;
    var clean = sanitizeParams(name, params);
    try {
      if (Object.keys(clean).length) root.ym(id, 'reachGoal', name, clean);
      else root.ym(id, 'reachGoal', name);
      return true;
    } catch (err) {
      return false;
    }
  }

  function init() {
    if (!id || initialized) return false;
    initialized = true;
    if (typeof root.ym !== 'function') {
      root.ym = function () { (root.ym.a = root.ym.a || []).push(arguments); };
      root.ym.l = 1 * new Date();
    }
    if (typeof document !== 'undefined' && !scriptRequested) {
      scriptRequested = true;
      try {
        var src = 'https://mc.yandex.ru/metrika/tag.js?id=' + encodeURIComponent(id);
        var existing = null;
        var all = document.getElementsByTagName ? document.getElementsByTagName('script') : [];
        for (var i = 0; i < all.length; i++) {
          if (all[i] && all[i].src === src) { existing = all[i]; break; }
        }
        if (!existing) {
          var script = document.createElement('script');
          script.async = true;
          script.src = src;
          var first = all && all.length ? all[0] : null;
          if (first && first.parentNode) first.parentNode.insertBefore(script, first);
          else if (document.head) document.head.appendChild(script);
          else if (document.documentElement) document.documentElement.appendChild(script);
        }
      } catch (err) { /* сеть/скрипт недоступны — сайт продолжает работать */ }
    }
    try {
      root.ym(id, 'init', {
        clickmap: true,
        trackLinks: true,
        accurateTrackBounce: true,
        webvisor: false
      });
    } catch (err) { /* заглушка или внешний скрипт могут быть недоступны */ }
    return true;
  }

  var api = {
    id: id,
    enabled: !!id,
    goals: GOAL_NAMES.slice(),
    params: GOAL_PARAMS,
    isInitialized: function () { return initialized; },
    trackGoal: trackGoal,
    init: init,
    sanitizeParams: sanitizeParams
  };

  if (typeof document !== 'undefined') {
    if (document.readyState === 'loading') {
      document.addEventListener('DOMContentLoaded', function () { init(); }, { once: true });
    } else {
      init();
    }
  }

  return api;
});
