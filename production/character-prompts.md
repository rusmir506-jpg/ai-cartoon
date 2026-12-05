# Промпты модельных листов (персонажи и локации) — генерировать ДО кадров серии

Порядок: 1) сгенерировать листы → 2) выбрать и утвердить лучший вариант → 3) использовать как референсы (character reference / IP-Adapter / image-to-image) во ВСЕХ кадрах. Якоря — `production/anchors.py`.

Общий стилевой префикс листа:
`2D animation character model sheet, clean line art with subtle pencil texture, dark brown lines, flat cel shading with one shadow tone, plain warm light-grey background, consistent proportions, labeled views`

Negative: `photorealistic, 3D render, anime style, chibi, extra fingers, inconsistent outfit between views, text artifacts, watermark`

---

## ТИХОН (стадия 1 для сезона-старта)
**A. Разворот:**
```
2D animation character model sheet ... TIKHON, a large broad-shouldered slightly stooped man around 55, thick grey horseshoe mustache, bushy grey eyebrows, kind tired light-brown eyes with laugh lines, short grey hair under an ochre flat cap, 1970s ochre bus driver jacket with brown collar, small tin badge "N-7" on left chest, chocolate-brown turtleneck sweater, dark brown trousers, worn boots, pocket watch chain from right pocket, soft warm amber glow around his silhouette. Full body turnaround: front view, three-quarter view, side profile, back view. Height 7 heads, rounded rectangular silhouette like a bus.
```
**B. Эмоции (8):** `expression sheet of TIKHON head and shoulders: warm smile, tired, embarrassed hiding in mustache, sad, shocked recognition, solemn announcing, laughing, determined`
**C. Детали:** `prop sheet: brass pocket watch with chain, open and closed; ochre flat cap; tin badge N-7; stack of used paper bus tickets; large weathered hand glowing amber`
**D. Стадии выцветания (на весь сезон):** `the same TIKHON shown in four stages side by side: stage 0 fully saturated bright amber glow; stage 1 cap and shoulder edges desaturated; stage 2 thirty percent transparent edges with background visible through shoulders; stage 3 fragmented grey-ochre contour, very faint glow`

## ПИНГ
**A. Разворот:** `... PING, a slim lanky young man appearing 20, smooth glossy skin, platinum white hair styled in one smooth swept wave with glowing electric-blue tips, large bright glowing electric-blue eyes, white oversized hoodie with softly glowing blue seams, round red notification badge with a number on left chest, light grey joggers, seamless white sneakers, crisp electric-blue glow. Full body turnaround front, three-quarter, side, back. Height 8 heads, elongated drop-shaped silhouette.`
**B. Эмоции:** `expression sheet of PING: smug grin, excited shouting, disgusted, flat answering-machine face, startled, offended, secretly worried, beaming at praise`
**C. Детали:** `prop sheet: red round notification badge showing 99+, 100+, !, 3 and empty; glitch teleport effect frames; blue pixel burst`

## ЛЁВА
**A. Разворот:** `... LYOVA, a tall lanky 16-year-old boy with slouched posture, messy dark-chestnut hair with bangs falling over his eyes, grey-green eyes with tired shadows, thin white scar above his left eyebrow, dark green parka, grey t-shirt, black jeans, worn white sneakers, large black over-ear headphones, messenger bag on right shoulder. Full body turnaround front, three-quarter, side, back. Height 7.5 heads, question-mark slouched silhouette.`
**B. Эмоции:** `expression sheet of LYOVA: blank stone face, biting lip, dry sarcasm, tired, almost-smile, surprised, sad, looking up with wonder`
**C. Детали:** `prop sheet: pencil sketchbook with drawings of small gods, black over-ear headphones, transport card, extreme close-up of eye with tiny amber spark in pupil, scar above LEFT eyebrow`

## ЛАДА (лист нужен целиком, хотя в серии 1 — только спина и руки)
`... LADA, an elegant woman appearing 35, unnaturally perfectly symmetrical beautiful face, calm light-grey eyes, fixed gentle smile, sleek chin-length pale-gold bob with no stray hair, seamless cream-white suit with no buttons or seams, cream heels, soft even pearl-white glow, casts no shadow. Turnaround front, three-quarter, side, back. Perfectly smooth curved silhouette. Rendered in clean vector style without texture.`

## Эпизодические (серия 1)
- **Костя:** `KOSTYA, a bored 25-year-old human bus driver, short buzzed hair, light stubble, wireless earbuds, dark blue uniform fleece, energy drink can — front and three-quarter views`
- **Марина:** `MARINA, a tired 28-year-old woman, auburn hair in a low ponytail, beige office trench coat, holding a smartphone`
- **Бабушка и кот Рыжик:** `elderly woman in a knitted grey hat and brown coat with a plastic pet carrier; fluffy ginger cat with half-closed bored green eyes, expression sheet: staring, yawning, slow blink, turning away`
- **Студент:** `sleeping male student in a hoodie with a backpack on his knees`

---

## Фоны-локации (пустые «плиты» без персонажей — для композитинга)
Префикс: `2D animation background painting, painterly gouache and watercolor, paper texture, no characters, 16:9, `
1. **Салон Н-7 (вид вперёд и вид назад — 2 варианта):** `interior of an old 1980s city bus at night, worn red-brown seats, yellowed plastic, chrome handrails, cold white ceiling lamps, fogged windows with raindrops, wet rubber floor, view toward the driver cabin / view toward the rear window`
2. **Город, ночь, сверху:** `huge dark rainy city at night, soviet-era panel blocks, empty wet avenue with long reflections, pale olive old streetlights and cold white LEDs, high angle`
3. **Кухня Лёвы:** `small dark apartment kitchen at night, fridge with magnets and a thick stack of paper notes, streetlight through the window`
4. **Остановка «Тополиная»:** `small bus stop shelter at night in heavy rain, puddles, panel buildings, stop sign`
5. **Депо №7:** `abandoned rusty bus depot hangar at night, single streetlight, puddles, inside the hangar an old ochre bus with warm glowing windows and a garland of used tickets, stop shelter in front`
6. **Кабинет Лады:** `clean vector style, infinite white minimalist office, single huge white window, empty white table, perfect central symmetry, no shadows, no texture`
7. **Лента:** `clean vector motion-graphics style, infinite bright white void with flowing streams of tiny images, message bubbles and typing indicators`
