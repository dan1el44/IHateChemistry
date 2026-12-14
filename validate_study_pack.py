# -*- coding: utf-8 -*-
"""Валидация dist/study_pack.js: JS-синтаксис, LaTeX-экранирование, темы data.js."""
import json
import re
import subprocess
import sys
from collections import Counter
from pathlib import Path

BASE = Path(__file__).resolve().parent
DIST = BASE / "dist"
PACK_PATH = DIST / "study_pack.js"
DATA_PATH = DIST / "data.js"
PREFIX = "window.STUDY_PACK = "

errors = []
warnings = []


def fail(msg):
    errors.append(msg)


def parse_js_assignment(path, prefix):
    src = path.read_text(encoding="utf-8")
    if not src.startswith(prefix):
        fail(f"{path.name}: не начинается с '{prefix}'")
        return None, src
    body = src[len(prefix):].strip()
    if not body.endswith(";"):
        fail(f"{path.name}: не заканчивается ';'")
    body = body[:-1].strip() if body.endswith(";") else body
    try:
        return json.loads(body), src
    except Exception as exc:
        fail(f"{path.name}: JSON-разбор не удался: {exc}")
        return None, src


# 1. JS-синтаксис (node --check) и исполнение в Node
res = subprocess.run(
    ["node", "--check", str(PACK_PATH)],
    capture_output=True, text=True, shell=True,
)
if res.returncode != 0:
    fail("node --check: " + res.stderr.strip())
else:
    print("OK: JS syntax (node --check)")

node_eval = (
    "const fs=require('fs');"
    "global.window={};"
    "eval(fs.readFileSync(process.argv[1],'utf8'));"
    "if(!window.STUDY_PACK) throw new Error('window.STUDY_PACK missing');"
    "process.stdout.write(JSON.stringify(window.STUDY_PACK));"
)
probe = subprocess.run(
    ["node", "-e", node_eval, str(PACK_PATH)],
    capture_output=True, text=True, shell=True, encoding="utf-8",
)
if probe.returncode != 0:
    fail("Node eval: " + probe.stderr.strip())
else:
    print("OK: window.STUDY_PACK исполняется в Node")

pack, raw_src = parse_js_assignment(PACK_PATH, PREFIX)
tickets, _ = parse_js_assignment(DATA_PATH, "window.TICKETS_DATA = ")
if pack is None or tickets is None:
    print("\n".join("ERROR: " + e for e in errors))
    sys.exit(1)

if probe.returncode == 0 and json.loads(probe.stdout) != pack:
    fail("результат eval в Node не совпадает со строгим JSON-разбором")

# 2. Структура верхнего уровня
for key in ("topic_summaries", "quizzes", "drills"):
    if key not in pack:
        fail(f"нет ключа {key}")
if set(pack.keys()) != {"topic_summaries", "quizzes", "drills"}:
    fail(f"лишние ключи верхнего уровня: {set(pack.keys())}")
drills = pack.get("drills", {})
if set(drills.keys()) != {"spot_the_error", "lecturer_blitz", "formula_match"}:
    fail(f"неверные ключи drills: {set(drills.keys())}")

# 3. Темы совпадают с data.js
data_topics = {c["topic"] for c in tickets}
sum_topics = [s["topic"] for s in pack["topic_summaries"]]
if len(sum_topics) != len(set(sum_topics)):
    fail("дубликаты в topic_summaries")
if set(sum_topics) != data_topics:
    fail(f"темы конспектов != data.js: {set(sum_topics) ^ data_topics}")
for section, items in [
    ("quizzes", pack["quizzes"]),
    ("drills.spot_the_error", drills["spot_the_error"]),
    ("drills.lecturer_blitz", drills["lecturer_blitz"]),
    ("drills.formula_match", drills["formula_match"]),
]:
    used = {it["topic"] for it in items}
    if used - data_topics:
        fail(f"{section}: неизвестные темы {used - data_topics}")
print(f"OK: темы совпадают с data.js ({len(data_topics)} разделов)")

# 4. Конспекты
for s in pack["topic_summaries"]:
    if set(s.keys()) != {"topic", "overview", "simple_explanation", "key_formulas", "common_mistakes"}:
        fail(f"конспект '{s.get('topic')}': неверные ключи {set(s.keys())}")
    if not isinstance(s["overview"], str) or len(s["overview"]) < 6000:
        fail(f"конспект '{s['topic']}': слишком короткий overview ({len(s.get('overview', ''))})")
    if not isinstance(s.get("simple_explanation"), str) or len(s["simple_explanation"]) < 400:
        fail(f"конспект '{s['topic']}': слишком короткое simple_explanation ({len(s.get('simple_explanation', ''))})")
    for field in ("overview", "simple_explanation"):
        text = s[field]
        if "\n\n\n" in text or text != text.strip():
            fail(f"конспект '{s['topic']}': лишние пустые строки/пробелы в {field}")
    if not isinstance(s["key_formulas"], list) or not s["key_formulas"]:
        fail(f"конспект '{s['topic']}': пустые key_formulas")
    for f in s.get("key_formulas", []):
        if set(f.keys()) != {"formula", "meaning"} or not f["formula"].strip() or not f["meaning"].strip():
            fail(f"конспект '{s['topic']}': некорректная формула {f}")
    if not isinstance(s["common_mistakes"], list) or not s["common_mistakes"]:
        fail(f"конспект '{s['topic']}': пустые common_mistakes")
    if any(not isinstance(m, str) or not m.strip() for m in s.get("common_mistakes", [])):
        fail(f"конспект '{s['topic']}': пустая ошибка в common_mistakes")

# 5. Тесты
quiz_counts = Counter(q["topic"] for q in pack["quizzes"])
for topic in sorted(data_topics):
    if not 8 <= quiz_counts[topic] <= 10:
        fail(f"тесты по теме '{topic}': {quiz_counts[topic]} (нужно 8–10)")
ids = [q["id"] for q in pack["quizzes"]]
if len(ids) != len(set(ids)):
    fail("дубликаты id тестов")
for q in pack["quizzes"]:
    if set(q.keys()) != {"id", "topic", "question", "options", "correct_index", "explanation"}:
        fail(f"тест id={q.get('id')}: неверные ключи {set(q.keys())}")
    if not isinstance(q["id"], int):
        fail(f"тест id={q['id']}: id не число")
    if not q["question"].strip() or not q["explanation"].strip():
        fail(f"тест id={q['id']}: пустой текст")
    if not isinstance(q["options"], list) or len(q["options"]) != 4:
        fail(f"тест id={q['id']}: options не из 4 вариантов")
    elif any(not isinstance(o, str) or not o.strip() for o in q["options"]):
        fail(f"тест id={q['id']}: пустой вариант")
    elif len(set(q["options"])) != 4:
        fail(f"тест id={q['id']}: повторяющиеся варианты")
    if not isinstance(q["correct_index"], int) or not 0 <= q["correct_index"] <= 3:
        fail(f"тест id={q['id']}: correct_index вне 0–3")

# 6. Тренажёры
spot = drills.get("spot_the_error", [])
blitz = drills.get("lecturer_blitz", [])
match = drills.get("formula_match", [])
if not 25 <= len(spot) <= 30:
    fail(f"spot_the_error: {len(spot)} заданий (нужно 25–30)")
if not 30 <= len(blitz) <= 40:
    fail(f"lecturer_blitz: {len(blitz)} утверждений (нужно 30–40)")
if not 25 <= len(match) <= 30:
    fail(f"formula_match: {len(match)} пар (нужно 25–30)")
for x in spot:
    if set(x.keys()) != {"topic", "broken_statement", "options", "correct_index", "explanation"}:
        fail(f"spot: неверные ключи {set(x.keys())}")
    if not isinstance(x["options"], list) or len(x["options"]) != 3:
        fail("spot: options не из 3 вариантов")
    elif len(set(x["options"])) != 3 or any(not o.strip() for o in x["options"]):
        fail("spot: пустые/повторяющиеся варианты")
    if not isinstance(x["correct_index"], int) or not 0 <= x["correct_index"] <= 2:
        fail("spot: correct_index вне 0–2")
    if not x["broken_statement"].strip() or not x["explanation"].strip():
        fail("spot: пустой текст")
for b in blitz:
    if set(b.keys()) != {"topic", "statement", "is_true", "explanation"}:
        fail(f"blitz: неверные ключи {set(b.keys())}")
    if not isinstance(b["is_true"], bool):
        fail("blitz: is_true не bool")
    if not b["statement"].strip() or not b["explanation"].strip():
        fail("blitz: пустой текст")
for m in match:
    if set(m.keys()) != {"topic", "left", "right"}:
        fail(f"match: неверные ключи {set(m.keys())}")
    if not m["left"].strip() or not m["right"].strip():
        fail("match: пустая строка")
if len({q["question"] for q in pack["quizzes"]}) != len(pack["quizzes"]):
    fail("дубликаты вопросов в quizzes")
if len({x["broken_statement"] for x in spot}) != len(spot):
    fail("дубликаты в spot_the_error")
if len({x["statement"] for x in blitz}) != len(blitz):
    fail("дубликаты в lecturer_blitz")
if len({(x["left"], x["right"]) for x in match}) != len(match):
    fail("дубликаты в formula_match")

# 7. LaTeX-экранирование
n_errors_before_latex = len(errors)
# 7.1 В исходнике JSON-строки: одиночный '\' допустим только в '\\', '\"' и '\n'
body = raw_src[len(PREFIX):].strip()
if body.endswith(";"):
    body = body[:-1]
i = 0
while i < len(body):
    if body[i] == "\\":
        nxt = body[i + 1] if i + 1 < len(body) else ""
        if nxt not in ("\\", '"', "n"):
            ctx = body[max(0, i - 25):i + 25].replace("\n", " ")
            fail(f"сырой неэкранированный '\\' в исходнике: ...{ctx}...")
        i += 2
    else:
        i += 1
# 7.2 В разобранных строках: контрольные символы, двойные слэши, баланс $ и скобок
CTRL = re.compile(r"[\x00-\x08\x0b\x0c\x0e-\x1f]")
MATH = re.compile(r"\$\$.*?\$\$|\$[^$]*?\$", re.S)
CMD = re.compile(r"\\([A-Za-z]+)")
SPACING_POW = re.compile(r"\\(?:,|;|:|!)\s*\^")
VALID_CMDS = {
    "alpha", "beta", "gamma", "Gamma", "delta", "Delta", "Sigma", "varepsilon", "epsilon",
    "eta", "theta", "lambda", "mu", "nu", "pi", "Pi", "Phi", "rho", "sigma", "tau", "varphi",
    "phi", "chi", "omega", "Omega", "xi", "zeta", "kappa",
    "frac", "dfrac", "tfrac", "sqrt", "sum", "prod", "int", "lim", "ln", "lg", "log",
    "exp", "sin", "cos", "tan", "cot", "nabla", "partial", "infty", "approx", "neq",
    "ne", "le", "leq", "ge", "geq", "ll", "gg", "pm", "mp", "cdot", "times", "div", "sim", "simeq", "mid", "dots", "ldots", "cdots", "Rightarrow", "Leftarrow", "Leftrightarrow",
    "circ", "degree", "rightarrow", "leftarrow", "leftrightarrow", "rightleftarrows", "xrightarrow", "parallel",
    "leftrightarrows", "rightleftharpoons", "uparrow", "downarrow", "to", "mapsto",
    "mathrm", "text", "mathbf", "mathit", "mathcal", "left", "right", "big", "Big",
    "bar", "overline", "hat", "vec", "tilde", "displaystyle", "textstyle",
    "quad", "qquad", "displaystyle", "textstyle",
}
n_strings = 0
n_math = 0
n_cmds = 0
cmd_counter = Counter()


def check_math(segment, path):
    global n_math
    n_math += 1
    if CTRL.search(segment) or "\n" in segment or "\t" in segment:
        fail(f"управляющий символ/перенос внутри формулы {path}: {repr(segment[:60])}")
    if segment.count("{") != segment.count("}"):
        fail(f"несбалансированные фигурные скобки {path}: {repr(segment[:60])}")


def walk(x, path, field):
    global n_strings, n_cmds
    if isinstance(x, str):
        n_strings += 1
        if CTRL.search(x):
            fail(f"управляющий символ (сломанный escape) {path}: {repr(x[:60])}")
        if "\\\\" in x:
            fail(f"двойной слэш в разобранной строке {path}: {repr(x[:60])}")
        if x.count("$") % 2 == 1:
            fail(f"непарный $ в {path}: {repr(x[:60])}")
        if SPACING_POW.search(x):
            fail(f"KaTeX: '^' сразу после пробельного модификатора (нужен {{}}) в {path}: {repr(x[:60])}")
        for seg in MATH.findall(x):
            check_math(seg, path)
        for m in CMD.finditer(x):
            n_cmds += 1
            cmd = m.group(1)
            cmd_counter[cmd] += 1
            if cmd not in VALID_CMDS:
                fail(f"неизвестная LaTeX-команда \\{cmd} в {path}")
    elif isinstance(x, dict):
        for k, v in x.items():
            walk(v, f"{path}.{k}", k)
    elif isinstance(x, list):
        for i, v in enumerate(x):
            walk(v, f"{path}[{i}]", field)


walk(pack, "pack", "top")
for _t in tickets:
    _vals = [_t.get(k) for k in ("title", "simple_explanation", "clean_notes", "fixed_typos", "text")] + list(_t.get("lecturer_traps") or [])
    for _v in _vals:
        if isinstance(_v, str) and SPACING_POW.search(_v):
            fail(f"data.js ({_t.get('file')}): '^' сразу после пробельного модификатора в формуле")
latex_ok = len(errors) == n_errors_before_latex
print(f"OK: LaTeX-экранирование ({n_strings} строк, {n_math} формул, {n_cmds} команд, 0 ошибок)"
      if latex_ok else "FAIL: LaTeX-экранирование")

# 8. Итоговая статистика
if errors:
    print(f"\nERRORS ({len(errors)}):")
    for e in errors:
        print("  -", e)
    sys.exit(1)

ci_dist = dict(sorted(Counter(q["correct_index"] for q in pack["quizzes"]).items()))
spot_dist = dict(sorted(Counter(x["correct_index"] for x in spot).items()))
tf_dist = Counter(x["is_true"] for x in blitz)
print("OK: структура и объёмы разделов")
print("\n=== СТАТИСТИКА ===")
print(f"study_pack.js: {PACK_PATH.stat().st_size} байт ({PACK_PATH.stat().st_size / 1024:.1f} КБ)")
print(f"Темы ({len(pack['topic_summaries'])}): " + "; ".join(s["topic"] for s in pack["topic_summaries"]))
print("Конспекты по темам:")
for s in pack["topic_summaries"]:
    print(f"  - {s['topic']}: подробный {len(s['overview'])} симв., простой {len(s['simple_explanation'])} симв., формул {len(s['key_formulas'])}, ошибок {len(s['common_mistakes'])}")
print(f"Всего символов в подробных конспектах: {sum(len(s['overview']) for s in pack['topic_summaries'])}")
print(f"Всего символов в простых объяснениях: {sum(len(s['simple_explanation']) for s in pack['topic_summaries'])}")
print(f"Всего формул в конспектах: {sum(len(s['key_formulas']) for s in pack['topic_summaries'])}")
print(f"Всего типичных ошибок: {sum(len(s['common_mistakes']) for s in pack['topic_summaries'])}")
print(f"Тесты: {len(pack['quizzes'])} (по темам: {dict(sorted(quiz_counts.items()))}); correct_index: {ci_dist}")
print(f"spot_the_error: {len(spot)}; correct_index: {spot_dist}")
print(f"lecturer_blitz: {len(blitz)}; true={tf_dist.get(True, 0)}, false={tf_dist.get(False, 0)}")
print(f"formula_match: {len(match)}")
print(f"LaTeX: строк {n_strings}, формул {n_math}, команд {n_cmds}")
print("ALL CHECKS PASSED")
