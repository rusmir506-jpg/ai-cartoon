# СЕРИЯ 1. «ДЫХАНИЕ» — РАСКАДРОВКА И ПРОМТЫ

> **99 кадров** (97 + 2 пост-титровых), ~7:53 с титрами.
> Окружение, базовый свет, музыка и атмосфера задаются в **шапке сцены**. В карточке кадра указано только то, что отличается от шапки.
>
> **Сокращения планов:** ЭОП — экстремально общий; ОП — общий; СП — средний; КП — крупный; ДКП — деталь (сверхкрупный). POV — субъективная камера.

---

## 0. ТОКЕНЫ ДЛЯ ПРОМТОВ

В промтах токены в квадратных скобках заменяются полным текстом.

| Токен | Источник |
|---|---|
| `[KAI16]` | мастер-промт Кая, `03_characters.md` |
| `[KAI10]` | **новый, см. ниже** |
| `[LIRA]` | мастер-промт Лиры |
| `[TALMA]`, `[SKRIP]`, `[ILVA]`, `[NEREA]` | мастер-промты из `03_characters.md` |
| `[ZHILA]`, `[CLERK]` | **новые второстепенные, см. ниже** |
| `[STYLE]` | глобальный суффикс стиля, `02_world.md` §8 |
| `[MEM]` | память «личная» (см. ниже) |
| `[MEM-WET]` | память «из соли», мокрая (см. ниже) |

**Новые ассеты серии 1:**

- `[KAI10]`
```
10-year-old boy, same face as [KAI16] but younger and rounder, olive skin, big curious grey-brown eyes, scar NOT yet present on eyebrow, black hair without bleached tips, bowl haircut, small linen shirt
```
- `[ZHILA]` (старый сборщик, второстепенный)
```
old salt-gatherer man in his 60s, leathery dark-tan skin, grey stubble, toothless squint, heavy salt crust on hands, frayed straw-colored head wrap, sleeveless bleached linen vest, wiry arms, carries a long-handled hammer
```
- `[CLERK]` (учётчик Гильдии)
```
plump middle-aged Guild clerk, pale indoor skin, grey-white simple Guild uniform with small square collar, abacus of salt beads on belt, bored face
```
- `[MEM]` (личное воспоминание: мир сухой, но в стиле памяти)
```
rendered as a memory: soft focus edges, warm golden color grade, gentle water caustic light ripples drifting across everything, slight dreamy glow, shallow depth of field
```
- `[MEM-WET]` (память из соли: прошлое под водой)
```
rendered as a drowned memory: underwater, real water volume, deep blue-black water, god rays from surface, floating particles and bubbles, muffled, wet glistening surfaces
```
- **Объекты:** чёрный кристалл (`black salt crystal with violet sheen, cubic facets, size of a walnut`), гильдейский солеход, башня Кромки, весы из китовой кости, глыба с Нереей (см. сцены).

**Формат промтов:**
- **IMG** — промт стартового кадра (Midjourney / Flux / GPT-image, с референсами персонажей);
- **MOTION** — промт для image-to-video (Kling / Veo / Runway). Длительность генерации всегда с запасом +1–2 с под монтаж.

---

## СЦЕНА 1. ХОЛОДНОЕ НАЧАЛО (0:00–0:52)

**1A. Воспоминание Кая.** Порог дома-раковины, закат 6 лет назад.
- **Свет:** низкое золотое солнце, контровой, мягкий; каустики `[MEM]`.
- **Музыка:** M1 «Память». Соло соляной арфы, тёплое, на одной ноте и паузах.
- **Атмосфера:** далёкий ветер, тихий детский гомон.

**1B. Мокрая память.** Под водой.
- **Свет:** лучи сверху, сине-чёрный цвет.
- **Музыка:** арфа «тонет», уходит в низкий гул.
- **Атмосфера:** подводный гул, пузыри.

**1C. Комната Кая.** Ночь.
- **Свет:** единственный источник — слабый голубой свет кристалла снизу.
- **Музыка:** тишина.
- **Атмосфера:** далёкий вой ветра снаружи.

---

**1.1** · 4 с · ДКП
- **Действие:** детская ладонь держит белый кристалл. Пальцы чуть дрожат от волнения.
- **Камера:** статика, лёгкий дрейф вперёд.
- **SFX:** мягкий звон кристалла.
- **IMG:** `extreme close-up of a 10-year-old child's small olive-skinned palm holding a milky-white cubic salt crystal, sunset golden backlight, [MEM], [STYLE]`
- **MOTION:** `fingers tremble slightly, caustic light ripples slide across the palm, very slow push-in`

**1.2** · 5 с · СП
- **В кадре:** Лира (тёплая, игривая).
- **Действие:** Лира садится на корточки, улыбается. «Не глотай. Только коснись.»
- **Камера:** на уровне глаз ребёнка.
- **IMG:** `[LIRA] crouching at child eye-level in front of a seashell house doorway at sunset, smiling warmly, speaking, vivid rust-red scarf fluttering, [MEM], [STYLE]`
- **MOTION:** `she settles into a crouch and speaks gently, scarf flutters in breeze, caustics ripple`

**1.3** · 3 с · КП
- **В кадре:** Кай (10): любопытство, потом отвращение.
- **Действие:** касается кристалла языком и морщится.
- **IMG:** `close-up [KAI10] cautiously touching tongue to a white salt crystal, eyes squeezed, [MEM], [STYLE]`
- **MOTION:** `boy touches tongue to crystal then wrinkles his nose in disgust, comedic beat`

**1.4** · 5 с · СП, двое
- **Действие:** «Ну? Что видишь?» — «Дядька какой-то… рыбу ест. Фу.»
- **Камера:** медленный полукруг.
- **IMG:** `two-shot, [LIRA] crouching facing [KAI10], seashell house doorway, sunset, [MEM], [STYLE]`
- **MOTION:** `mother asks, boy answers grimacing, camera slowly arcs around them`

**1.5** · 8 с · КП
- **В кадре:** Лира (нежность, серьёзность в конце).
- **Действие:** смеётся, затем касается двумя пальцами виска сына. «Это и есть память… А свою — никому не отдавай. Запомни.»
- **Камера:** медленный наезд на её лицо.
- **Музыка:** арфа берёт тему Лиры (3 ноты).
- **IMG:** `close-up [LIRA] laughing then becoming tender, two fingers touching the temple of [KAI10] in foreground, [MEM], [STYLE]`
- **MOTION:** `she laughs, then gently places two fingers on the boy's temple, smile softens, slow push-in`

**1.6** · 5 с · ПЕРЕХОД
- **Действие:** лицо Лиры идёт рябью и растворяется. Камера проваливается сквозь «поверхность» в воду: над нами корпус корабля.
- **Свет:** тёплый уходит в сине-чёрный.
- **SFX:** «бульк» погружения, гул.
- **IMG:** `underwater POV sinking, dark ship hull silhouette above, bright rippling surface light far above, [MEM-WET], [STYLE]`
- **MOTION:** `warm image ripples like water reflection and dissolves into deep blue water, camera sinks downward, hull drifts away`

**1.7** · 4 с · СП (POV)
- **Действие:** рука тонущего тянется к свету, пузыри вырываются изо рта.
- **SFX:** задавленный крик сквозь воду.
- **Музыка:** низкий кластер.
- **IMG:** `drowning person's hand reaching up toward the surface light, burst of bubbles, panic, [MEM-WET], [STYLE]`
- **MOTION:** `hand strains upward, bubbles rush past camera, light recedes`

**1.8** · 2 с · ДКП
- **В кадре:** Кай (16): ужас.
- **Действие:** глаза в темноте резко распахиваются.
- **Свет:** голубой снизу.
- **SFX:** резкий вдох. Удар по звуку: мгновенная тишина.
- **IMG:** `extreme close-up eyes of [KAI16] snapping open in darkness, lit only from below by faint cyan glow, sweat, [STYLE]`
- **MOTION:** `eyes snap open wide, pupils contract`

**1.9** · 6 с · СП
- **Действие:** Кай сидит на полу, выплёвывает чёрный кристалл в ладонь и тяжело дышит. Вокруг ряды чёрных кристаллов с угольными крестиками.
- **Камера:** медленный отъезд, чтобы открыть «коллекцию».
- **SFX:** кашель, хриплое дыхание, стук кристалла о ладонь.
- **IMG:** `[KAI16] sitting on the floor of a dark seashell room at night, gasping, spitting a black violet-sheened crystal into his palm, dozens of black crystals laid in neat rows around him, many marked with charcoal crosses, faint cyan underglow, [STYLE]`
- **MOTION:** `boy spits crystal into hand, chest heaving, camera slowly pulls back to reveal rows of crystals`

**1.10** · 5 с · ДКП → КП
- **Действие:** уголёк рисует крестик на кристалле. «Не она… Опять не она.»
- **SFX:** скрип угля.
- **IMG:** `close-up charcoal stick drawing an X on a black salt crystal, boy's salt-crusted knuckles, [STYLE]`
- **MOTION:** `charcoal scratches a cross, then rack focus to the boy's tired face whispering`

**1.11** · 5 с · СП
- **Действие:** в углу из темноты поднимаются глаза Скрипа на стебельках, бульк. «Спи. Не твоё дело.» Глаза опускаются.
- **SFX:** бульканье, щелчок.
- **IMG:** `dark corner of a seashell room, giant crab [SKRIP] mostly in shadow, only two glossy eyes on stalks lit faintly, [STYLE]`
- **MOTION:** `eye stalks rise slowly from darkness, blow a small bubble, then sink back down sadly`

**1.12** · 10 с · ТИТР
- **Действие:** на чёрном фоне растут кристаллы соли и складываются в буквы «СОЛЬ». Ниже проступает «ДО ПРИЛИВА: 40 ДНЕЙ».
- **Музыка:** M2 «Заглавная тема». Кристаллическая арфа и низкий гул, 10 с.
- **SFX:** треск растущих кристаллов.
- **Производство:** делаем в Blender/After Effects, а не генерацией: это повторяющийся элемент для всех серий.

---

## СЦЕНА 2. ПОСЁЛОК РАКУШКА — УТРО (1:02–1:58)

- **Окружение:** см. KEY ART 3 (`02_world.md`): дома-раковины, якорь, росоловки.
- **Свет:** раннее утро, низкое холодное солнце, длинные лавандовые тени, лёгкая дымка.
- **Музыка:** M3 «Ракушка». Лёгкая, перкуссия из ракушек, деревянная флейта. Ритм шагов.
- **Атмосфера:** гул рога, скрип верёвок, хруст шагов, отдалённые голоса.

**2.1** · 7 с · ЭОП
- **Действие:** посёлок просыпается. Гудит рог-раковина, сборщики сворачивают сети.
- **Камера:** медленный кран вниз с высоты к площади.
- **SFX:** гудок рога, затем атмосфера посёлка.
- **IMG:** `wide establishing shot of a mining village of giant seashell houses on a white salt plain at dawn, a house-sized rusty ship anchor in the square, workers rolling up dew-catching nets on poles, long lavender shadows, morning haze, [STYLE]`
- **MOTION:** `crane down slowly toward the square, small figures moving, nets being rolled, smoke from chimneys`

**2.2** · 4 с · СП
- **Действие:** Кай выходит из раковины, щурится и опускает очки.
- **Свет:** блик солнца в объектив.
- **IMG:** `[KAI16] stepping out of a seashell house doorway into bright morning sun, squinting, pulling fish-scale goggles down over his eyes, lens flare, [STYLE]`
- **MOTION:** `boy steps out, squints, pulls goggles down onto his eyes in one practiced motion`

**2.3** · 6 с · СП
- **В кадре:** Тальма (ясная, мечтательная).
- **Действие:** сидит на пороге, вплетает ракушку в косу и поёт куплет 1.
- **Музыка:** M3 убирается, голос Тальмы a cappella.
- **SFX:** звон ракушек.
- **IMG:** `[TALMA] sitting on the doorstep of a seashell house, braiding seashells into her long grey braid, singing softly, morning light, [STYLE]`
- **MOTION:** `old woman braids and sings, sways slightly, shells in her braids jingle`

**2.4** · 7 с · СП, двое
- **Действие:** «Ба. Хватит про воду. Учётчик услышит.» Правый глаз Тальмы «уплывает». Голосом дамы: «Молодой человек, мы с вами не представлены.»
- **Камера:** восьмёрка (через плечо).
- **IMG:** `two-shot [KAI16] standing by [TALMA] who sits on doorstep, she raises her chin aristocratically, [STYLE]`
- **MOTION:** `boy speaks quietly glancing around, old woman's right eye drifts unfocused, she lifts chin like a haughty lady and speaks`

**2.5** · 3 с · КП
- **В кадре:** Кай (усталая нежность).
- **Действие:** вздох. «Доброе утро, Ба.»
- **IMG:** `close-up [KAI16] sighing, tired affectionate expression, goggles on, [STYLE]`
- **MOTION:** `boy exhales, small resigned smile on left side of mouth`

**2.6** · 5 с · ОП
- **Действие:** перетягивание верёвки. Кай тянет, Скрип упёрся всеми ногами, оба буксуют.
- **Камера:** статика, комедийная композиция.
- **SFX:** скрежет ног по соли, кряхтение.
- **IMG:** `wide shot [KAI16] pulling a rope tied to giant crab [SKRIP] who braces all legs refusing to move, comedic tug of war, seashell houses background, [STYLE]`
- **MOTION:** `boy leans back pulling hard, crab digs legs in and slides only an inch, comedic struggle`

**2.7** · 3 с · КП
- **Действие:** глаза Скрипа втягиваются, двойной щелчок клешнёй («нет»).
- **SFX:** клац-клац.
- **IMG:** `close-up [SKRIP] eye stalks retracting into carapace, small claw raised, [STYLE]`
- **MOTION:** `eye stalks pull down defiantly, small claw clicks twice`

**2.8** · 6 с · СП
- **Действие:** «Что с тобой? Всю неделю как…» Кай сдаётся: «Ладно. Ладно!» Отвинчивает флягу.
- **IMG:** `[KAI16] exasperated, unscrewing a leather water flask, crab beside him, [STYLE]`
- **MOTION:** `boy throws hands up, then grudgingly unscrews flask`

**2.9** · 4 с · ДКП
- **Действие:** струя воды на жабры. Вода — единственное блестящее в кадре. Пузыри.
- **SFX:** плеск (приглушённый, бережный) и бульканье удовольствия.
- **IMG:** `extreme close-up thin stream of glistening water pouring onto a crab's damp gills, bubbles forming, the only glossy element in a matte bleached frame, [STYLE]`
- **MOTION:** `water stream pours, gills flutter, happy bubbles rise`

**2.10** · 4 с · КП
- **Действие:** «Последний раз. Это была моя… вода.» Слово «вода» почти шёпотом.
- **IMG:** `close-up [KAI16] looking at empty flask with a pained expression, [STYLE]`
- **MOTION:** `boy shakes the last drop from flask, mutters with a sigh`

**2.11** · 7 с · ОП
- **Действие:** Скрип счастливо ходит боком по кругу вокруг Кая. Мимо проходит Жила: «Опять краба поишь, мокрый ты наш.»
- **Камера:** панорама за Жилой.
- **SFX:** топот, смешок Жилы.
- **IMG:** `wide shot giant crab [SKRIP] happily scuttling sideways in circles around [KAI16], old gatherer [ZHILA] walking past with a hammer on his shoulder grinning, [STYLE]`
- **MOTION:** `crab scuttles in a full circle, old man passes and teases, camera pans with him`

---

## СЦЕНА 3. БЕЛАЯ ПУСТОШЬ — ДЕНЬ (1:58–2:41)

- **Окружение:** бескрайний белый солончак с шестиугольными трещинами, вдали едва виден силуэт Коралловых Гор.
- **Свет:** жёсткий полдень, пересвеченная белизна, марево, короткие лавандовые тени.
- **Музыка:** сначала M3 в ритме ударов молотков. С 3.6 — тишина, затем M4 «Дыхание» (суббас, вдох-выдох).
- **Атмосфера:** удары молотков, ветер, хруст.

**3.1** · 5 с · ЭОП
- **Действие:** цепочка сборщиков на бескрайнем белом. Удары молотков.
- **Камера:** медленная боковая панорама.
- **IMG:** `extreme wide shot of a line of tiny salt-gatherers hammering on an endless white hexagonal-cracked salt flat, harsh noon sun, heat shimmer, distant pale coral mountains, [STYLE]`
- **MOTION:** `slow lateral pan, hammers rise and fall in rhythm, heat shimmer`

**3.2** · 3 с · ДКП
- **Действие:** молоток раскалывает корку, кристалл выскакивает.
- **SFX:** звонкий удар, треск.
- **IMG:** `extreme close-up hammer striking salt crust, white crystals bursting up, [STYLE]`
- **MOTION:** `hammer hits, crust shatters, a crystal pops up in slow motion`

**3.3** · 3 с · КП
- **Действие:** быстрое «ящеричье» касание языком, зрачки расширяются, голова наклоняется вправо.
- **IMG:** `close-up [KAI16] goggles up on forehead, quickly flicking tongue to a white crystal, head tilting right, pupils dilated, [STYLE]`
- **MOTION:** `lizard-quick tongue flick, head tilts as if listening, pupils widen`

**3.4** · 2 с · ВСТАВКА
- **Действие:** вспышка чужого воспоминания: семья смеётся за завтраком.
- **SFX:** приглушённый смех «из-под воды».
- **IMG:** `blurred flash of a family laughing at a breakfast table in a seaside house, sunlight through water, [MEM-WET], [STYLE]`
- **MOTION:** `quick ripple flash, laughter, dissolve`

**3.5** · 3 с · СП
- **Действие:** «Белая. Скука.» Кай бросает кристалл в мешок.
- **IMG:** `medium shot [KAI16] tossing a crystal into a sack with a bored face, salt flat, [STYLE]`
- **MOTION:** `boy shrugs, tosses crystal into sack`

**3.6** · 4 с · СП
- **Действие:** ш-ш-шш. Из трещины рядом выдыхает влажный пар и поднимает белые кончики волос Кая.
- **SFX:** долгий влажный выдох. Музыка обрывается.
- **IMG:** `a thin plume of moist mist exhaling from a hexagonal crack in the salt next to [KAI16], his white-tipped hair lifting, [STYLE]`
- **MOTION:** `mist breathes out of the crack, boy's hair tips lift, boy freezes`

**3.7** · 3 с · СП
- **Действие:** Скрип в панике пятится, из жабр летят пузыри.
- **SFX:** паническое бульканье, топот.
- **IMG:** `[SKRIP] panicking, backing away, bubbles bursting from gills, eye stalks wild, [STYLE]`
- **MOTION:** `crab scuttles backward in panic, eyes flailing`

**3.8** · 6 с · КП → ДКП
- **Действие:** Кай держит ладонь над трещиной. На ладони влажный блеск, который тут же испаряется.
- **Музыка:** M4, первый суббас-вдох.
- **IMG:** `close-up [KAI16] kneeling, holding his palm above a breathing crack, a thin glistening wet sheen on his palm, [STYLE]`
- **MOTION:** `palm hovers, a wet sheen appears on skin and slowly evaporates, boy stares at it`

**3.9** · 5 с · СП
- **Действие:** Жила: «Не трогай. Дыхание мёртвой.» Плюёт через плечо. «Плюнь.»
- **IMG:** `[ZHILA] standing over the boy, superstitious stern face, spitting over his left shoulder, [STYLE]`
- **MOTION:** `old man warns, spits over shoulder`

**3.10** · 2 с · КП
- **Действие:** «Жалко воду.»
- **IMG:** `close-up [KAI16] dry ironic look, [STYLE]`
- **MOTION:** `boy says it flatly without looking up`

**3.11** · 7 с · ОП → ЭОП
- **Действие:** Жила смотрит на горизонт: по всей равнине курятся струйки пара. «Раньше раз в год дышала. А теперь — каждый день.»
- **Камера:** медленный отъезд и подъём: открываются десятки «дышащих» трещин.
- **IMG:** `wide shot from behind [ZHILA] and [KAI16] looking at the horizon, dozens of thin mist plumes rising from cracks across the endless salt flat, ominous, [STYLE]`
- **MOTION:** `camera rises and pulls back revealing dozens of breathing cracks exhaling in unison`

---

## СЦЕНА 4. ПЛОЩАДЬ У ЯКОРЯ — ПРЕДВЕЧЕРЬЕ (2:41–3:51)

- **Окружение:** площадь Ракушки, якорь, весы из китовой кости, очередь сборщиков.
- **Свет:** «золотая соль»: низкое солнце, соль розово-золотая, тёплые блики на перламутре.
- **Музыка:** M5 «Гильдия». Холодные струнные стаккато, геометричный ритм при появлении Ильвы. С 4.12 — комедийный пицикато-акцент.
- **Атмосфера:** гул толпы, скрип весов.

**4.1** · 6 с · ОП
- **Действие:** очередь к весам. По соли к посёлку подкатывает гильдейский солеход с белыми кубическими парусами.
- **SFX:** грохот колёс, хлопки парусов.
- **IMG:** `wide shot village square at golden hour, queue of gatherers at giant whalebone scales, a Guild land-ship with huge wheels and white rigid cubic sails rolling across the pink-gold salt toward the village, [STYLE]`
- **MOTION:** `ship rolls in, wheels turning, sails taut, crowd turns heads`

**4.2** · 4 с · СП
- **Действие:** по трапу спускается Ильва. Камера идёт от сапог к лицу.
- **SFX:** чёткие шаги по дереву.
- **IMG:** `[ILVA] descending a gangway from the Guild land-ship, notebook in hand, perfect posture, [STYLE]`
- **MOTION:** `tilt up from her boots to her face as she steps down with precise steps`

**4.3** · 4 с · СП
- **Действие:** учётчик: «Внимание! Послушница Гильдии Ильва Халит!» Шёпот в толпе: «Халит…»
- **IMG:** `[CLERK] announcing loudly beside [ILVA], crowd of gatherers murmuring in background, [STYLE]`
- **MOTION:** `clerk shouts, crowd heads turn and whisper`

**4.4** · 7 с · СП
- **Действие:** Ильва читает постановление: «…квота увеличивается вдвое.»
- **Камера:** медленный наезд.
- **IMG:** `[ILVA] reading from her notebook officially, chin up, crowd blurred, [STYLE]`
- **MOTION:** `she reads crisply, slight push-in`

**4.5** · 4 с · ОП
- **Действие:** толпа взрывается. Жила: «Вдвое?! Там, где верхний слой, уже пусто!»
- **SFX:** гул и выкрики.
- **IMG:** `angry crowd of salt-gatherers shouting, [ZHILA] in front raising his hammer, [STYLE]`
- **MOTION:** `crowd surges forward shouting`

**4.6** · 7 с · КП
- **В кадре:** Ильва (холодная, но напряжённая).
- **Действие:** «Значит, копайте глубже. Пункт четырнадцать…»
- **IMG:** `close-up [ILVA] unflinching, reciting rules, one eyebrow raised, [STYLE]`
- **MOTION:** `she speaks quickly and precisely, fingers tighten on notebook`

**4.7** · 5 с · СП
- **Действие:** Кай из толпы: «А пункт пятнадцать — "кто копает, тот пьёт"?..»
- **IMG:** `[KAI16] in the crowd, goggles on forehead, calling out with a sarcastic half-smile, [STYLE]`
- **MOTION:** `boy calls out, heads turn to him`

**4.8** · 5 с · КП
- **Действие:** не поднимая глаз: «Пункта пятнадцать в этой редакции нет.» Поднимает глаза: «Имя?»
- **IMG:** `close-up [ILVA] writing, then looking up sharply, [STYLE]`
- **MOTION:** `she keeps writing, then lifts her eyes directly at camera-left`

**4.9** · 2 с · КП
- **Действие:** «Сборщик.»
- **IMG:** `close-up [KAI16] defiant, [STYLE]`
- **MOTION:** `boy answers, chin up`

**4.10** · 6 с · СП
- **Действие:** пишет: «Сборщик "Ничейный". Записала. Ваша соль, "Ничейный", на два деления легче нормы.»
- **SFX:** скрип пера.
- **IMG:** `[ILVA] writing in notebook with blue-ink-stained fingers, whalebone scale beside her showing a weighed sack, [STYLE]`
- **MOTION:** `pen scratches, she glances at scale and back`

**4.11** · 4 с · ДКП
- **Действие:** взгляд Ильвы на пояс Кая: из мешочка выглядывает тёмный кристалл. Большой палец Кая трёт соль на костяшках.
- **Музыка:** напряжённая нота.
- **IMG:** `extreme close-up boy's leather belt pouch with a black crystal edge peeking out, his thumb rubbing salt-crusted knuckles nervously, [STYLE]`
- **MOTION:** `rack focus from pouch to nervous thumb`

**4.12** · 3 с · СП
- **Действие:** Скрип громко плюёт пеной прямо на сапоги Ильвы.
- **SFX:** смачный «пфтьюх» и шлепок.
- **IMG:** `[SKRIP] spitting a blob of foam onto [ILVA]'s tall boots, [STYLE]`
- **MOTION:** `crab rears slightly and spits foam onto her boots`

**4.13** · 4 с · КП
- **Действие:** Ильва смотрит вниз: «Ваш краб… плюнул на Гильдию.»
- **IMG:** `close-up [ILVA] looking down at foam on her boots, frozen deadpan, [STYLE]`
- **MOTION:** `she slowly looks down, holds, then delivers line deadpan`

**4.14** · 3 с · СП
- **Действие:** «Он не политический.» Толпа смеётся.
- **SFX:** волна смеха.
- **IMG:** `[KAI16] shrugging innocently, crowd behind laughing, [STYLE]`
- **MOTION:** `boy shrugs, crowd erupts in laughter`

**4.15** · 6 с · ОП
- **Действие:** захлопывает книжку: «Квота с завтрашнего дня. Магистр не повторяет дважды.» Уходит, каре качается маятником.
- **Камера:** статика, она уходит из кадра.
- **SFX:** хлопок книжки.
- **IMG:** `[ILVA] snapping her notebook shut, turning and walking away toward the Guild land-ship, sunset, [STYLE]`
- **MOTION:** `notebook snaps shut, she pivots and walks away, bob haircut swinging precisely`

---

## СЦЕНА 5. ДОМ-РАКУШКА — НОЧЬ (3:51–5:01)

**5A. Интерьер дома.**
- **Окружение:** перламутровые стены, лампа на жиру, одеяла, на стене самодельная карта.
- **Свет:** тёплая лампа, радужные блики перламутра. Глубокие тени.
- **Музыка:** M6 «Тальма». Виолончель и арфа, тихо. Обрывается на «голосе моряка».
- **Атмосфера:** треск лампы, ветер снаружи.

**5B. Мокрая память у Впадины.** `[MEM-WET]` в бирюзово-чёрной гамме.
- **Музыка:** вокализ (тема Нереи, первое появление) и мужской крик.

**5.1** · 5 с · ОП
- **Действие:** интерьер раковины ночью. Тальма вплетает ракушку, Кай оттирает соль с костяшек.
- **IMG:** `interior of a giant seashell house at night, mother-of-pearl walls catching oil-lamp light in rainbow iridescence, [TALMA] braiding by the lamp, [KAI16] scrubbing his knuckles in a bowl, cozy, [STYLE]`
- **MOTION:** `lamp flickers, iridescent reflections shimmer, slow push-in`

**5.2** · 4 с · СП, двое
- **Действие:** «Опять пробовал чёрную.» — «Нет.»
- **Свет:** правый глаз Тальмы чёткий и острый.
- **IMG:** `[TALMA] lucid sharp right eye looking at [KAI16], he avoids her gaze, [STYLE]`
- **MOTION:** `she speaks without looking up, he answers too fast`

**5.3** · 4 с · КП
- **Действие:** «У тебя на губах пепел.» Кай вытирает губы.
- **IMG:** `close-up [KAI16] wiping dark ash-like residue from his lips with the back of his hand, caught, [STYLE]`
- **MOTION:** `boy wipes lips guiltily`

**5.4** · 7 с · СП
- **Действие:** «Ты ищешь её.» — «А ты нет?» — «Я её помню. Мне хватает.»
- **Камера:** восьмёрка.
- **IMG:** `over-the-shoulder shot [TALMA] calm and sad facing [KAI16], lamplight, [STYLE]`
- **MOTION:** `quiet exchange, old woman's hands stop braiding`

**5.5** · 8 с · КП
- **В кадре:** Кай (боль).
- **Действие:** «А мне — нет. Я помню шарф. Как она смеялась. А лицо… с каждым годом хуже.» Подносит шарф к носу.
- **Камера:** медленный наезд.
- **Музыка:** тема Лиры (3 ноты) на виолончели.
- **IMG:** `close-up [KAI16] holding his faded rust-red scarf to his nose, eyes glistening but not crying, lamplight, [STYLE]`
- **MOTION:** `boy lifts scarf to his nose, closes eyes, jaw tightens holding back tears`

**5.6** · 6 с · КП
- **Действие:** Тальма касается его щеки: «Она не любила, когда ты плачешь. Вода дорогая.»
- **IMG:** `close-up [TALMA] wrinkled hand touching the boy's cheek, tender sad smile, [STYLE]`
- **MOTION:** `she touches his cheek gently and whispers`

**5.7** · 4 с · КП
- **Действие:** правый глаз Тальмы расфокусируется, осанка меняется. Голосом моряка: «А ну, юнга! Драить палубу!»
- **Музыка:** обрыв.
- **IMG:** `close-up [TALMA] both eyes unfocused, posture suddenly upright like an old sea captain, barking, [STYLE]`
- **MOTION:** `her gaze drifts away, she straightens and shouts in a gruff sailor voice`

**5.8** · 4 с · СП
- **Действие:** Кай грустно улыбается одним уголком и укрывает её одеялом.
- **IMG:** `[KAI16] tucking a blanket around [TALMA], sad half-smile, [STYLE]`
- **MOTION:** `boy gently tucks blanket, she mutters sailor nonsense`

**5.9** · 5 с · СП
- **Действие:** позже. Кай один достаёт последний чёрный кристалл с нацарапанной меткой «В». Колеблется.
- **Свет:** лампа почти погасла, голубой свет кристалла снизу.
- **IMG:** `[KAI16] alone in the dark, holding a black crystal with a scratched mark, lit from below by faint cyan glow, hesitating, [STYLE]`
- **MOTION:** `boy turns crystal in fingers, hesitates, breathes in`

**5.10** · 2 с · ПЕРЕХОД
- **Действие:** касание языком. Резкий нырок камеры в его зрачок.
- **SFX:** «бульк», подводный гул.
- **IMG:** `extreme close-up of the boy's eye, pupil dilating`
- **MOTION:** `fast push into the pupil, frame floods dark blue`

**5.11** · 5 с · ДКП
- **Действие:** женские руки в соляных веснушках на светящейся бирюзой глыбе. На краю кадра трепещет красный шарф.
- **IMG:** `extreme close-up woman's hands with white salt freckles pressed against a huge glowing turquoise salt crystal block, a vivid red scarf end fluttering at frame edge, night, [MEM-WET], [STYLE]`
- **MOTION:** `hands press against crystal, scarf flutters underwater-slow, light pulses under her palms`

**5.12** · 4 с · СП
- **Действие:** внутри глыбы силуэт свернувшейся девушки. Глыба «дышит».
- **Музыка:** вокализ, 2 ноты.
- **IMG:** `silhouette of a curled-up girl inside a glowing turquoise crystal block, [MEM-WET], [STYLE]`
- **MOTION:** `the block glows brighter and dimmer like breathing`

**5.13** · 4 с · ДКП
- **Действие:** голос издалека: «Лира! Стой!» Руки погружаются в глыбу, соль ползёт вверх по рукам. Белая вспышка.
- **SFX:** искажённый крик, хруст кристаллизации, белый шум.
- **IMG:** `woman's hands sinking into glowing crystal, white salt crystals growing up her forearms, [MEM-WET], [STYLE]`
- **MOTION:** `hands sink into the crystal, salt creeps up arms rapidly, flash to white`

**5.14** · 4 с · КП
- **Действие:** Кай выныривает: слёзы стоят в глазах, не проливаются. Шёпот: «Не шахта.»
- **IMG:** `close-up [KAI16] gasping out of a vision, tears welling but not falling, cyan underlight, [STYLE]`
- **MOTION:** `boy jerks back, breathes hard, whispers`

**5.15** · 4 с · СП
- **Действие:** карта на стене: Впадина обведена углём, подпись «ЗАПРЕТНО». Из угла двойной щелчок Скрипа. «Да.»
- **Камера:** с карты на Кая.
- **IMG:** `hand-drawn charcoal map on a seashell wall with a chasm circled and labeled forbidden, [KAI16] staring at it in foreground, [STYLE]`
- **MOTION:** `rack focus from map to boy's determined face, he answers the crab's click`

---

## СЦЕНА 6. БЕЛАЯ ПУСТОШЬ — НОЧЬ (5:01–5:51)

- **Окружение:** светящаяся равнина (KEY ART 2), медузы-аэростаты, линия башен Кромки.
- **Свет:** вся сцена освещена **снизу** голубым светом соли (фирменный свет сериала). Небо индиго. Холодные белые лучи прожекторов.
- **Музыка:** M7 «Ночной путь». Пульсирующий синт-бас и арфа, с 6.4 — стелс-напряжение, тиканье.
- **Атмосфера:** ветер, далёкое пение медуз (тихие стеклянные тона), хруст.

**6.1** · 7 с · ЭОП
- **Действие:** крошечные Кай верхом на Скрипе посреди светящейся «перевёрнутой галактики».
- **Камера:** дрон, медленно сверху.
- **IMG:** see KEY ART 2 + `[KAI16] riding [SKRIP] tiny in the center`
- **MOTION:** `slow top-down drone drift, crab walks across glowing hexagons`

**6.2** · 4 с · СП (трекинг)
- **Действие:** лицо Кая освещено снизу голубым. Решимость.
- **IMG:** `tracking medium shot [KAI16] riding a crab at night, face lit from below by cyan salt glow, determined, [STYLE]`
- **MOTION:** `camera tracks alongside, boy sways with crab gait`

**6.3** · 5 с · ОП
- **Действие:** над ними дрейфуют медузы-аэростаты. Глаза Скрипа поворачиваются за ними.
- **SFX:** стеклянное пение.
- **IMG:** `translucent glowing jellyfish-like creatures drifting in the night sky above a boy on a crab, the crab's eye stalks turned upward, [STYLE]`
- **MOTION:** `jellyfish drift slowly, tendrils sway, crab eyes follow them`

**6.4** · 5 с · ОП
- **Действие:** линия кубических белых башен, по кругу ходят лучи прожекторов.
- **IMG:** see KEY ART 5 (башни) + `searchlight beams sweeping across glowing salt`
- **MOTION:** `beams rotate slowly in staggered rhythm`

**6.5** · 4 с · КП
- **Действие:** Кай спешился, считает про себя, беззвучно шевеля губами.
- **SFX:** тиканье в музыке.
- **IMG:** `close-up [KAI16] crouched, lips silently counting, searchlight sweeping behind, [STYLE]`
- **MOTION:** `boy counts, eyes follow beam`

**6.6** · 3 с · СП
- **Действие:** ползут. Клешня Скрипа громко клацает.
- **SFX:** громкий «КЛАЦ» и тишина.
- **IMG:** `[KAI16] and [SKRIP] crawling low on glowing salt, crab's big claw clacking, [STYLE]`
- **MOTION:** `crawling, claw snaps loudly, both freeze`

**6.7** · 7 с · ОП
- **Действие:** луч разворачивается к ним. Скрип втягивает глаза и ноги и становится «камнем в ракушках». Луч проходит по нему и уходит.
- **Музыка:** пауза. Затем «выдох».
- **IMG:** `searchlight beam sweeping over a giant crab that has tucked in its eyes and legs looking exactly like a barnacle-covered boulder, boy flattened behind it, [STYLE]`
- **MOTION:** `beam slides over the motionless crab-rock, holds, moves on`

**6.8** · 4 с · КП
- **Действие:** выдох. Похлопывает краба: «Камень. Хороший камень.»
- **IMG:** `close-up [KAI16] exhaling with relief, patting the crab's carapace, [STYLE]`
- **MOTION:** `boy breathes out, pats crab, crab's eyes pop back up`

**6.9** · 4 с · СП
- **Действие:** пересекают линию столбов Кромки (вбитые в соль кубические столбики).
- **Камера:** низкий ракурс от земли, столбик на переднем плане.
- **IMG:** `low angle, a row of short white cubic boundary posts in glowing salt, a boy and crab stepping past them, [STYLE]`
- **MOTION:** `boy steps over the line, crab follows`

**6.10** · 7 с · ЭОП
- **Действие:** открывается Впадина: бездна с бирюзовым свечением, над краем дышит туман.
- **Камера:** кран вверх из-за плеча Кая.
- **Музыка:** M7 растворяется в M4 «Дыхание».
- **IMG:** see KEY ART 5 + `[KAI16] and [SKRIP] silhouetted at the edge`
- **MOTION:** `crane up over boy's shoulder revealing the abyss, mist breathes up in slow pulses`

---

## СЦЕНА 7. ВПАДИНА — НОЧЬ (5:51–7:12)

- **Окружение:** отвесная соляная стена расщелины, уступы, трещины, глыба.
- **Свет:** бирюзовое свечение снизу. С 7.2 соль начинает **блестеть**: вводим specular и roughness 0,3 на поверхностях сцены, это первые «мокрые» кадры в мире.
- **Музыка:** M4 «Дыхание» (суббас в ритме дыхания), затем M8 «Пробуждение» (вокализ Нереи, полный оркестр на вдохе).
- **Атмосфера:** ритмичный вдох-выдох трещин, скрип верёвки. **Никаких звуков капель до кадра 7.12.**

**7.1** · 6 с · СП
- **Действие:** Кай спускается по верёвке. Кончики волос поднимаются от выдохов снизу.
- **SFX:** скрип верёвки, крошащаяся соль.
- **IMG:** `[KAI16] rappelling down a sheer white salt cliff inside a deep chasm, rope taut, turquoise glow from below, mist rising, [STYLE]`
- **MOTION:** `boy lowers himself hand over hand, mist puffs lift his hair`

**7.2** · 5 с · ОП
- **Действие:** трещины вокруг ритмично дышат. Соль покрывается влажным блеском.
- **IMG:** `salt cliff wall with many cracks exhaling mist in rhythm, the salt surface beginning to glisten wet for the first time, turquoise glow, [STYLE]`
- **MOTION:** `cracks breathe in and out in unison, wet sheen spreads across the surface`

**7.3** · 6 с · ОП (раскрытие)
- **Действие:** на уступе в стену вросла светящаяся глыба (3 м), внутри силуэт.
- **Камера:** медленный выход из-за выступа.
- **IMG:** `a 3-meter glowing turquoise salt crystal block embedded in the chasm wall on a ledge, a dark silhouette of a curled human figure inside, sacred atmosphere, [STYLE]`
- **MOTION:** `slow reveal sliding past a rock edge, block pulses softly`

**7.4** · 3 с · КП
- **В кадре:** Кай (надежда).
- **Действие:** еле слышно: «Мама?..»
- **IMG:** `close-up [KAI16] face lit turquoise, hopeful trembling expression, [STYLE]`
- **MOTION:** `boy whispers, breath visible`

**7.5** · 5 с · СП
- **Действие:** подходит, кладёт ладонь на глыбу. Под ладонью разгорается свет.
- **SFX:** тёплый гул.
- **IMG:** `[KAI16] placing his palm on the glowing crystal block, light blooming beneath his hand, [STYLE]`
- **MOTION:** `boy steps close, palm touches crystal, glow intensifies under it`

**7.6** · 5 с · КП (сквозь кристалл)
- **Действие:** сквозь кристалл проступает лицо юной девушки, не матери. Волосы застыли, будто плывут.
- **IMG:** `view through translucent turquoise crystal of a young girl's sleeping face, dark teal hair frozen mid-float, [NEREA], eyes closed, [STYLE]`
- **MOTION:** `crystal clouds clear slowly revealing her face`

**7.7** · 4 с · КП
- **Действие:** разочарование на лице Кая, тут же благоговение. Глыба пульсирует в такт трещинам, и он это замечает.
- **IMG:** `close-up [KAI16] disappointment turning to awe, pulsing turquoise light on his face, [STYLE]`
- **MOTION:** `his face falls, then softens into wonder as light pulses rhythmically`

**7.8** · 2 с · ДКП
- **Действие:** «ящеричье» касание языком глыбы.
- **IMG:** `extreme close-up boy's tongue touching the glowing crystal surface, [STYLE]`
- **MOTION:** `quick tongue flick`

**7.9** · 4 с · ВИДЕНИЕ
- **Действие:** тысячи голосов, лица в толще воды, гигантская волна поднимается до неба.
- **SFX:** многоголосый хор шёпотов и рёв воды.
- **IMG:** `thousands of ghostly human faces in deep turquoise water, a colossal wave rising to the sky, overwhelming, [MEM-WET], [STYLE]`
- **MOTION:** `faces rush past camera, wave towers up, fast and overwhelming`

**7.10** · 3 с · СП
- **Действие:** Кая отбрасывает на уступ, он судорожно вдыхает.
- **SFX:** удар тела о соль.
- **IMG:** `[KAI16] thrown back onto the salt ledge, gasping, [STYLE]`
- **MOTION:** `boy flies back and lands hard, gasps`

**7.11** · 4 с · СП
- **Действие:** от места касания по кристаллу бегут светящиеся трещины.
- **SFX:** тонкий нарастающий треск стекла.
- **IMG:** `glowing hairline cracks spreading across the turquoise crystal block from a single point, [STYLE]`
- **MOTION:** `cracks race outward like lightning across the crystal`

**7.12** · 6 с · ДКП — КЛЮЧЕВОЙ КАДР СЕРИИ
- **Действие:** полная тишина. На кончике трещины собирается капля, набухает, падает на соль. ПЛИНК.
- **Камера:** макро, статика, высокая частота кадров.
- **SFX:** весь звук уходит в ноль за 1 с до капли. «Плинк» — чистый, с длинным хвостом реверберации.
- **Музыка:** нет.
- **IMG:** `macro shot of a single perfect glistening water droplet forming at the tip of a crack in turquoise crystal, the only wet saturated object in the frame, [STYLE]`
- **MOTION:** `droplet swells slowly, detaches, falls in slow motion and splashes onto white salt`

**7.13** · 4 с · ОП
- **Действие:** глыба рассыпается в замедленной съёмке, осколки соли сверкают.
- **SFX:** звонкий каскад осколков (после капли — взрыв звука).
- **Музыка:** M8 начинается.
- **IMG:** `crystal block shattering in slow motion, glittering turquoise shards flying, a girl's figure falling forward, [STYLE]`
- **MOTION:** `block bursts outward in slow motion, shards sparkle, girl falls forward`

**7.14** · 4 с · СП
- **Действие:** Кай падает на колени и подхватывает девушку.
- **IMG:** `[KAI16] on his knees catching [NEREA] in his arms, she is limp and wet, crystal fragments around, [STYLE]`
- **MOTION:** `boy lunges and catches her, kneeling`

**7.15** · 4 с · ДКП
- **Действие:** ладони Кая мокрые, блестят. Он смотрит на них.
- **IMG:** `extreme close-up the boy's salt-crusted hands now glistening wet, water droplets on skin, [STYLE]`
- **MOTION:** `hands turn slowly in the light, water glistens`

**7.16** · 5 с · ЭОП
- **Действие:** девушка делает огромный вдох, и все трещины Впадины одновременно выдыхают. Столбы тумана поднимаются в небо.
- **SFX:** гигантский вдох (суббас), затем выдох всей Впадины.
- **IMG:** `extreme wide shot of the chasm, dozens of massive columns of mist bursting upward from every crack at once into the night sky, tiny figures on a ledge, [STYLE]`
- **MOTION:** `all cracks exhale simultaneously, mist columns rise into the sky`

**7.17** · 4 с · ДКП
- **Действие:** глаза открываются. **Бирюзовые.** Первый насыщенный цвет сезона.
- **IMG:** `extreme close-up [NEREA] eyes opening, fully turquoise irises, wet glistening, reflection of the boy's face in them, [STYLE]`
- **MOTION:** `eyelids open slowly, irises glow, single slow blink`

**7.18** · 4 с · КП, двое
- **Действие:** шёпот: «Ауа…» — «…Что?»
- **IMG:** `two-shot close [NEREA] in [KAI16]'s arms, her lips parting to whisper, he stares at her in shock, her hair beginning to float, [STYLE]`
- **MOTION:** `she whispers one word, her hair starts to drift weightlessly, boy blinks`

**7.19** · 3 с · СП
- **Действие:** наверху, на краю обрыва, Скрип опускает клешни и кланяется.
- **IMG:** `[SKRIP] on the chasm edge above, lowering both claws and bowing reverently, mist around, [STYLE]`
- **MOTION:** `crab slowly lowers claws and bows its body`

---

## СЦЕНА 8. ВПАДИНА — НОЧЬ, ФИНАЛ (7:12–7:32)

- **Свет:** жёсткие белые лучи прожекторов против бирюзы.
- **Музыка:** M8 обрывается на роге.
- **Атмосфера:** сирена-рог, далёкие крики.

**8.1** · 5 с · ОП
- **Действие:** лучи со всех башен поворачиваются и сходятся на них. Ревёт рог.
- **SFX:** сигнальный рог, далёкие команды.
- **IMG:** `multiple harsh white searchlight beams converging on a ledge in the chasm, mist glowing, [STYLE]`
- **MOTION:** `beams swing in from all sides and lock onto the ledge`

**8.2** · 4 с · СП
- **Действие:** Кай закидывает руку девушки себе на плечо и смотрит в свет.
- **IMG:** `[KAI16] pulling [NEREA]'s arm over his shoulder, squinting defiantly into blinding light, [STYLE]`
- **MOTION:** `boy hoists her arm, raises his head into the light`

**8.3** · 5 с · ЭОП (сверху)
- **Действие:** две крошечные фигуры в скрещении световых конусов. Вдали огни солехода.
- **IMG:** `top-down extreme wide shot two tiny figures caught in intersecting searchlight cones inside the vast chasm, distant land-ship lights on the plain, [STYLE]`
- **MOTION:** `slow rise upward, lights converge`

**8.4** · 6 с · ЧЁРНЫЙ + ТИТР
- **Действие:** затемнение. Из-под земли один глухой удар сердца. Титр «ДО ПРИЛИВА: 39 ДНЕЙ».
- **SFX:** удар сердца (суббас 30–40 Гц плюс влажный призвук).
- **Производство:** графика, как в 1.12.

**ТИТРЫ** · 15 с. Под них звучит полная версия песни Тальмы (куплет 1) женским вокалом с арфой.

---

## ПОСТ-ТИТРОВАЯ СЦЕНА. ЧЕРЕП (7:47–7:53)

- **Окружение:** кабинет Халита: стены из полупрозрачных соляных блоков, холодное внутреннее свечение.
- **Свет:** темнота, единственный источник — пульсирующий белый сигнальный кристалл.
- **Музыка:** нет. **Атмосфера:** далёкий органный гул рёбер Литорали.

**9.1** · 3 с · КП
- **Действие:** на кубической стене вспыхивает и пульсирует белый сигнальный кристалл.
- **SFX:** высокий стеклянный звон в ритме пульса.
- **IMG:** `dark room with walls of translucent cubic salt blocks, a white signal crystal mounted on the wall pulsing with cold light, [STYLE]`
- **MOTION:** `crystal pulses bright and dim, light ripples through the salt walls`

**9.2** · 3 с · ДКП
- **Действие:** белая перчатка снимает с подставки кристаллическую переговорную трубку. Лица нет. Тихий вдох. Затемнение.
- **SFX:** шорох мантии, щелчок трубки, вдох.
- **IMG:** `extreme close-up a hand in a pristine white glove lifting a crystal speaking-tube receiver from a cubic silver stand, cold light, [STYLE]`
- **MOTION:** `gloved hand slowly lifts the receiver, cut to black`
