"""Собирает раскадровку и полные промпты серии 1 из shots.py + anchors.py.
Запуск: python3 production/ep01/build.py"""
import csv, json, os, sys
HERE = os.path.dirname(os.path.abspath(__file__))
sys.path[:0] = [HERE, os.path.dirname(HERE)]
from anchors import STYLE, STYLE_STERILE, STYLE_FLASHBACK, NEG, CHARS, LOCS
from shots import SHOTS

def tc(sec): return f"{sec//60}:{sec%60:02d}"

def full_prompt(s):
    style = {"live": STYLE, "sterile": STYLE_STERILE, "flash": STYLE_FLASHBACK, "title": ""}[s["mode"]]
    parts = [style, s["img"]]
    for c in s["chars"]:
        if c in CHARS:
            parts.append(CHARS[c])
            if c == "TIKHON": parts.append(CHARS["TIKHON_S1"])
    if s["loc"]: parts.append("Setting: " + LOCS[s["loc"]])
    return ". ".join(p for p in parts if p)

t = 0; rows = []
for s in SHOTS:
    assert tc(t) == s["tc"], (s["id"], tc(t), s["tc"])
    rows.append(dict(id=s["id"], start=tc(t), dur=s["dur"], size=s["size"], camera=s["cam"],
                     characters=", ".join(s["chars"]), storyboard_ru=s["ru"],
                     image_prompt=full_prompt(s), motion_prompt=s["motion"],
                     negative_prompt=NEG if s["mode"] != "title" else ""))
    t += s["dur"]

with open(os.path.join(HERE, "storyboard.md"), "w") as f:
    f.write("# Серия 1 «Конечная» — Раскадровка и список кадров\n\n")
    f.write(f"Кадров: **{len(rows)}** · Хронометраж: **{tc(t)}** · Сгенерировано `build.py` из `shots.py`\n\n")
    f.write("Сокращения планов: ДОП — дальний общий, ОП — общий, СП — средний, СКП — средне-крупный, КП — крупный, ДКП — деталь/сверхкрупный.\n\n")
    f.write("| № | Старт | Сек | План | Камера | Персонажи | Что в кадре |\n|---|---|---|---|---|---|---|\n")
    for r in rows:
        f.write(f"| {r['id']} | {r['start']} | {r['dur']} | {r['size']} | {r['camera']} | {r['characters'] or '—'} | {r['storyboard_ru']} |\n")

with open(os.path.join(HERE, "prompts.md"), "w") as f:
    f.write("# Серия 1 «Конечная» — Промпты для генерации кадров\n\n")
    f.write("Для каждого кадра: **Image** — ключевой кадр (text-to-image, с референсами модельных листов); "
            "**Motion** — промпт движения для image-to-video по этому ключевому кадру; **Negative** — общий.\n\n")
    f.write(f"**Negative (для всех кадров):** `{NEG}`\n\n---\n\n")
    for r in rows:
        f.write(f"### {r['id']} · {r['start']} · {r['dur']} c · {r['size']}\n{r['storyboard_ru']}\n\n")
        f.write(f"**Image:**\n```\n{r['image_prompt']}\n```\n**Motion:** `{r['motion_prompt']}`\n\n")

with open(os.path.join(HERE, "prompts.json"), "w") as f:
    json.dump(rows, f, ensure_ascii=False, indent=1)
with open(os.path.join(HERE, "shotlist.csv"), "w", newline="") as f:
    w = csv.DictWriter(f, fieldnames=list(rows[0].keys())); w.writeheader(); w.writerows(rows)
print(len(rows), "shots,", tc(t))
