# -*- coding: utf-8 -*-
"""Проверка справочника IHateChemistry.

Проверяет: JS-синтаксис и загрузку данных, уникальность id, обязательные поля,
ссылки на исходные темы, покрытие key_formulas, корректность LaTeX через
локальный KaTeX (strict: error) и баланс всех реакций по атомам и заряду.
"""
import json
import re
import subprocess
import sys
from collections import Counter
from pathlib import Path

if hasattr(sys.stdout, "reconfigure"):
    sys.stdout.reconfigure(encoding="utf-8")

BASE = Path(__file__).resolve().parent
DIST = BASE / "dist"
REF = DIST / "reference"
errors = []
warnings = []


def fail(msg):
    errors.append(msg)


def info(msg):
    print(msg)


def load_json_assignment(path, prefix):
    """Читает window.X = <JSON>; из файла (комментарий перед присваиванием допустим)."""
    src = path.read_text(encoding="utf-8")
    idx = src.find(prefix)
    if idx < 0:
        fail(f"{path.name}: не найдено присваивание {prefix}")
        return None
    body = src[idx + len(prefix):].strip()
    if not body.endswith(";"):
        fail(f"{path.name}: присваивание не заканчивается ';'")
    if body.endswith(";"):
        body = body[:-1].strip()
    try:
        return json.loads(body)
    except Exception as exc:
        fail(f"{path.name}: строгий JSON-разбор не удался: {exc}")
        return None


# ----------------------------------------------------------------------------
# 0. JS-синтаксис
# ----------------------------------------------------------------------------
JS_FILES = [
    DIST / "app.js", DIST / "data.js", DIST / "study_pack.js",
    DIST / "atomic_weights.js", DIST / "molar_mass.js",
    REF / "cheatsheets.js", REF / "formulas.js", REF / "reactions.js", REF / "terms.js",
]
for path in JS_FILES:
    res = subprocess.run(["node", "--check", str(path)], capture_output=True, text=True, encoding="utf-8")
    if res.returncode != 0:
        fail(f"node --check {path.name}: {res.stderr.strip()}")
if not errors:
    info(f"OK: JS-синтаксис ({len(JS_FILES)} файлов)")

# ----------------------------------------------------------------------------
# 1. Загрузка данных
# ----------------------------------------------------------------------------
weights = load_json_assignment(DIST / "atomic_weights.js", "window.ATOMIC_WEIGHTS = ")
formulas = load_json_assignment(REF / "formulas.js", "window.CHEM_FORMULAS = ")
reactions = load_json_assignment(REF / "reactions.js", "window.CHEM_REACTIONS = ")
terms = load_json_assignment(REF / "terms.js", "window.CHEM_TERMS = ")
sheets = load_json_assignment(REF / "cheatsheets.js", "window.CHEAT_SHEETS = ")
pack = load_json_assignment(DIST / "study_pack.js", "window.STUDY_PACK = ")
tickets = load_json_assignment(DIST / "data.js", "window.TICKETS_DATA = ")

if errors:
    print("\n".join("ERROR: " + e for e in errors))
    sys.exit(1)

SUMMARIES = {s["topic"]: s for s in pack["topic_summaries"]}
TOPICS = set(SUMMARIES) | {t["topic"] for t in tickets}
TOPIC_ORDER = [s["topic"] for s in pack["topic_summaries"]]
if TOPICS != set(TOPIC_ORDER):
    fail("набор тем data.js и study_pack.js не совпадает")
if len(pack["topic_summaries"]) != 10:
    fail(f"ожидалось 10 тем, получено {len(pack['topic_summaries'])}")

# ----------------------------------------------------------------------------
# 2. Общий набор атомных масс
# ----------------------------------------------------------------------------
if not isinstance(weights, dict) or not isinstance(weights.get("elements"), dict):
    fail("ATOMIC_WEIGHTS: нет объекта elements")
    elements = {}
else:
    elements = weights["elements"]

if len(elements) != 118:
    fail(f"ATOMIC_WEIGHTS: ожидалось 118 элементов, получено {len(elements)}")

zs = []
std_count = 0
no_std_count = 0
for sym, el in elements.items():
    if not isinstance(el, dict):
        fail(f"ATOMIC_WEIGHTS[{sym}]: запись не объект")
        continue
    for key in ("z", "symbol", "name", "weight", "standard"):
        if key not in el:
            fail(f"ATOMIC_WEIGHTS[{sym}]: нет поля {key}")
    if el.get("symbol") != sym:
        fail(f"ATOMIC_WEIGHTS[{sym}]: symbol не совпадает с ключом")
    if not re.fullmatch(r"[A-Z][a-z]?", sym or ""):
        fail(f"ATOMIC_WEIGHTS[{sym}]: некорректный символ элемента")
    if not isinstance(el.get("name"), str) or not el.get("name", "").strip():
        fail(f"ATOMIC_WEIGHTS[{sym}]: пустое название")
    if isinstance(el.get("z"), int):
        zs.append(el["z"])
    if el.get("standard"):
        std_count += 1
        if not isinstance(el.get("weight"), (int, float)) or isinstance(el.get("weight"), bool) or el.get("weight") <= 0:
            fail(f"ATOMIC_WEIGHTS[{sym}]: standard=true, но weight не положительное число")
        if "note" in el:
            fail(f"ATOMIC_WEIGHTS[{sym}]: у стандартного элемента лишняя пометка")
    else:
        no_std_count += 1
        if el.get("weight") is not None:
            fail(f"ATOMIC_WEIGHTS[{sym}]: standard=false, но weight={el.get('weight')} (нельзя подменять стандартную массу)")
        if not isinstance(el.get("note"), str) or "не установлена" not in el.get("note", "").lower():
            fail(f"ATOMIC_WEIGHTS[{sym}]: нет корректной пометки об отсутствии стандартной массы")
if sorted(zs) != list(range(1, 119)):
    fail("ATOMIC_WEIGHTS: атомные номера должны быть 1…118 без пропусков и повторов")
if std_count != 84 or no_std_count != 34:
    fail(f"ATOMIC_WEIGHTS: ожидалось 84 численных и 34 без стандартной массы, получено {std_count} и {no_std_count}")
for sym, expected in {"H": 1.008, "O": 15.999, "C": 12.011, "S": 32.06, "Cu": 63.546, "Co": 58.933, "U": 238.03}.items():
    if sym in elements and abs(float(elements[sym].get("weight", 0)) - expected) > 1e-9:
        fail(f"ATOMIC_WEIGHTS[{sym}]: {elements[sym].get('weight')} != {expected}")
if weights.get("id") != "iupac-ciaaw-abridged-2024" or "abridged-atomic-weights" not in str(weights.get("source", "")):
    fail("ATOMIC_WEIGHTS: не указан источник CIAAW/IUPAC Abridged 2024")
info(f"OK: атомные массы — 118 элементов (84 численных, 34 без стандартной массы)")

# ----------------------------------------------------------------------------
# 3. Универсальные проверки
# ----------------------------------------------------------------------------
def is_nonempty_str(value):
    return isinstance(value, str) and bool(value.strip())


def check_unique(ids, label):
    dup = [k for k, n in Counter(ids).items() if n > 1]
    if dup:
        fail(f"{label}: дубликаты id: {dup[:10]}")
    return not dup


def check_source_list(sources, owner, require_excerpt):
    if not isinstance(sources, list) or not sources:
        fail(f"{owner}: source должен быть непустым массивом")
        return
    for i, src in enumerate(sources):
        where = f"{owner}.source[{i}]"
        if not isinstance(src, dict):
            fail(f"{where}: не объект")
            continue
        for key in ("file", "topic", "locator"):
            if not is_nonempty_str(src.get(key)):
                fail(f"{where}: пустое поле {key}")
        topic = src.get("topic")
        locator = src.get("locator", "")
        excerpt = src.get("excerpt", "")
        if topic not in SUMMARIES:
            fail(f"{where}: тема {topic!r} отсутствует в study_pack.js")
            continue
        summary = SUMMARIES[topic]
        if not is_nonempty_str(src.get("file")):
            continue
        if locator.startswith("topic_summaries.key_formulas["):
            m = re.fullmatch(r"topic_summaries\.key_formulas\[(\d+)\]", locator)
            if not m:
                fail(f"{where}: некорректный locator {locator!r}")
                continue
            idx = int(m.group(1))
            if idx >= len(summary["key_formulas"]):
                fail(f"{where}: key_formulas[{idx}] вне диапазона темы {topic!r}")
            elif require_excerpt and excerpt != summary["key_formulas"][idx]["formula"]:
                fail(f"{where}: excerpt не совпадает с key_formulas[{idx}].formula")
        elif locator == "topic_summaries.overview":
            if require_excerpt:
                if not is_nonempty_str(excerpt):
                    fail(f"{where}: для overview нужен непустой excerpt")
                elif excerpt not in summary["overview"]:
                    fail(f"{where}: цитата не найдена в overview темы {topic!r}: {excerpt[:70]!r}")
        elif locator == "topic_summaries":
            # Ссылка на весь конспект темы (термины и шпаргалки).
            if excerpt and excerpt not in " ".join([summary["overview"], summary["simple_explanation"]]):
                # Для шпаргалок excerpt — служебное описание, а не цитата; допускаем его.
                if not excerpt.startswith("topic_summaries:"):
                    fail(f"{where}: excerpt не найден в конспекте темы {topic!r}")
        else:
            fail(f"{where}: неизвестный locator {locator!r}")


# ----------------------------------------------------------------------------
# 4. Формулы
# ----------------------------------------------------------------------------
FORMULA_KEYS = {"id", "name", "latex", "plain", "purpose", "symbols", "conditions", "topic", "aliases", "source"}
if not isinstance(formulas, list):
    fail("CHEM_FORMULAS: не массив")
    formulas = []
check_unique([f.get("id") for f in formulas if isinstance(f, dict)], "CHEM_FORMULAS")
for i, f in enumerate(formulas):
    owner = f"CHEM_FORMULAS[{i}] {f.get('id') if isinstance(f, dict) else ''}".strip()
    if not isinstance(f, dict):
        fail(f"{owner}: запись не объект")
        continue
    if set(f.keys()) != FORMULA_KEYS:
        fail(f"{owner}: неверный набор ключей {sorted(set(f.keys()) ^ FORMULA_KEYS)}")
    for key in ("id", "name", "latex", "plain", "purpose", "conditions", "topic"):
        if not is_nonempty_str(f.get(key)):
            fail(f"{owner}: пустое поле {key}")
    if not re.fullmatch(r"f-[a-z0-9]+(?:-[a-z0-9]+)*", str(f.get("id", ""))):
        fail(f"{owner}: id должен иметь стабильный вид f-… из строчных латинских букв, цифр и дефисов")
    if f.get("topic") not in SUMMARIES:
        fail(f"{owner}: тема {f.get('topic')!r} отсутствует в study_pack.js")
    symbols = f.get("symbols")
    if not isinstance(symbols, list) or not symbols or any(not is_nonempty_str(s) for s in symbols):
        fail(f"{owner}: symbols должен быть непустым списком непустых строк (расшифровка символов и единиц)")
    aliases = f.get("aliases")
    if not isinstance(aliases, list) or any(not isinstance(a, str) or not a.strip() for a in aliases):
        fail(f"{owner}: aliases должен быть списком строк")
    check_source_list(f.get("source"), owner, True)
info(f"OK: структура формул — {len(formulas)} записей")

# LaTeX через настоящий KaTeX 0.16.11 (локальная копия, без сети).
KATEX_JS = DIST / "vendor" / "katex" / "katex.min.js"
if not KATEX_JS.exists():
    fail("нет локального KaTeX: dist/vendor/katex/katex.min.js")
else:
    node_code = (
        "const fs=require('fs'),vm=require('vm');"
        "const ctx={window:{}};vm.createContext(ctx);"
        "vm.runInContext(fs.readFileSync(process.argv[1],'utf8'),ctx);"
        "const katex=require(process.argv[2]);"
        "const bad=[];"
        "for(const f of ctx.window.CHEM_FORMULAS||[]){"
        "try{katex.renderToString(String(f.latex),{displayMode:true,throwOnError:true,strict:'error'});}"
        "catch(e){bad.push({id:f.id,error:String(e.message).split('\\n')[0]});}}"
        "console.log(JSON.stringify({checked:(ctx.window.CHEM_FORMULAS||[]).length,bad}));"
    )
    probe = subprocess.run(
        ["node", "-e", node_code, str(REF / "formulas.js"), str(KATEX_JS)],
        capture_output=True, text=True, encoding="utf-8",
    )
    if probe.returncode != 0:
        fail("KaTeX-проверка не выполнилась: " + probe.stderr.strip())
    else:
        try:
            latex_report = json.loads(probe.stdout.strip())
        except Exception as exc:
            fail(f"KaTeX-проверка вернула не JSON: {exc}; stdout={probe.stdout[:200]!r}")
        else:
            if latex_report.get("checked") != len(formulas):
                fail("KaTeX проверил не все формулы")
            for item in latex_report.get("bad", []):
                fail(f"LaTeX {item['id']}: {item['error']}")
            if not latex_report.get("bad") and not errors:
                info(f"OK: LaTeX через KaTeX 0.16.11 (strict: error) — {len(formulas)} формул, 0 ошибок")

# Покрытие всех key_formulas study_pack.js.
all_key_locs = set()
for topic, summary in SUMMARIES.items():
    for idx in range(len(summary["key_formulas"])):
        all_key_locs.add((topic, idx))
covered = set()
for f in formulas:
    for src in f.get("source", []):
        m = re.fullmatch(r"topic_summaries\.key_formulas\[(\d+)\]", str(src.get("locator", "")))
        if m and src.get("topic") in SUMMARIES:
            covered.add((src["topic"], int(m.group(1))))
missing_cov = sorted(all_key_locs - covered)
if missing_cov:
    fail(f"Не охвачены key_formulas study_pack.js: {missing_cov}")
else:
    info(f"OK: покрыты все key_formulas study_pack.js — {len(all_key_locs)} из {len(all_key_locs)}")

# ----------------------------------------------------------------------------
# 5. Реакции: разбор формул и баланс по атомам и заряду
# ----------------------------------------------------------------------------
OPEN_TO_CLOSE = {"(": ")", "[": "]", "{": "}"}
HYDRATE_RE = re.compile(r"[·⋅•∙*.]")


def parse_formula(formula):
    """Каноническая формула реакции → Counter элементов. 'e' — электрон без атомов."""
    if formula == "e":
        return Counter()
    if not isinstance(formula, str) or not formula:
        raise ValueError("пустая формула")
    total = Counter()

    def read_int(segment, pos, default=1):
        start = pos
        while pos < len(segment) and segment[pos].isdigit():
            pos += 1
        if start == pos:
            return default, pos
        value = int(segment[start:pos])
        if value <= 0:
            raise ValueError("нулевой индекс")
        return value, pos

    for seg_index, segment in enumerate(HYDRATE_RE.split(formula)):
        if not segment:
            raise ValueError("пустая часть гидрата")
        pos = 0
        multiplier = 1
        if seg_index > 0:
            multiplier, pos = read_int(segment, pos, 1)
        if pos >= len(segment):
            raise ValueError("после коэффициента гидрата нет формулы")

        def parse_seq(expected_close=None):
            nonlocal pos
            counts = Counter()
            any_atom = False
            while pos < len(segment):
                ch = segment[pos]
                if expected_close and ch == expected_close:
                    if not any_atom:
                        raise ValueError("пустые скобки")
                    pos += 1
                    return counts
                if ch in ")]}":
                    raise ValueError(f"лишняя закрывающая скобка {ch}")
                if ch in OPEN_TO_CLOSE:
                    close = OPEN_TO_CLOSE[ch]
                    pos += 1
                    inner = parse_seq(close)
                    n, pos = read_int(segment, pos, 1)
                    for sym, cnt in inner.items():
                        counts[sym] += cnt * n
                    any_atom = True
                    continue
                if "A" <= ch <= "Z":
                    symbol = ch
                    pos += 1
                    if pos < len(segment) and "a" <= segment[pos] <= "z":
                        symbol += segment[pos]
                        pos += 1
                    if symbol not in elements:
                        raise ValueError(f"неизвестный элемент {symbol!r}")
                    n, pos = read_int(segment, pos, 1)
                    counts[symbol] += n
                    any_atom = True
                    continue
                if "a" <= ch <= "z":
                    raise ValueError(f"строчная буква вне символа элемента: {ch!r}")
                raise ValueError(f"недопустимый символ {ch!r}")
            if expected_close:
                raise ValueError(f"не закрыта скобка (ожидалась {expected_close})")
            if not any_atom:
                raise ValueError("в сегменте нет атомов")
            return counts

        part = parse_seq()
        for sym, cnt in part.items():
            total[sym] += cnt * multiplier
    if not total:
        raise ValueError("нет атомов")
    return total


REACTION_KEYS = {"id", "title", "type", "reactants", "products", "conditions", "reversible", "topic", "source"}
SPECIES_REQUIRED = {"coef", "formula", "charge"}
if not isinstance(reactions, list):
    fail("CHEM_REACTIONS: не массив")
    reactions = []
check_unique([r.get("id") for r in reactions if isinstance(r, dict)], "CHEM_REACTIONS")
reaction_signatures = {}
for i, r in enumerate(reactions):
    owner = f"CHEM_REACTIONS[{i}] {r.get('id') if isinstance(r, dict) else ''}".strip()
    if not isinstance(r, dict):
        fail(f"{owner}: запись не объект")
        continue
    extra = set(r.keys()) - REACTION_KEYS - {"note"}
    missing = REACTION_KEYS - set(r.keys())
    if missing or extra:
        fail(f"{owner}: неверный набор ключей; нет {sorted(missing)}, лишние {sorted(extra)}")
    for key in ("id", "title", "type", "conditions", "topic"):
        if not is_nonempty_str(r.get(key)):
            fail(f"{owner}: пустое поле {key}")
    if not re.fullmatch(r"r-[a-z0-9]+(?:-[a-z0-9]+)*", str(r.get("id", ""))):
        fail(f"{owner}: id должен иметь стабильный вид r-… из строчных латинских букв, цифр и дефисов")
    if r.get("topic") not in SUMMARIES:
        fail(f"{owner}: тема {r.get('topic')!r} отсутствует в study_pack.js")
    if not isinstance(r.get("reversible"), bool):
        fail(f"{owner}: reversible должен быть bool")
    if "note" in r and not isinstance(r["note"], str):
        fail(f"{owner}: note должен быть строкой")
    check_source_list(r.get("source"), owner, True)

    left_atoms, right_atoms = Counter(), Counter()
    left_charge = right_charge = 0
    for side_name, side in (("reactants", r.get("reactants")), ("products", r.get("products"))):
        if not isinstance(side, list) or not side:
            fail(f"{owner}: {side_name} должен быть непустым массивом")
            continue
        for j, sp in enumerate(side):
            where = f"{owner}.{side_name}[{j}]"
            if not isinstance(sp, dict):
                fail(f"{where}: частица не объект")
                continue
            if SPECIES_REQUIRED - set(sp.keys()):
                fail(f"{where}: нет обязательных полей {sorted(SPECIES_REQUIRED - set(sp.keys()))}")
                continue
            if set(sp.keys()) - SPECIES_REQUIRED - {"phase"}:
                fail(f"{where}: лишние поля {sorted(set(sp.keys()) - SPECIES_REQUIRED - {'phase'})}")
            coef = sp.get("coef")
            if not isinstance(coef, int) or isinstance(coef, bool) or coef <= 0:
                fail(f"{where}: coef должен быть положительным целым")
                continue
            charge = sp.get("charge")
            if not isinstance(charge, int) or isinstance(charge, bool):
                fail(f"{where}: charge должен быть целым числом")
                continue
            if "phase" in sp and sp["phase"] not in ("s", "g", "l", "aq"):
                fail(f"{where}: недопустимая фаза {sp['phase']!r}")
            try:
                atom_counts = parse_formula(sp.get("formula"))
            except ValueError as exc:
                fail(f"{where}: не удалось разобрать формулу {sp.get('formula')!r}: {exc}")
                continue
            if side_name == "reactants":
                for sym, cnt in atom_counts.items():
                    left_atoms[sym] += cnt * coef
                left_charge += coef * charge
            else:
                for sym, cnt in atom_counts.items():
                    right_atoms[sym] += cnt * coef
                right_charge += coef * charge
    if left_atoms != right_atoms:
        fail(f"{owner}: не сбалансированы атомы: слева {dict(left_atoms)}, справа {dict(right_atoms)}")
    if left_charge != right_charge:
        fail(f"{owner}: не сбалансирован заряд: слева {left_charge}, справа {right_charge}")
    try:
        sig = (
            tuple((s.get("coef"), s.get("formula"), s.get("charge")) for s in r.get("reactants", [])),
            tuple((s.get("coef"), s.get("formula"), s.get("charge")) for s in r.get("products", [])),
            bool(r.get("reversible")),
        )
        if sig in reaction_signatures:
            fail(f"{owner}: дубликат уравнения (совпадает с {reaction_signatures[sig]})")
        reaction_signatures[sig] = r.get("id")
    except TypeError:
        pass

if not errors:
    info(f"OK: реакции — {len(reactions)} записей, все сбалансированы по атомам и заряду, цитаты найдены")
info(f"OK: структура реакций — {len(reactions)} записей")

# ----------------------------------------------------------------------------
# 6. Термины
# ----------------------------------------------------------------------------
TERM_KEYS = {"id", "term", "synonyms", "definition", "topic", "relatedFormulas", "relatedReactions", "source"}
formula_ids = {f.get("id") for f in formulas if isinstance(f, dict)}
reaction_ids = {r.get("id") for r in reactions if isinstance(r, dict)}
if not isinstance(terms, list):
    fail("CHEM_TERMS: не массив")
    terms = []
check_unique([t.get("id") for t in terms if isinstance(t, dict)], "CHEM_TERMS")
term_names = Counter()
for i, term in enumerate(terms):
    owner = f"CHEM_TERMS[{i}] {term.get('id') if isinstance(term, dict) else ''}".strip()
    if not isinstance(term, dict):
        fail(f"{owner}: запись не объект")
        continue
    if set(term.keys()) != TERM_KEYS:
        fail(f"{owner}: неверный набор ключей {sorted(set(term.keys()) ^ TERM_KEYS)}")
    for key in ("id", "term", "definition", "topic"):
        if not is_nonempty_str(term.get(key)):
            fail(f"{owner}: пустое поле {key}")
    if not re.fullmatch(r"t-[a-z0-9]+(?:-[a-z0-9]+)*", str(term.get("id", ""))):
        fail(f"{owner}: id должен иметь стабильный вид t-… из строчных латинских букв, цифр и дефисов")
    if term.get("topic") not in SUMMARIES:
        fail(f"{owner}: тема {term.get('topic')!r} отсутствует в study_pack.js")
    term_names[(term.get("topic"), str(term.get("term", "")).strip().lower())] += 1
    if not isinstance(term.get("synonyms"), list) or any(not isinstance(s, str) or not s.strip() for s in term.get("synonyms", [])):
        fail(f"{owner}: synonyms должен быть списком непустых строк")
    if not isinstance(term.get("relatedFormulas"), list) or any(not isinstance(x, str) for x in term.get("relatedFormulas", [])):
        fail(f"{owner}: relatedFormulas должен быть списком id")
    else:
        for fid in term.get("relatedFormulas", []):
            if fid not in formula_ids:
                fail(f"{owner}: relatedFormulas ссылается на неизвестную формулу {fid!r}")
    if not isinstance(term.get("relatedReactions"), list) or any(not isinstance(x, str) for x in term.get("relatedReactions", [])):
        fail(f"{owner}: relatedReactions должен быть списком id")
    else:
        for rid in term.get("relatedReactions", []):
            if rid not in reaction_ids:
                fail(f"{owner}: relatedReactions ссылается на неизвестную реакцию {rid!r}")
    check_source_list(term.get("source"), owner, False)
for key, n in term_names.items():
    if n > 1:
        fail(f"CHEM_TERMS: дубликат термина в теме {key[0]!r}: {key[1]!r}")

# Термин (или его синоним / устойчивая основа) должен встречаться в материалах своей темы.
MATERIAL = {}
for summary in pack["topic_summaries"]:
    MATERIAL[summary["topic"]] = " ".join([
        summary.get("overview", ""), summary.get("simple_explanation", ""),
        json.dumps(summary.get("key_formulas", []), ensure_ascii=False),
        json.dumps(summary.get("common_mistakes", []), ensure_ascii=False),
    ])
for ticket in tickets:
    MATERIAL[ticket["topic"]] += " " + json.dumps({
        k: ticket.get(k) for k in ("title", "short_answer", "simple_explanation", "clean_notes", "fixed_typos", "lecturer_traps", "text")
    }, ensure_ascii=False)


def term_is_in_materials(term, topic):
    blob = MATERIAL.get(topic, "").lower().replace("ё", "е")
    for candidate in [term.get("term", "")] + list(term.get("synonyms", [])):
        c = re.sub(r"\s*\([^)]*\)", "", str(candidate).lower().replace("ё", "е")).strip()
        if not c:
            continue
        probes = [c, c[:max(5, len(c) - 3)], c.split()[0][:max(4, min(8, len(c.split()[0])))]]
        for p in probes:
            if p and p in blob:
                return True
    return False


missing_terms = [f"{t.get('id')} ({t.get('term')})" for t in terms if isinstance(t, dict) and not term_is_in_materials(t, t.get("topic"))]
if missing_terms:
    fail("Термины не найдены в материалах своей темы: " + ", ".join(missing_terms[:15]))
elif not errors:
    info(f"OK: термины — {len(terms)} записей, все определены в материалах своих тем")
info(f"OK: структура терминов — {len(terms)} записей")

# ----------------------------------------------------------------------------
# 7. Шпаргалки
# ----------------------------------------------------------------------------
CHEAT_KEYS = {"id", "topic", "title", "mainIdea", "keyDefinitions", "formulaIds", "pitfalls", "selfCheck", "source"}
if not isinstance(sheets, list):
    fail("CHEAT_SHEETS: не массив")
    sheets = []
if len(sheets) != 10:
    fail(f"CHEAT_SHEETS: ожидалось 10 шпаргалок, получено {len(sheets)}")
check_unique([s.get("id") for s in sheets if isinstance(s, dict)], "CHEAT_SHEETS")
sheet_topics = [s.get("topic") for s in sheets if isinstance(s, dict)]
if len(sheet_topics) != len(set(sheet_topics)) or set(sheet_topics) != set(TOPIC_ORDER):
    fail("CHEAT_SHEETS: шпаргалки должны покрывать каждую из 10 тем ровно один раз")
for i, sheet in enumerate(sheets):
    owner = f"CHEAT_SHEETS[{i}] {sheet.get('id') if isinstance(sheet, dict) else ''}".strip()
    if not isinstance(sheet, dict):
        fail(f"{owner}: запись не объект")
        continue
    if set(sheet.keys()) != CHEAT_KEYS:
        fail(f"{owner}: неверный набор ключей {sorted(set(sheet.keys()) ^ CHEAT_KEYS)}")
    for key in ("id", "topic", "title", "mainIdea"):
        if not is_nonempty_str(sheet.get(key)):
            fail(f"{owner}: пустое поле {key}")
    if not re.fullmatch(r"cheat-[a-z0-9]+(?:-[a-z0-9]+)*", str(sheet.get("id", ""))):
        fail(f"{owner}: id должен иметь стабильный вид cheat-…")
    if len(str(sheet.get("mainIdea", ""))) < 80:
        fail(f"{owner}: главная идея слишком короткая")
    defs = sheet.get("keyDefinitions")
    if not isinstance(defs, list) or len(defs) < 3:
        fail(f"{owner}: keyDefinitions — нужно не менее 3 определений")
    else:
        for j, d in enumerate(defs):
            if not isinstance(d, dict) or set(d.keys()) != {"term", "definition"} or not is_nonempty_str(d.get("term")) or not is_nonempty_str(d.get("definition")):
                fail(f"{owner}.keyDefinitions[{j}]: нужны непустые term и definition")
    fids = sheet.get("formulaIds")
    if not isinstance(fids, list) or not fids:
        fail(f"{owner}: formulaIds должен быть непустым массивом")
    else:
        if len(fids) != len(set(fids)):
            fail(f"{owner}: повторяются formulaIds")
        for fid in fids:
            if fid not in formula_ids:
                fail(f"{owner}: formulaIds ссылается на неизвестную формулу {fid!r}")
    pitfalls = sheet.get("pitfalls")
    if not isinstance(pitfalls, list) or len(pitfalls) < 2 or any(not is_nonempty_str(p) for p in pitfalls):
        fail(f"{owner}: pitfalls — нужно не менее 2 непустых пунктов")
    self_check = sheet.get("selfCheck")
    if not isinstance(self_check, dict) or set(self_check.keys()) != {"question", "answer"} or not is_nonempty_str(self_check.get("question")) or not is_nonempty_str(self_check.get("answer")):
        fail(f"{owner}: selfCheck должен содержать непустые question и answer")
    check_source_list(sheet.get("source"), owner, False)
if not errors:
    info(f"OK: шпаргалки — {len(sheets)} записей, по одной на каждую тему")

# ----------------------------------------------------------------------------
# 8. Итог
# ----------------------------------------------------------------------------
if errors:
    print(f"\nERRORS ({len(errors)}):")
    for err in errors:
        print("  -", err)
    sys.exit(1)

print("\n=== СТАТИСТИКА СПРАВОЧНИКА ===")
print(f"Формул: {len(formulas)} (покрыто key_formulas: {len(all_key_locs)})")
print(f"Реакций: {len(reactions)} (все уравнены по атомам и заряду)")
print(f"Терминов: {len(terms)}")
print(f"Шпаргалок: {len(sheets)}")
print(f"Элементов в таблице атомных масс: {len(elements)} (численных {std_count}, без стандартной массы {no_std_count})")
by_topic = Counter(f.get("topic") for f in formulas)
print("Формулы по темам: " + "; ".join(f"{t}: {by_topic.get(t, 0)}" for t in TOPIC_ORDER))
print("ALL CHECKS PASSED")
