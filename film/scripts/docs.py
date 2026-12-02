#!/usr/bin/env python3
"""Generate deliverable documents from the single source of truth (script.json + timing.json + words.json):

  deliverables/subtitles_ru.srt   — subtitles timed to the voice-over (word-level alignment)
  deliverables/script.md          — narration script by chapter with timecodes
  deliverables/storyboard.md      — shot list / storyboard with timecodes, visuals, music, sources
"""
import json, os, re

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT = os.path.join(ROOT, "deliverables")
os.makedirs(OUT, exist_ok=True)
script = json.load(open(os.path.join(ROOT, "src/data/script.json")))
timing = json.load(open(os.path.join(ROOT, "src/data/timing.json")))
words = json.load(open(os.path.join(ROOT, "src/data/words.json")))
segs = {s["id"]: s for c in timing["chapters"] for s in c["segments"]}

MAX_LINE = 42


def tc(sec, srt=True):
    ms = int(round(sec * 1000))
    h, ms = divmod(ms, 3600000)
    m, ms = divmod(ms, 60000)
    s, ms = divmod(ms, 1000)
    return f"{h:02d}:{m:02d}:{s:02d},{ms:03d}" if srt else f"{m:d}:{s:02d}"


def wrap2(text):
    if len(text) <= MAX_LINE:
        return text
    ws = text.split()
    best, bi = None, 1
    for i in range(1, len(ws)):
        a, b = " ".join(ws[:i]), " ".join(ws[i:])
        score = max(len(a), len(b))
        if best is None or score < best:
            best, bi = score, i
    return " ".join(ws[:bi]) + "\n" + " ".join(ws[bi:])


def chunks(seg_id):
    ws = words[seg_id]
    cur, out = [], []
    for i, w in enumerate(ws):
        cur.append(w)
        text = " ".join(x["w"] for x in cur)
        end_sentence = re.search(r"[.!?…]$", w["w"]) is not None
        soft = re.search(r"[,:;—]$", w["w"]) is not None
        nxt = ws[i + 1]["w"] if i + 1 < len(ws) else ""
        too_long = len(text + " " + nxt) > MAX_LINE * 2
        if end_sentence and len(text) > 18 or too_long or (soft and len(text) > MAX_LINE * 1.3) or i == len(ws) - 1:
            out.append(cur)
            cur = []
    return out


def build_srt():
    lines, n = [], 1
    prev_end = 0.0
    for ch in script["chapters"]:
        for s in ch["segments"]:
            base = segs[s["id"]]["voStart"]
            for c in chunks(s["id"]):
                st = max(prev_end + 0.02, base + c[0]["s"] - 0.05)
                en = max(st + 1.0, base + c[-1]["e"] + 0.25)
                text = " ".join(x["w"] for x in c).replace(" ", " ")
                lines.append(f"{n}\n{tc(st)} --> {tc(en)}\n{wrap2(text)}\n")
                n += 1
                prev_end = en
    open(os.path.join(OUT, "subtitles_ru.srt"), "w").write("\n".join(lines))
    print("srt cues:", n - 1)


VISUALS = {
    "billionReveal": "Чёрный экран → из темноты проявляется «£2.5 BILLION», золотое свечение, световой блик; иней ползёт с краёв кадра, иконка замка «ЗАМОРОЖЕНО · С 2022 ГОДА».",
    "portraitIntro": "Графический портрет-досье Абрамовича (подпись «не фото»), титр «Роман Абрамович — владелец ФК «Челси» в 2003–2022 гг.», цепочка «кооператив → нефть → миллиарды».",
    "bigQuestion": "Три иконки: футбольная империя / бизнес-активы / правительства и суды; вопрос «Кто решает судьбу миллиардов?»; счётчик лет перематывается 2026 → 1966.",
    "mapChildhood": "Анимированная карта России: контур страны прорисовывается светящейся линией; камера наезжает на Саратов (1966), маршрут в Ухту и Москву.",
    "sovietYouth": "Ретро-плёнка с перфорацией: три этапа — институт в Ухте, армия, работа механиком (линейные иконки).",
    "perestroika": "Конструктивистские красные лучи, заголовок «Закон о кооперации · 1988», штамп «КООПЕРАТИВ».",
    "toys": "Конвейер с неоновыми пластиковыми игрушками, титр «Пластиковые игрушки», вывод «найти дефицит быстрее других».",
    "tradeNineties": "Бегущая строка терминов 90-х, «Правила пишутся на ходу», переход ТОВАРЫ → НЕФТЬ, состав цистерн.",
    "sibneftMap": "Карта Западной Сибири: Ноябрьск (добыча) и Омск (НПЗ) соединяются линией → «СИБНЕФТЬ · 1995».",
    "loansForShares": "Кольцевая диаграмма 51%, счётчик «≈ $100,3 млн», плашка «Оценка критиков — не судебный факт».",
    "oilGrowth": "Силуэты вышек и станков-качалок с параллаксом; линейный график цены Brent 1998–2005; чипы «Русал 2000», «Губернатор Чукотки».",
    "berezovskyClaim": "Сплит-экран: истец / ответчик; позиция истца с пометкой «не подтверждена судом»; «> $5 млрд».",
    "courtVerdict": "Иллюстрация здания Королевских судов; карточка решения [2012] EWHC 2463 (Comm); штамп «ИСК ОТКЛОНЁН»; цитата «an inherently unreliable witness».",
    "gazpromHeadlines": "Газетные вырезки 2005 г. (пересказ заголовков с указанием источников); счётчик «$13 млрд», «≈73% акций».",
    "forbesChart": "Золотой счётчик «$23,5 млрд» — оценка Forbes 2008, световой блик.",
    "evraz": "Сталелитейный цех: искры и свечение металла; «EVRAZ», чипы «LSE», «Норильский никель».",
    "luxury": "Силуэт яхты Eclipse и сравнение длины 162,5 м с футбольным полем (105 м); карта: Лондон, Лазурный берег, Сен-Бартелеми.",
    "teaseFootball": "Темнота, прожектор, катящийся мяч → слово «ФУТБОЛ».",
    "chelseaDeal": "Синяя «челсийская» гамма; карточка сделки 2003; счётчик «≈ £140 млн».",
    "stamfordBridge": "Титр матча «Манчестер Юнайтед» — «Реал» (Олд Траффорд) → иллюстрация стадиона Stamford Bridge с прожекторами.",
    "transferSpree": "«> £100 млн» за первое лето; карточки игроков Чех / Дрогба / Эссьен; полоса займов владельца до ≈ £1,5 млрд.",
    "mourinho": "«Жозе Моуринью», цитата «I think I’m a special one», кубок «Чемпион 2004/05 — впервые с 1955».",
    "trophyCabinet": "Витрина трофеев: 5 титулов АПЛ и 5 Кубков Англии загораются по очереди; список еврокубков.",
    "munich2012": "Табло «Бавария 1:1 Челси», серия пенальти 3:4 (✗✓✓✓✓), «Дрогба — решающий удар», конфетти.",
    "porto2021": "Табло «Ман. Сити 0:1 Челси», конфетти → затемнение: «Казалось, эта империя построена надолго…».",
    "invasion": "Карта Европы, пульсирующая Украина, дата 24.02.2022.",
    "saleStatement": "Карточка заявления Абрамовича от 02.03.2022 (пересказ) с источником chelseafc.com.",
    "sanctionsMarch": "Газетная вырезка 10.03.2022 и карточка санкций правительства UK; кольцо звёзд ЕС «15.03.2022»; иней.",
    "clubFrozen": "Пустой «замёрзший» стадион (иллюстрация); список запретов спецлицензии; «КЛУБ ЗАМОРОЖЕН».",
    "boehlyDeal": "Покупатель: Тодд Боли + Clearlake Capital; столбцы £2,5 млрд + £1,75 млрд; «30.05.2022 · сделка закрыта».",
    "frozenAccount": "Интерфейс банковского счёта Fordstam Ltd: «£2,500,000,000 · СТАТУС: ЗАМОРОЖЕН», штамп FROZEN.",
    "whyFrozen": "Схема: Fordstam → (санкции) → лицензия OFSI → «Кому?».",
    "twoPositions": "Сплит-экран позиций: Абрамович («всем жертвам войны») vs правительство UK («только в Украине»); фонд Майка Пенроуза — «получено: £0».",
    "govJune2025": "Цитата-пересказ заявления Ривз и Лэмми (июнь 2025), молоток судьи.",
    "licenceDec2025": "Карточка лицензии OFSI от 17.12.2025; «последний шанс» — Стармер; счётчик «90 дней».",
    "deadlineMarch2026": "Обратный отсчёт до 0 дней, штамп «ПЕРЕВОДА НЕТ»; две позиции: правительство и юристы Абрамовича.",
    "courtsWeb": "Сеть процессов вокруг «£2,5 млрд»: Джерси, ЕСПЧ (04.2026), Общий суд ЕС T-358/25 (09.09.2026), угроза иска правительства.",
    "october2026": "Вырезки: разбор REDRESS (08–09.10.2026), призыв Save the Children; счётчик процентов £100–175+ млн (оценки).",
    "statusNow": "«+ £150 млн» (The Times, 20.11.2026) → табло статуса на 02.12.2026: перевод не подтверждён, решения суда нет, средства заморожены.",
    "recapJourney": "Таймлайн пути: кооператив → нефтяная торговля → «Сибнефть»/«Газпром» → сталь/яхты → «Челси».",
    "wealthNow": "Столбцы оценок Forbes: 2008 $23,5 млрд → 2021 $14,5 млрд → 04.2026 $9,3 млрд; «Активы в UK и ЕС заморожены».",
    "returnAccount": "Возврат к чёрному экрану начала: «£2,5 млрд», «принадлежат компании Fordstam» / «обещаны жертвам войны», иней.",
    "finalQuestion": "Графический портрет; «Трофеи? Заголовки?»; крупная надпись «£2,500,000,000»; финальная карточка серии и источников.",
}
MUSIC = {"tension": "напряжённый эмбиент: дрон, «сердцебиение», мерцающие верха",
         "calm": "спокойная документальная: фортепианное арпеджио, мягкий пэд (D minor, 72 BPM)",
         "epic": "масштабная кинематографическая: струнное остинато, тамбуры, медные квинты (C minor, 84 BPM)",
         "luxury": "гладкий лаунж: септаккорды, мягкий бит (C major, 88 BPM)",
         "sport": "динамичная спортивная: бочка 4/4, бас восьмыми, синт-стабы, арпеджио (E major, 124 BPM)",
         "alarm": "тревожная: пульсирующий бас шестнадцатыми, тикающие хэты (D minor, 100 BPM)",
         "climax": "кульминация: нарастающее остинато, тамбуры, райзеры (E minor, 96 BPM)",
         "finale": "медленная эмоциональная: фортепиано и струнный пэд (A minor, 64 BPM)"}


def build_md():
    sm = ["# РОМАН АБРАМОВИЧ: как он построил миллиарды, купил Челси и оказался в центре международного скандала",
          "", f"**Серия:** BILLIONAIRE STORIES · **Хронометраж:** {tc(timing['totalSec'], False)} · **Факты проверены на:** {script['factCheckDate']}", "",
          "> Сценарий сгенерирован из `src/data/script.json` (единый источник для озвучки, субтитров и монтажа). Правьте текст там и перезапускайте `scripts/tts.py`, `scripts/align.py`, `scripts/docs.py`.", ""]
    sb = ["# Раскадровка с таймкодами", "", f"Общий хронометраж: **{tc(timing['totalSec'], False)}** · 1920×1080 · 30 fps", "",
          "Обозначения: **ИЛЛЮСТРАЦИЯ** — векторная графика, не архивное фото; все газетные/документальные карточки — пересказ публикаций с указанием источника (оформление не копирует реальные издания).", ""]
    words_total = 0
    for ch, tch in zip(script["chapters"], timing["chapters"]):
        sm += [f"## Глава {ch['num']}. {ch['title']}  `{tc(tch['start'], False)}–{tc(tch['end'], False)}`", ""]
        sb += [f"## Глава {ch['num']}. {ch['title']} · {tc(tch['start'], False)}–{tc(tch['end'], False)}", "", f"Музыка: *{MUSIC[ch['music']]}*", "",
               "| # | Таймкод | Визуал | Текст за кадром |", "|---|---|---|---|"]
        if tch["card"]:
            sb.append(f"| — | {tc(tch['start'], False)} | Титульная карточка главы {'+ название фильма' if ch['num'] == 2 else ''} («Глава {ch['num']} · {ch['title']}»), удар + райзер | — |")
        for s in ch["segments"]:
            t = segs[s["id"]]
            sm += [f"**[{tc(t['voStart'], False)}]** {s['text']}", ""]
            words_total += len(re.findall(r"[А-Яа-яЁёA-Za-z0-9]+(?:[-,.][А-Яа-яЁёA-Za-z0-9]+)*", s["text"]))
            sb.append(f"| {s['id']} | {tc(t['sceneStart'], False)}–{tc(t['sceneEnd'], False)} | {VISUALS.get(s['scene'], s['scene'])} | {s['text']} |")
        sb.append("")
    sm += ["---", f"Объём текста: ~{words_total} слов."]
    open(os.path.join(OUT, "script.md"), "w").write("\n".join(sm))
    open(os.path.join(OUT, "storyboard.md"), "w").write("\n".join(sb))
    print("words:", words_total)


if __name__ == "__main__":
    build_srt()
    build_md()
