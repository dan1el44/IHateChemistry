# IHateChemistry — HANDOFF

Состояние на 16.12.2026. Этап «Глобальный поиск и Яндекс Метрика» завершён; commit и push не выполнялись (по условию задачи). Ниже сначала описан текущий этап, затем сохранён архив предыдущего этапа «Расчётные задачи».

**Дополнение после этапа:** по отдельному запросу пользователя счётчик `115114074` возвращён. В `dist/config.js` теперь `yandexMetrikaId: '115114074'`, поэтому Метрика снова включена — но через новый `metrika.js`: один `init` с `clickmap:true, trackLinks:true, accurateTrackBounce:true, webvisor:false`, без старого `noscript`-пикселя и без `hit` на переключение вкладок; работают 13 новых JavaScript-целей. Чтобы отключить статистику, достаточно снова поставить пустую строку.

## Текущий этап — «Глобальный поиск и Яндекс Метрика»

### Что добавлено

#### Глобальный поиск

- В верхней лабораторной полосе (`dist/index.html`, `.lab-strip`) появилась кнопка `#globalSearchBtn` («Поиск», с подсказкой `Ctrl K`). Она и сочетания `Ctrl+K` / `Cmd+K` (работают и из полей ввода), а также `/` вне поля ввода открывают одно общее модальное окно `ui.modal.type === 'search'`; состояние поиска лежит в `searchUi` (`query`, `results`, `flat`, `activeIndex`, `timer`, `lastTracked`). Прежние поиски внутри вкладок «Конспекты» (`#sumSearch`) и «Карточки» (`#cardsSearch`) не удалялись; рядом с ними добавлена ссылка «Искать везде» (`data-action="global-search-open" data-prefill="1"`), переносящая текущий запрос в общее окно.
- `dist/search.js` — чистый UMD-движок без DOM и сети (`window.CHEM_SEARCH`, `module.exports` в Node). Экспортирует `foldSearch` (1:1 по длине — для подсветки в DOM), `foldCase`, `normalizeQuery`, `normalizeFormula`, `isFormulaLike`, `chemicalTokens`, `plainText` / `mathToPlain` (LaTeX/Markdown → плоский текст, `H_2SO_4`/`\mathrm{H_2SO_4}` → `H2SO4`), `buildSiteIndex`, `buildIndex`, `search`, `highlightHtml`, `highlightSnippet`, `chemicalTokens`, `slugifyTopic`, `TYPE_GROUPS`.
- Индекс строится лениво при первом открытии поиска (`getGlobalSearchIndex` в `app.js`) из `CHEM_FORMULAS` (86), `CHEM_COMPOUNDS` (20), `CHEM_REACTIONS` (56), `CHEM_TERMS` (131), `CHEAT_SHEETS` (10), `STUDY_PACK.topic_summaries` (10) и `TICKETS_DATA` (106) — всего **419 записей**.
- Что индексируется: формулы — `name`, `plain`, `aliases`, `purpose`, `symbols`, `conditions`; вещества — `formula`, `name`, `synonyms`, `note`; реакции — уравнение (`reactionEquationText`), реагенты/продукты, `title`, `type`, `conditions`, `note`, обратимость; термины — `term`, `synonyms`, `definition`; шпаргалки — `title`, `topic`, `mainIdea`, определения, ошибки, самопроверка; конспекты — `topic`, `overview`, `simple_explanation`, `key_formulas`, `common_mistakes`; карточки — `title`, `short_answer`, `simple_explanation`, `clean_notes`, `fixed_typos`, `lecturer_traps`, `text`.
- Нормализация текста: регистр, `ё → е`, схлопывание пробелов, Unicode-подстрочные/надстрочные цифры и знаки (`₂ → 2`, `⁺ → +`), NBSP/узкие пробелы. Для текстовых запросов дополнительно работает совпадение по всем словам, если точной фразы нет; сниппет показывает первое совпадение с окном и экранирует данные.
- Формульные запросы (латиница/цифры/скобки/заряды, например `H2SO4`, `H₂SO₄`, `CO`, `Co`, `PbSO4`) идут отдельным режимом `exact`: из case-preserving текста извлекаются максимальные химические токены (`chemicalTokens`), совпадение — по точному токену с учётом регистра. Поэтому `CO` не находит `Co`/`Cox`/`CH3COOH`, а `Co` не находит `CO`/`CO₂`/`Cox`; для `H2SO4` подстрочная запись `H₂SO₄` нормализуется в тот же токен. Если точных токенов нет (например, строчный `co`), включается обычный регистронезависимый режим — «дополнительные совпадения без учёта регистра допустимы». `серная кислота` находит карточку `c-h2so4` по названию/синониму.
- Результаты сгруппированы в фиксированном порядке: **Формулы → Реакции → Термины → Шпаргалки → Конспекты → Карточки**. В каждой строке — название и фрагмент с `<mark class="gs-hit">` (безопасно: исходный текст экранируется, запрос не вставляется как HTML), тема и маленькая метка типа (`Вещество` для карточек формул веществ). Внутри групп сортировка по релевантности (точное название/синоним/формула выше), затем по порядку данных.
- UI: поле `role="combobox"`, `aria-controls="gsResults"`, `aria-activedescendant="gs-opt-N"`, активная строка `.gs-row.is-active`, `role="option"`; `↑`/`↓` меняют активную строку (с закольцовыванием), `Enter` открывает её, `Esc` закрывает окно и возвращает фокус на открывшую кнопку, `Tab` остаётся внутри окна (`trapModalFocus`). Пустое состояние: подсказка «Что ищем?» с 4 примерами-кнопками; для запроса <2 символов — «Введите минимум 2 символа»; при отсутствии совпадений — «Ничего не найдено». Кнопка очистки `#gsClear`.
- Постоянные ссылки (обрабатываются в `routeInfo()` и `applyRouteFromHash()`):
  - `#reference?section=formulas&item=<id>` — формула справочника или карточка вещества (`c-h2so4`, `c-co`, `c-co-element`, …);
  - `#reference?section=reactions&item=<id>`, `#reference?section=terms&item=<id>`, `#reference?section=cheatsheets&item=<id>`;
  - `#summaries?topic=<тема>&q=<запрос>` — тема конспекта, `ui.summaries.simple=false`, `hitQuery` для подсветки;
  - `#cards?card=<файл>&reveal=1&q=<запрос>` — очередь из одной карточки, раскрытый разбор, подсветка.
  После открытия запись прокручивается в экран: у справочных карточек — существующий `.is-ref-highlight` (`scrollToReferenceAnchor`), у конспекта — `.sum-hero.is-search-target` + `mark.sum-hit` в любом `.sum-block` (общий `applySumHit` теперь обходит все блоки и использует безопасный `highlightTextIn`), у карточки — `.card-panel.is-search-target` + `mark.search-hit`. Ссылки восстанавливаются после `reload`, работают `hashchange`/`popstate`.
- `highlightTextIn(root, query, markClass, maxMarks)` — общий безопасный DOM-хайлайтер: TreeWalker по текстовым узлам, пропуск `.katex, mark, script, style, textarea, svg`, экранирование каждого куска, регистро/ё/подстрочная нормализация; используется для конспектов, карточек и прежнего поиска по конспектам.
- `dist/reference/compounds.js` — новая отдельная коллекция из 20 карточек формул веществ (`c-h2so4`, `c-co`, `c-co-element`, `c-h2o`, `c-naoh`, …) с `formula`, `name`, `synonyms`, `topic`, `note`. Рендерятся в «Справочник → Формулы» блоком «Формулы веществ» (`compoundCardHtml`, `.ref-compound-grid`), учитываются в счётчике `refControlsHtml` и подзаголовке справочника. `dist/reference/formulas.js` и `validate_reference.py` не менялись; `validate_reference.py` по-прежнему проверяет 86 формул и проходит.

#### Необязательная Яндекс Метрика

- Из `dist/index.html` удалены жёстко прописанный счётчик `115114074`, `noscript`-пиксель и `hit` по `hashchange`. Подключение теперь только через `dist/config.js`:
  `window.CHEM_CONFIG = Object.assign({ yandexMetrikaId: '115114074' }, window.CHEM_CONFIG || {});`
  На этапе ID был пустой строкой; затем по запросу пользователя возвращён `115114074`.
- `dist/metrika.js` (UMD, `window.CHEM_METRIKA`, `module.exports` в Node) валидирует ID как `/^[1-9]\d{0,11}$/` (числовой ID тоже принимается), только тогда создаёт очередь-заглушку `window.ym` (если её нет), вставляет один async-скрипт `https://mc.yandex.ru/metrika/tag.js?id=<id>` и один раз вызывает `ym(id, 'init', { clickmap: true, trackLinks: true, accurateTrackBounce: true, webvisor: false })`. Никаких `hit`/`pageview` на переключение вкладок, `ssr`/`ecommerce`/`webvisor` в init нет. Пустой/неверный ID: скрипт не вставляется, `window.ym` не создаётся, сетевых запросов нет (проверено в браузере и Node-тестами).
- `window.CHEM_METRIKA.trackGoal(name, params)` в `app.js` вызывается через обёртку `trackGoal`; при отсутствии/неинициализированном счётчике или исключении возвращает `false`, не ломая UI. В `metrika.js` жёстко заданы 13 имён целей и белый список параметров для каждой; лишние поля (формулы, ответы, запрос, `localStorage`, любые объекты) отбрасываются. Для целей без параметров `reachGoal` вызывается без 4-го аргумента.
- Цели и точки вызова:
  - `molar_mass_calculated` — `runMolarCalculation()` после `setMolarResult(result)`, если `result.ok`; дедупликация по подписи `formula|molarMass` в `molarUi.lastTrackedSig` (без параметров).
  - `cheatsheet_opened` — `trackVisibleCheatsheets()` (при рендере `activeTab==='reference' && section==='cheatsheets'`, по видимым в viewport карточкам, плюс на скролле с троттлингом) или `trackCheatOpen(id)` при открытии по постоянной ссылке/из поиска; `cheatGoalSeen` не даёт дублировать одну шпаргалку за сессию; параметр `{ topic_id: sheet.id }` (`cheat-…`).
  - `cheatsheet_printed` — `printReference()` перед `prepareReferencePrint()`/`window.print()`; `{ scope: 'cheatsheets' | 'formulas' }`.
  - `calculation_task_started` — в `submitCalcAnswer()` после `stats.attempts += 1` (только для валидного числового ответа), один раз на задачу через `p.goalStarted`, сбрасывается в `resetCalcTask`; без параметров.
  - `calculation_task_solved` — там же в ветке `res.ok` при `p.resolved === null` (до открытия решения; подсказка не влияет).
  - `calculation_solution_revealed` — в `revealCalcSolution()` внутри `if (!p.solutionShown)` (первое открытие; после верного ответа тоже срабатывает, как факт открытия решения).
  - `periodic_table_opened` — `openPeriodicTable()` после проверки данных; без параметров.
  - `element_details_opened` — `openPeriodicElement(z)` после валидации; `{ atomic_number: Number(z) }`.
  - `solubility_table_opened` — `openSolubilityTable()`; без параметров.
  - `solubility_cell_opened` — `openSolCell(cation, anion)` после валидации; `{ cation, anion }` — id из `SOLUBILITY_DATA` (например, `Na`, `Cl`, `SO4`).
  - `global_search_opened` — `openGlobalSearch()` после открытия окна; без параметров.
  - `global_search_performed` — `runGlobalSearch()` после debounce 280 мс или немедленно по `Enter`/выбору примера; один раз на нормализованный запрос в рамках открытой сессии (`searchUi.lastTracked`); параметры только `{ query_length: trimmed.length, result_count: res.total }`.
  - `global_search_result_opened` — `openSearchResultByIndex(i)` перед навигацией; `{ result_type, result_id }` (`result_id`: id справочной записи, `sum-…` у конспекта, имя файла у карточки).
- В интерфейсе: в футер добавлено короткое уведомление `.site-footer-privacy` («Прогресс хранится только в этом браузере. Для статистики… используется Яндекс Метрика — без формул, ответов, поисковых запросов, кодов прогресса и личных данных. Подробнее»), кнопка `data-action="open-privacy"` открывает модалку `type: 'privacy'` (`modalPrivacyHtml`) с подробностями. В подвале окна поиска — отдельная строка о локальном поиске и том, что в статистику уходят только длина запроса и число результатов.
- README: добавлены разделы «Глобальный поиск» и «Яндекс Метрика (необязательно)» с инструкцией по ID, таблицей «событие — когда срабатывает — параметры — имя цели в Метрике», инструкцией «Как создать JavaScript-цель», обновлённым текстом о приватности (прогресс локально, для статистики — Метрика), описанием новых файлов, команд проверки и исправленными счётчиками справочника.

### Новые и изменённые файлы этапа

- `dist/search.js` — новый локальный поисковый движок (UMD, без DOM/сети), 419 записей индексируются из данных.
- `dist/reference/compounds.js` — новый файл: 20 карточек формул веществ.
- `dist/config.js` — новый единый конфиг `window.CHEM_CONFIG.yandexMetrikaId` (сейчас `'115114074'`).
- `dist/metrika.js` — новый необязательный загрузчик счётчика и `trackGoal`.
- `dist/app.js` — константы `COMPOUNDS`/`COMPOUND_BY_ID`/`TERM_BY_ID`/`SEARCH`, `searchUi`, глобальный поиск и подсветка (`highlightTextIn`, `applySumHit`), `routeInfo`/`applyRouteFromHash`/`init` для постоянных ссылок, `renderFormulas`/`compoundCardHtml`/`refControlsHtml`/`renderReference`, обёртки `trackGoal` и вызовы во всех точках, `modalPrivacyHtml`, `syncModal`/`focusModal`/`closeModal` для search/privacy, клавиатура (Ctrl/Cmd+K, `/`, стрелки/Enter в поиске), `render` трекинг видимых шпаргалок, обновлённый `modalKeysHtml`.
- `dist/index.html` — кнопка поиска `#globalSearchBtn`, подключены `config.js`, `metrika.js`, `search.js`, `reference/compounds.js`; удалён старый жёсткий сниппет Метрики и hashchange-hit; версии `style.css`, `app.js`, новых скриптов — `?v=20261216-4`.
- `dist/style.css` — дописан блок «Этап „Глобальный поиск и Яндекс Метрика“»: `.hdr-search-btn`, `.search-global-*`, `.site-footer-privacy`, `.privacy-body`, `.gs-*`, `.is-search-target`, `mark.search-hit`, `.ref-compound-*`, адаптив ≤680/≤560/≤420px.
- `tests/test_search.js` — новый Node-тест (55 проверок, 419 записей).
- `tests/test_metrika.js` — новый Node-тест (48 проверок).
- `README.md`, `HANDOFF.md` — обновлены.
- `_work/e2e_search_analytics.js`, `_work/e2e_search_analytics.out`, `_work/shots/search_*` — черновики E2E и скриншоты; `_work/` в `.gitignore`. Также сохранён прогон старого регресса `_work/final_old_regression.out`.

### Что проверено

1. `python validate_notes.py` — EXIT 0 (106 заметок / 106 изображений).
2. `python validate_study_pack.py` — `ALL CHECKS PASSED`, EXIT 0.
3. `python validate_reference.py` — `ALL CHECKS PASSED`, EXIT 0 (10 шпаргалок, 86 формул, 56 реакций, 131 термин, 118 элементов; новый `compounds.js` валидатор не затрагивает).
4. `node tests/test_molar_mass.js` — `ALL MOLAR MASS TESTS PASSED (13)`, EXIT 0.
5. `node tests/test_tables.js` — `ALL TABLE DATA TESTS PASSED (16)`, EXIT 0.
6. `node tests/test_calc_tasks.js` — `ALL CALC TASK TESTS PASSED (22049 checks, 19 templates × 3 levels × 20 seeds = 1140 generated tasks)`, EXIT 0.
7. `node tests/test_search.js` — `ALL SEARCH TESTS PASSED (55 checks, 419 indexed records)`, EXIT 0: H2SO4 / H₂SO₄ / «серная кислота» → `c-h2so4`; реакция по продукту `PbSO4`, реагенту H2SO4, названию и типу; термин по синониму «схлопывание золя» → «Коагуляция»; `CO` ≠ `Co` и не смешивается с `Cox`/`CH3COOH`/`Na2CO3`; ё/е; пустой результат; экранирование XSS в `highlightHtml`/`highlightSnippet`.
8. `node tests/test_metrika.js` — `ALL METRIKA TESTS PASSED (48 checks)`, EXIT 0: пустой/неверный ID — нет скрипта/вызовов/исключений; валидный ID — один `init` с точными опциями, один скрипт; белый список параметров (формула/ответ/запрос/лишние поля не уходят); все 13 целей; устойчивость к исключению `ym` и работе без счётчика.
9. **Новый браузерный E2E** `_work/e2e_search_analytics.js` (собственный локальный http-сервер `:8161`, headless Edge/CDP `:9361`, `Network.setBlockedURLs` для `mc.yandex.ru`, Google Fonts) — **127/127 проверок**:
   - пустой ID: `window.CHEM_CONFIG.yandexMetrikaId === ''`, `window.ym` отсутствует, тега `tag.js` и сетевых запросов к Метрике нет, `trackGoal` возвращает `false`; кнопка поиска в верхней панели и уведомление в футере видны; 7 старых вкладок на месте;
   - глобальный поиск: клик по кнопке/`Ctrl+K` (в том числе из поля ввода)/`/` открывает общее окно и фокусирует поле; `H2SO4` даёт 6 групп (формулы 1, реакции 4, термины 1, шпаргалки 1, конспекты 2, карточки 7), `c-h2so4` первая с темой «Растворы» и `<mark>` в сниппете; `H₂SO₄` и «серная кислота» находят ту же запись; `PbSO4` → реакция `r-electrochem-lead-sulfation` первой, подсветка продукта; «схлопывание золя» → термин `t-colloid-coagulation` «Коагуляция»; `CO` → `c-co` без `c-co-element`/`c-ch3cooh`/`c-na2co3`; `Co` → только `c-co-element`; пустой результат показывает «Ничего не найдено», `aria-activedescendant` снимается; запрос `<img onerror=…>` не исполняется и экранирован; очистка возвращает пустое состояние;
   - клавиатура: `ArrowDown`/`ArrowUp` (включая закольцовывание) меняют `.is-active`/`aria-activedescendant`, фокус остаётся в поле; `Enter` открывает активный результат; `Esc` закрывает окно и возвращает фокус на `#globalSearchBtn`;
   - постоянные ссылки и перезагрузка: `#reference?section=formulas&item=c-h2so4` (справочник, карточка «Серная кислота», `.is-ref-highlight`, в viewport), `#reference?section=reactions&item=r-electrochem-lead-sulfation`, `#reference?section=terms&item=t-colloid-coagulation`, `#reference?section=cheatsheets&item=cheat-electrochem`, `#summaries?topic=…&q=энтропия` (`.sum-title` = тема, `mark.sum-hit` > 0, `.is-search-target`), `#cards?card=…&reveal=1&q=H2SO4` (режим study, разбор раскрыт, `mark.search-hit`, «Карточка 1 из 1»); все проверены до и после `reload`;
   - прежний поиск по конспектам и карточкам работает; ссылка «Искать везде» открывает общее окно с текущим запросом «энтропия» и результатами;
   - старые данные: импорт старого кода `CHEM1.` с `v:1` без `ca` даёт XP 7, прочитанные темы и нулевую статистику `calc`; старое сохранение без `calc` в `localStorage` загружается с XP 11, 6 строками нулевой статистики; модалка о приватности открывается;
   - включённый ID `12345678` через `Page.addScriptToEvaluateOnNewDocument` + заглушка `window.ym`: ровно один `init` и один тег `tag.js?id=12345678`, опции точно `{clickmap:true,trackLinks:true,accurateTrackBounce:true,webvisor:false}`; переключение вкладок не даёт `hit`/повторного `init`; `cheatsheet_opened` с `{topic_id:'cheat-…'}` (по одному разу на шпаргалку), печать `cheatsheet_printed` с `scope:'cheatsheets'` и `'formulas'`; `periodic_table_opened`; `element_details_opened {atomic_number:27}`; `solubility_table_opened`; `solubility_cell_opened {cation:'Na',anion:'Cl'}`; молярная масса `H2SO4` — одна цель `molar_mass_calculated` без параметров, невалидная формула цель не шлёт; расчётные задачи — `calculation_task_started` один раз на задачу (повторная попытка не дублирует), `calculation_task_solved` только до решения, после просмотра решения верный ответ не даёт `solved`, `calculation_solution_revealed` один раз; глобальный поиск — `global_search_opened` без параметров, посимвольный ввод `H2SO4` даёт ровно один `global_search_performed` после паузы с `{query_length:5,result_count:N}` (N совпадает с числом результатов в DOM) и без текста запроса, `Enter` даёт `global_search_result_opened {result_type:'formula',result_id:'c-h2so4'}`; за всю SPA-сессию нет `hit`, `init` один, формула H2SO4 не уходит ни в одной цели;
   - неверный ID `'abc123'`: интеграция выключена, `window.ym` не вызывается, тега `tag.js` и запросов нет, `trackGoal` → `false`;
   - мобильная вёрстка 360×740, DPR 2, mobile: главная без горизонтального переполнения, кнопка поиска в экране, окно поиска на весь экран без переполнения, выдача с примерами «серная кислота» читаема (2 результата), `Enter` открывает `c-h2so4` — карточка в экране, переполнения нет; скриншоты `_work/shots/search_mobile_results.png`, `search_mobile_target.png`, `search_desktop_home.png`;
   - JS-ошибок приложения за весь сценарий 0 (ошибки блокированной внешней загрузки `mc.yandex.ru`/шрифтов отфильтрованы).
10. **Старый регрессионный E2E** `_work/e2e_old_and_ref_calc_run.js` (порты `8141`/`9341`, подняты на время прогона и остановлены) — **27/27**: 7 вкладок, все старые разделы, калькулятор H2SO4, справочник, режим «Скрыть пояснения», связанные формулы/источники, старое сохранение, экспорт/сброс/импорт CHEM1, ошибок 0.
11. После изменений повторно прогнаны прежние E2E расчётных задач: `_work/e2e_calc_desktop.js` — **99/99**, `_work/e2e_calc_mobile.js` (360×740, DPR 2) — **36/36**; JS-ошибок 0. Логи: `_work/calc_desktop_after_search.out`, `_work/calc_mobile_after_search.out`.

### Точки расширения и заметки

- **Новое вещество для поиска:** добавить объект в `dist/reference/compounds.js` с уникальным `id` вида `c-…`, `formula`, `name`, `synonyms[]`, `topic` (из `TOPICS`), `note`. Оно автоматически попадёт в «Формулы веществ» и в поиск (тип `formula`, `subtype:'compound'`), постоянная ссылка — `#reference?section=formulas&item=<id>`. Для поиска по формуле достаточно латинской формулы; для названия — `name`/`synonyms`.
- **Новый тип результатов поиска:** добавить группу в `TYPE_GROUPS` (`dist/search.js`), ветку сборки записей в `buildSiteIndex` и соответствующий маршрут/подсветку в `app.js`.
- **Новая цель Метрики:** добавить имя и белый список параметров в `GOAL_PARAMS` (`dist/metrika.js`), вызвать `trackGoal(name, params)` в нужном месте `app.js`, добавить строку в таблицу README. Без обновления белого списка цель не отправится (by design).
- **Новый ID Метрики:** менять только `dist/config.js`; при пустом/неверном ID сайт не делает запросов к `mc.yandex.ru`. Сейчас там указан `115114074`. Реальный сетевой счётчик в E2E не проверялся (внешний скрипт блокировался; проверялись вызовы через заглушку `window.ym`); после включения стоит проверить поступление целей в отладчике Метрики.
- `cheatsheet_opened` по смыслу — «шпаргалка впервые показана/открыта»: срабатывает для видимых карточек при рендере раздела и для явно открытой по ссылке/из поиска, не более одного раза на `id` за сессию страницы. Если нужен строго кликовый триггер, это меняется в `trackVisibleCheatsheets`/`trackCheatOpen`.
- Поисковый индекс кэшируется в памяти (`globalSearchIndex`) после первого открытия поиска; новые данные подхватываются после перезагрузки страницы. `compounds` — отдельный файл, поэтому `reference/formulas.js` и его строгий валидатор не тронуты.
- В `README` старый жёстко прописанный сниппет заменён описанием нового подключения через конфиг; счётчик `115114074` возвращён установкой ID в `dist/config.js`.

---

## Архив предыдущего этапа — «Расчётные задачи»

## Что уже было до этого этапа

Статический сайт в `dist/` без фреймворков и сборки: 7 вкладок, конспекты, карточки, квизы, три тренажёра, «Маршрут» с диагностикой, прогресс с экспортом/импортом, справочник, калькулятор молярной массы, периодическая таблица и таблица растворимости, локальный KaTeX. Эти функции не переписывались; все прежние проверки проходят.

## Что добавлено

### Четвёртый тренажёр «Расчётные задачи»

- В хабе «Тренажёры» первой идёт широкая акцентная карточка `.drill-card-calc` («Расчётный практикум · 6 тем · 19 шаблонов»): описание тем, счётчики «Тем / Шаблонов / Самостоятельно / Разобрано», пометка «Без XP · прогресс по темам сохраняется» и ссылка-CTA `#calcHubLink` на отдельный адрес.
- Отдельный адрес: канонический `#drills/problems` (алиас `#problems`). Поддерживаются параметры `?topic=stoich|solutions|gases|thermo|equilibrium|electro&level=easy|medium|hard`: при загрузке/переходах по истории они открывают нужную тему и сложность, при выборе в интерфейсе адрес обновляется через `history.replaceState`.
- Из `#drills/problems` можно выйти кнопкой «Тренажёры», клавишей Escape (в том числе из поля ответа) или переходом на обычный `#drills`; обычный `#drills` всегда показывает хаб. Возврат/вперёд браузера восстанавливают тренажёр и выбранную тему/сложность.
- Шесть тем, 19 шаблонов, у каждого шаблона три уровня сложности:
  - **Стехиометрия** (3): масса продукта по уравнению; выход продукта; объём газа по массе реагента.
  - **Растворы** (3): массовая доля; разбавление водой; молярная концентрация.
  - **Газовые законы** (4): объём газа при н. у.; уравнение Менделеева — Клапейрона (давление); объединённый газовый закон; средняя молярная масса смеси.
  - **Термохимия** (3): теплота сгорания по термохимическому уравнению; нагревание воды `Q = cmΔt`; закон Гесса по ΔH°f.
  - **Равновесие и кинетика** (3): средняя скорость по изменению концентрации; скорость по закону действующих масс; константа равновесия H₂ + I₂ ⇌ 2HI.
  - **Электрохимия** (3): масса металла по закону Фарадея; объём H₂ при электролизе воды; ЭДС гальванического элемента по стандартным потенциалам.
- Каждый запуск вызывает `CALC_TASKS.generate(topicId, levelId)` без seed и получает новый вариант; предыдущий шаблон не повторяется, если в теме есть альтернатива (до 8 попыток в `resetCalcTask`). При заданном seed генерация детерминирована (используется в тестах).
- Интерфейс: условие, поле ответа с единицей измерения, кнопки «Проверить», «Подсказка» (переключатель, `aria-expanded`), «Показать решение», «Следующая задача»; селекты темы и сложности. Подсказка объясняет первый шаг и не содержит готового ответа. Решение всегда состоит из четырёх шагов: «Формула», «Подстановка», «Расчёт», «Ответ» (с единицами; для безразмерной Kс это явно указано).
- Проверка ответа: принимаются запятая и точка, пробелы-разделители тысяч, типографский минус; пустой и нечисловой ввод не считается попыткой. Допуск явно выводится в помощи: `max(0,5·10^(−decimals), 0,5 % от ответа)`; рядом показаны требование округления и примеры `12,5` / `12.5`. После неверного ответа поле остаётся активным, фокус возвращается в него; при близком к допуску значении выводится «Почти! Но пока мимо». После верного ответа поле и «Проверить» блокируются, фокус переходит на «Следующую задачу».
- Классификация: верный ответ до открытия решения → `solved` (решено самостоятельно; подсказка не мешает); открытие решения до верного ответа → `analyzed` (разобрано) сразу, даже если потом ввести верный ответ; повторное открытие решения счётчик не увеличивает; открытие решения после верного ответа не переклассифицирует задачу. В разобранной задаче верный ввод увеличивает `attempts` и `correct`, но не `solved`.
- **XP и серия за расчётные задачи намеренно не начисляются** (в интерфейсе и в карточке хаба это написано): так нет накрутки повторами; статистика ведётся только по темам. Старые тренажёры, их XP, серия и `state.drills` не изменены.
- Клавиатура: Enter в поле ответа отправляет форму (`handleMolarSubmit` → `submitCalcAnswer`), Tab идёт по естественному порядку, Escape из поля/страницы возвращает в хаб и ставит фокус на `#calcHubLink`; после перерисовки фокус ставится на подсказку, решение, поле или следующую задачу в зависимости от действия. У live-региона `#calcFeedback` есть `role="status"`/`aria-live="polite"`, плюс скрытый `#calcSrStatus`.

### Прогресс, сохранение, экспорт/импорт и сброс

- В `defaultState()` добавлено поле `calc`: по каждой теме `{ attempts, correct, solved, analyzed }` (нули). `freshCalcStats()` строит объект по `CALC_TOPICS`.
- `normalizeState()` читает `raw.calc` по известным id тем, приводит к целым неотрицательным числам, ограничивает `correct ≤ attempts`, `solved ≤ correct`, обрезает сверхбольшие значения; отсутствие поля или старых тем даёт нули. Старые сохранения без `calc` работают.
- `saveState()` сохраняет всё состояние целиком, включая `calc`; ответы и открытие решения вызывают его сразу.
- Экспорт (`stateToCompact`): если есть ненулевая статистика, в компактный JSON добавляется `ca` — объект по id темы с массивами `[attempts, correct, solved, analyzed]` (нулевые темы не включаются). Версия остаётся `v: 2`, старые поля (`x, r, c, q, e, d, s, mi, tr, dg`) не менялись. `compactToState` читает `p.ca`, отсутствие `ca` даёт нули; принимаются старые коды `v: 1` и `v: 2` без `ca`.
- `hasProgress` учитывает `calc` (иначе импорт поверх/в пустое состояние определялся бы неверно), `summaryOfState` добавляет «расчётных задач: N» если они есть.
- Общий сброс (`resetProgress`) возвращает `defaultState()` (включая нулевой `calc`) и сбрасывает `ui.drills.problems`; подтверждение упоминает расчётные задачи. Экспорт/импорт работают как раньше, теперь с `ca`.
- Во вкладке «Прогресс» добавлена плитка «расчётных задач решено самостоятельно · разобрано: N · проверок: M» и панель `#calcProgressPanel` с общей сводкой и шестью строками по темам (самостоятельно, разобрано, верных проверок из попыток, точность). В хабе и на странице тренажёра — счётчики темы.

## Где данные и логика

### `dist/calc_tasks.js` (новый, UMD-подобный IIFE)

Не зависит от DOM; в браузере выставляет `window.CALC_TASKS`, в Node экспортируется через `module.exports` (нужно тестам). Внутри:

- `LEVELS` — `easy/medium/hard` с русскими названиями; `TOPICS`/`TOPIC_DEFS` — темы и списки id шаблонов; `TEMPLATES` — массив описаний шаблонов `{ id, topic, title, generate(level, rng) }`; `templateCount = 19`.
- Утилиты: `createRng(seed)` (mulberry32), `randInt`, `randStep`, `pick`, `shuffleWith`, `roundTo`; форматирование `formatNumber` (русская запятая, NBSP-разряды, минус U+2212), `formatShort`, `formatAnswer`, `toleranceFor`, `formatTolerance`, `roundingText`; разбор `parseAnswer` (запятая/точка/пробелы/минус, ошибки `empty`/`invalid`) и `checkAnswer(task, raw)` (`correct`/`wrong`/`empty`/`invalid`, поле `diff`).
- `makeTask(fields)` — единая сборка: округляет ответ, считает допуск, формирует четыре шага, дописывает к условию требование округления и единицы. Все шаблоны возвращают `{ prompt, hint, steps[4], answer: { value, decimals, unit, tolerance, toleranceRel }, params }`; `generate()` оборачивает это метаданными `{ templateId, templateTitle, topicId, topicTitle, levelId, levelTitle, seed, id }`.
- Справочные учебные наборы (молярные массы округлены для школы): `OXIDES`, `GAS_REACTIONS`, `SOLUTES`, `GASES`, `FUELS`, `HESS_REACTIONS` (реальные ΔH°f, кДж/моль), `DEPOSIT_METALS`, `ELECTRODES` (реальные стандартные потенциалы, В). Константы: `VM = 22,4`, `R_KPA = 8,314`, `F_CONST = 96485`, `C_WATER = 4,2`.
- Публичный API: `CALC_TASKS.version/topics/templates/templateCount/levels`, `generate(topicId, levelId, seed?)`, `createRng`, `roundingText`, `parseAnswer`, `checkAnswer`, `toleranceFor`, `formatNumber`, `formatShort`, `formatAnswer`, `formatTolerance`, `roundTo`, `constants`. У темы в `topics` есть вложенный `templates` (каждый шаблон — исходный объект с `generate`).

### `dist/app.js`

- Данные/константы вверху: `CALC`, `CALC_TOPICS`, `CALC_LEVELS`, `CALC_TOPIC_BY_ID`, `CALC_LEVEL_BY_ID`, `CALC_TEMPLATE_COUNT`. Если `calc_tasks.js` не подключён, хаб и старые функции работают, карточка и раздел прогресса не показываются.
- Состояние/прогресс: `freshCalcStats`, `calcStatsFor`, `calcTotals`, `defaultState` (поле `calc`), `normalizeState` (блок нормализации `raw.calc`), `stateToCompact`/`compactToState` (`ca`), `hasProgress`, `summaryOfState`, `resetProgress`.
- UI-состояние: `ui.drills.problems` (`{ topicId, levelId, taskNo, task, input, wrongAttempts, hintShown, solutionShown, resolved: null|'solved'|'analyzed', answeredCorrectly, feedback, srStatus }`); `resetTabRoot('drills')`, `drillsHome`, `startDrill` очищают его. `ui.drills.view === 'problems'` рендерится `renderCalcProblems()`.
- Роутер: `routeInfo()` (обычные вкладки + `#drills/problems`, `#problems`, `#drills/calc`), `applyRouteFromHash()` (вызывается из `hashchange` и `popstate`), `handleHashChange`, `handleRoutePop`; `goTab` и обработчик tab-ссылок не переписывались. `calcHubHref(topicId, levelId)`, `setCalcProblemsUrl()`.
- Функции тренажёра: `calcHubHref`, `calcDefaultTopicId`, `calcDefaultLevelId`, `calcStatsFor`, `calcTotals`, `calcTopicTemplateCount`, `resetCalcTask`, `makeCalcProblems`, `startCalcProblems`, `activeCalcProblems`, `clearCalcProblems`, `setCalcProblemsUrl`, `calcHome`, `toggleCalcHint`, `revealCalcSolution`, `nextCalcTask`, `submitCalcAnswer`, `calcProgressPanelHtml`, `calcStepHtml`, `renderCalcProblems`.
- Интеграция: `renderDrillsHub` (карточка `.drill-card-calc` и обновлённый подзаголовок «Четыре тренажёра…»), `renderDrills` (ветка problems), `renderProgress` (плитка + `${calcProgressPanelHtml()}`), `handleClick` (кейсы `calc-home`, `calc-hint`, `calc-solution`, `calc-next`), `handleInput` (`calcAnswer` → `p.input`), `handleChange` (`calcTopic`/`calcLevel` → `resetCalcTask`, `setCalcProblemsUrl`, `render`, фокус на селект), `handleKeydown` (Escape из `calcAnswer` и со страницы problems), `handleMolarSubmit` (ветка формы `calcForm` → `submitCalcAnswer`), `init` (стартовый разбор маршрута, `startCalcProblems`, канонизация URL, слушатель `popstate`).
- В модалке горячих клавиш добавлена строка про Enter в поле ответа; тексты переноса прогресса/подтверждения сброса/экспорта упоминают расчётные задачи.

### `dist/style.css` (дописан блок в конце)

Блок «Этап „Расчётные задачи“»: `.drill-card-calc`, `.drill-ico-calc`, `.drill-calc-flag`, `.drill-calc-foot`, `.calc-page`, `.calc-filters`, `.calc-filter`, `.calc-layout`, `.calc-task-card`, `.calc-task-meta`, `.calc-badge(-topic)`, `.calc-task-text`, `.calc-answer-row`, `.calc-field` (`.is-wrong`, `.is-locked`, `:focus-within`), `.calc-input`, `.calc-unit`, `.calc-help`, `.calc-actions`, `.calc-hint-box`, `.calc-solution`, `.calc-step*`, `.calc-side`, `.calc-stat-grid`, `.calc-progress-panel/list/row/meta`, `.calc-solution-note`, `.calc-status-badge`. Адаптив: фильтры в две колонки с 560 px, layout `1fr 240px` с 760 px, на ≤420 px шаг решения в одну колонку, на ≤350 px кнопки на всю ширину. Проверено на 360×740 (DPR 2), горизонтального переполнения нет.

### `dist/index.html`

Перед `app.js` подключён `./calc_tasks.js?v=20261216-3` (после `solubility_data.js`). Версии изменённых ассетов: `style.css`, `periodic_data.js`, `solubility_data.js`, `calc_tasks.js`, `app.js` — `?v=20261216-3`. Порядок остальных скриптов не менялся.

### `tests/test_calc_tasks.js` (новый)

`node tests/test_calc_tasks.js` — автономный Node-тест без браузера. Проверяет структуру (6 тем, 19 шаблонов, 3 уровня, уникальные id), для каждого шаблона × уровня × 20 seed'ов: 4 шага с подписями, отсутствие NaN/undefined, положительный конечный допуск, формулу допуска, наличие ответа в шаге «Ответ», отсутствие ответа в подсказке, независимый пересчёт ответа из `params`, физические ограничения (положительные массы/объёмы/концентрации, ω ≤ 15 %, c ≤ 1,1 моль/л, давление 30–450 кПа, `t₂ > t₁` и вода до 100 °C, `φ ∈ (0;100)`, `yield ∈ (0;100]`, `φкатода > φанода` и т. п.), изменение вариантов внутри уровня и отличие «сложных» вариантов от «лёгких». Дополнительно — публичный `generate()` (тема/уровень/seed/детерминизм), разбор ввода (запятая, точка, пробелы, U+00A0, U+2212, мусор, пустое), проверка границ допуска (`+0,9·tol` принимается, `+1,6·tol` отклоняется), форматирование. Итог: **22 049 проверок, 1 140 сгенерированных задач** (`19 × 3 × 20`).

## Точки расширения

- **Новый шаблон:** добавить объект в `dist/calc_tasks.js` через `template({ id, topic, title, generate(level, rng) { ... return makeTask({...}); } })`, затем добавить его id в `TOPIC_DEFS[].templateIds`. Если шаблон должен попадать в новую тему — добавить тему в `TOPIC_DEFS`; счётчики карточки, селекты, прогресс, нормализация состояния и тесты подхватят её автоматически (тесты используют `C.topics`/`C.templates`). Для ответа в `makeTask` обязательны `answer: { value, decimals, unit, label, rel? }` и строки `prompt/formula/substitution/calculation/hint`; `answer.unit = ''` означает безразмерный ответ, `answer.suffix` добавляет фразу к шагу «Ответ», `answer.rel` переопределяет относительный допуск (по умолчанию 0,005). `params` должен содержать все исходные числа для независимого пересчёта в `tests/test_calc_tasks.js`.
- **Новый уровень:** расширить `LEVELS` в `calc_tasks.js`; UI-селект и `normalizeState`/экспорт работают с `CALC_LEVELS`/`CALC_TOPICS` динамически, но в тестах и E2E перечислены три текущих уровня — их нужно обновить.
- **Изменение допуска/формата:** `toleranceFor`, `formatTolerance`, `parseAnswer`, `checkAnswer` в `calc_tasks.js`; UI берёт текст из `CALC.formatTolerance`/`CALC.roundingText`, отдельного дублирования нет.
- **Состояние и перенос:** `freshCalcStats`/блок `raw.calc` в `normalizeState`/`defaultState` в `app.js`; формат компактного кода — `stateToCompact`/`compactToState` (`ca[topicId] = [attempts, correct, solved, analyzed]`). При добавлении поля статистики его нужно провести в этих четырёх местах и в `renderCalcProblems`/`calcProgressPanelHtml`/тестах.
- **Стили:** новый блок в конце `dist/style.css`; медиа-запросы и переменные — в конце блока. После правок ассетов поднять `?v=` в `dist/index.html`.
- **Проверка:** `node tests/test_calc_tasks.js` ловит арифметику/ограничения/валидность ввода; браузерные сценарии лежат в `_work/e2e_calc_desktop.js` и `_work/e2e_calc_mobile.js` (используют `_work/cdp_lib.js`, локальный сервер и Edge с CDP-портом; папка `_work/` в `.gitignore`).

## Файлы, затронутые на этапе

- `dist/calc_tasks.js` — новый файл: данные, генераторы, форматирование, разбор/проверка ответа (19 шаблонов).
- `dist/app.js` — константы банка, `calc` в состоянии/normalizeState, маршрут `#drills/problems`, UI и обработчики тренажёра, карточка хаба, прогресс по темам, экспорт/импорт `ca`, сброс, горячие клавиши.
- `dist/style.css` — блок «Этап „Расчётные задачи“» и адаптив.
- `dist/index.html` — подключён `calc_tasks.js`, версии ассетов `?v=20261216-3`.
- `tests/test_calc_tasks.js` — новый автономный тест (22 049 проверок).
- `README.md` — возможности, устройство, раздел «Расчётные задачи», поле `calc`/`ca` в описании прогресса, команда проверки.
- `HANDOFF.md` — этот файл (обновлён под текущий этап).
- `_work/e2e_calc_desktop.js`, `_work/e2e_calc_mobile.js`, `_work/e2e_old_and_ref_calc_run.js`, `_work/shots/calc_*` — черновики E2E, адаптация старого регресса и скриншоты; `_work/` игнорируется git.

## Что проверено

1. `python validate_notes.py` — EXIT 0 (106 заметок / 106 изображений, необработанных 0).
2. `python validate_study_pack.py` — `ALL CHECKS PASSED`, EXIT 0.
3. `python validate_reference.py` — `ALL CHECKS PASSED`, EXIT 0 (10 шпаргалок, 86 формул, 56 реакций, 131 термин, 118 элементов).
4. `node tests/test_molar_mass.js` — `ALL MOLAR MASS TESTS PASSED (13)`, EXIT 0.
5. `node tests/test_tables.js` — `ALL TABLE DATA TESTS PASSED (16)`, EXIT 0.
6. `node tests/test_calc_tasks.js` — `ALL CALC TASK TESTS PASSED (22049 checks, 19 templates × 3 levels × 20 seeds = 1140 generated tasks)`, EXIT 0.
7. **Десктопный E2E** (`_work/e2e_calc_desktop.js`, 1280×1000, headless Edge/CDP, `_work/e2e_calc_desktop.out`) — **99/99**:
   - 7 старых вкладок в прежнем порядке; хаб: 4 тренажёра, новая карточка первой/широкой, старые три на месте; 6 тем и 19 шаблонов; CTA — ссылка `#drills/problems`; JS-ошибок 0.
   - клик по карточке открывает `#drills/problems?topic=stoich&level=easy`; селекты 6 тем / 3 уровня; в условии и шагах есть формула/подстановка/расчёт/ответ, 4 шага; подсказка и решение изначально скрыты; единицы, округление, допуск, примеры запятой/точки показаны.
   - подсказка раскрывается, не содержит ответ, не меняет статистику/XP; неверный ответ (`999999999`) даёт понятный текст с допуском, увеличивает только `attempts`, сохраняет значение и фокус в поле; верный ответ с запятой засчитан как `solved` (attempts 2, correct 1, solved 1), XP/серия/старые тренажёры не изменились; ввод блокируется, фокус на «Следующая задача».
   - просмотр решения после верного ответа — «Для самопроверки», не увеличивает `analyzed`; «Следующая задача» даёт новый вариант/другой шаблон, сбрасывает поле/подсказку/решение/фокус, счётчики не меняются.
   - открытие решения до верного ответа на второй задаче → `analyzed=1`, плашка «Разобрано», предупреждение, фокус на решении; неверная попытка → attempts 3; верный ответ после разбора → attempts 4, correct 2, solved 1, analyzed 1, текст «остаётся в разобранных», ввод блокируется; XP не начислен.
   - пропуск задачи, ошибка в новой задаче и подсказка после ошибки не меняют классификацию; смена темы/сложности создаёт новую задачу, обновляет hash и фокус; все 6 тем × 3 сложности (18 комбинаций) открывают корректную задачу; в «Газовых законах» за 14 нажатий «Следующая задача» встретились ≥3 шаблона и ≥6 разных условий.
   - сохранение после `reload` для `#drills/problems?topic=electro&level=medium`; статистика темы сохраняется; прямые ссылки `#drills/problems?topic=thermo&level=hard` и алиас `#problems?topic=gases` (канонизируется в `#drills/problems?topic=gases&level=easy`) работают; обычный `#drills` даёт хаб.
   - клавиатура/ввод: Enter с пустым полем → «Нужен ответ» без попытки; `abc` → «Это не число» без попытки; верный ответ с точкой через Enter засчитан; Escape из поля → хаб, hash `#drills`, фокус на `#calcHubLink`; на карточке хаба видны «Самостоятельно: 2», «Разобрано: 1».
   - вкладка «Прогресс»: 7 плиток, панель из 6 строк с точными счётчиками (`Стехиометрия: 2 из 5 верных, самостоятельно 1, разобрано 1`), сводка «2 самостоятельно, 1 разобрано, 6 проверок, 50 %», ссылка `#drills/problems`; прежние блоки на месте.
   - экспорт: код `CHEM1.`, `ca.stoich = [5,2,1,1]`, `ca.solutions = [1,1,1,0]`, старые поля `v:2, x, r, c, q, e, d(7), s, mi, tr` на месте; Escape закрывает окно. Сброс → `calc` обнулён, XP 0, панель нулей. Импорт нового кода в пустое состояние и поверх прогресса (с подтверждением, в сводке «расчётных задач: 3») восстанавливает статистику. Старый код `CHEM1.` с `v:1` без `ca` импортируется, даёт XP 7 и нулевой `calc`; старое сохранение без `calc` в `localStorage` загружается без ошибок, показывает нули, после него новая задача сохраняется в `calc`.
   - регрессия: все 7 вкладок открываются (включая «Маршрут»), заголовки/наполнение не пусты; старый тренажёр «Найди косяк» запускается и выходит в хаб с 4 карточками; JS-ошибок 0.
8. **Мобильный E2E** (`_work/e2e_calc_mobile.js`, 360×740, DPR 2, mobile=true, `_work/e2e_calc_mobile.out`) — **36/36**: хаб 4 карточки, новая карточка/CTA в экране, нет переполнения; layout и фильтры в одну колонку; карточка/поле/кнопки/селекты в 360 px, кнопки ≥40 px, поле 19 px, `inputmode=decimal`, `enterkeyhint=done`; все 6 тем × 3 сложности без горизонтального переполнения; встречается длинная единица «моль/(л·с)», она не перекрывает ввод; подсказка и 4 шага решения с плашкой «Разобрано» помещаются, шаги в одну колонку; неверный ответ → повтор → верный после разбора (attempts 2, correct 1, analyzed 1, solved 0); «Следующая задача» сбрасывает состояние и фокусирует поле; вкладка «Прогресс» с 6 строками без переполнения; прямая мобильная ссылка `#drills/problems?topic=thermo&level=hard`; Escape возвращает в хаб; JS-ошибок 0.
9. **Старый регрессионный E2E** (адаптированная копия `_work/e2e_old_and_ref_calc_run.js`, URL 8141/9341) — **27/27**: 7 вкладок, старые разделы, калькулятор H₂SO₄ = 98,072, справочник, старое сохранение v2 без diagnostic, экспорт CHEM1 → сброс → импорт в пустое сохранение → импорт с подтверждением поверх прогресса; EXIT 0.
10. Дополнительно проверены переходы истории браузера (`history.back/forward`): `#drills` → `#drills/problems?...` → `#progress` → назад возвращает тренажёр с прежней темой и сложностью → назад возвращает хаб → вперёд снова открывает тренажёр; JS-ошибок 0. Скриншоты: `_work/shots/calc_desktop_hub.png`, `calc_desktop_task.png`, `calc_desktop_solution.png`, `calc_desktop_progress.png`, `calc_mobile_hub.png`, `calc_mobile_hub_card.png`, `calc_mobile_task_top.png`, `calc_mobile_solution.png`, `calc_mobile_progress.png`.

## Известные ограничения и заметки

- XP и серия за расчётные задачи не начисляются намеренно (п. «не начисляй XP за просмотр решения»; накрутка повторами исключена). Если понадобится XP, надёжный вариант — хранить отдельный набор однажды засчитанных пар «шаблон + уровень» и начислять только за первое самостоятельное решение; сейчас такого поля нет.
- Сложность меняет диапазоны/дробность чисел, наборы веществ и (для ЭДС) допустимые электроды, но не структуру решения; у каждого шаблона три уровня. В шаблоне ЭДС конечный набор пар реальных потенциалов, поэтому числа могут изредка повторяться (подряд один и тот же шаблон не выдаётся, если в теме есть альтернатива).
- ΔH°f в законе Гесса — реальные справочные значения, округлённые до целых кДж/моль; ответ — тоже целое число кДж с допуском ±0,5 % (не меньше половины последнего разряда). Знак ответа может быть отрицательным — для мобильной клавиатуры у такого поля `inputmode="text"`.
- Допуск 0,5 % от ответа (но не меньше половины последнего разряда) намеренно допускает расхождения из-за школьных округлённых молярных масс; для ответов с очень маленькими значениями (например, скорость 0,0019) относительный допуск мал, зато половина последнего разряда задаёт минимальный порог; текст допуска всегда показан рядом с полем.
- Канонический адрес — `#drills/problems`; `#problems` — алиас, который при открытии/переходе заменяется каноническим. Обычный `#drills` всегда открывает хаб (даже если до этого внутри SPA была открыта задача).
- Commit и push не выполнялись. Локальный сервер и headless Edge для E2E запускались на портах `8141` и `9341` и после проверок остановлены; PID-файлы — `_work/calc_server.pid`, `_work/calc_browser.pid`.
