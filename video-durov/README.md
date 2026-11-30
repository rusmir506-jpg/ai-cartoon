# Павел Дуров — анимированная документальная история (9:16)

Второй выпуск серии (первый — [`../video`](../video), Олег Тиньков). Тот же движок и визуальный язык:
1080×1920, 30 fps, ~1:57, H.264 + AAC, −14 LUFS.

* Ролик: `out/durov_documentary.mp4`, обложка: `out/cover.png` / `out/cover.jpg`
* Раскадровка: [`STORYBOARD.md`](STORYBOARD.md) · сценарий и факты: [`SCRIPT.md`](SCRIPT.md) · публикация: [`PUBLISH.md`](PUBLISH.md)

Конвейер и команды такие же, как в `../video/README.md` (композиция называется `Durov`):

```bash
python3 script/tts.py && python3 script/build_timeline.py   # озвучка + таймлайн слов
python3 script/shots.py                                      # проверка раскадровки
python3 script/sound.py                                      # музыка, SFX, сведение
npx remotion studio src/index.ts                             # правка сцен
npx remotion render src/index.ts Durov out/durov.mp4         # рендер
npx remotion still src/index.ts Cover out/cover.png          # обложка
```

`node_modules` — симлинк на `../video/node_modules` (`npm install` в `../video`).
Настройки выпуска (заголовок досье, слова-акценты субтитров) — `src/story.ts`; красная «кризисная» палитра включается
полем `"mood": "red"` у первого шота главы в `src/data/shots.json`.
