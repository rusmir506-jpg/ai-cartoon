# BILLIONAIRE STORIES — Роман Абрамович

Документальный фильм для YouTube (≈ 8:53, 1920×1080, 30 fps, MP4), собранный на Remotion + React/SVG, с локальным синтезом речи и процедурно сгенерированной оригинальной музыкой.

## Готовые файлы (`deliverables/`)

| Файл | Что это |
|---|---|
| `abramovich_documentary.mp4` | Готовый фильм |
| `script.md` | Сценарий по главам с таймкодами |
| `storyboard.md` | Раскадровка: таймкоды, визуал, текст, музыка |
| `subtitles_ru.srt` | Субтитры, синхронизированные с озвучкой по словам |
| `sources.md` | Источники и разметка фактов (факт / Абрамович / госорган / суд / СМИ) |
| `thumbnail_1280x720.png` | Обложка YouTube |
| `channel_intro.mp4` | Отдельная заставка канала (6 с) |
| `visuals/` | Контрольные кадры всех сцен |

## Что можно редактировать отдельно

| Слой | Где лежит | Как пересобрать |
|---|---|---|
| Сценарий и текст | `src/data/script.json` (`text` — экран и субтитры, `tts` — что произносится; `+` перед гласной ставит ударение) | `python3 scripts/tts.py` → `python3 scripts/align.py` → `python3 scripts/docs.py` |
| Озвучка | `public/audio/vo/sNN.wav` | `python3 scripts/tts.py --only s05 s06` (Vosk) или `--engine elevenlabs --voice-id <id>` |
| Музыка | `scripts/audio.py` (8 «настроений», по одному на главу) | `python3 scripts/audio.py music && python3 scripts/audio.py mix` |
| Звуковые эффекты | `scripts/audio.py` → `build_sfx` | `python3 scripts/audio.py sfx && python3 scripts/audio.py mix` |
| Анимация и сцены | `src/scenes/Ch1…Ch8.tsx` (одна функция на сцену), общие компоненты — `src/components/` | `npm run studio` для предпросмотра |
| Изображения | `assets/images_manifest.json` → `public/images/` | `WIKIMEDIA_UA="MyDocFilm/1.0 (you@example.com)" python3 scripts/fetch_images.py` |
| Субтитры | `deliverables/subtitles_ru.srt` | `python3 scripts/docs.py` |
| Карты | `scripts/build-geo.mjs` → `src/data/geo.json` | `node scripts/build-geo.mjs` |

Финальный рендер:

```bash
npm install
npx remotion render src/index.ts Film out/abramovich_documentary.mp4
npx remotion still src/index.ts Thumbnail out/thumbnail_1280x720.png
npx remotion render src/index.ts ChannelIntro out/channel_intro.mp4
```

Модель TTS (`models/vosk-tts-ru-0.9-multi`, ~900 МБ, Apache-2.0) в репозиторий не входит. Скачать её можно с Hugging Face: `drakulavich/vosk-tts-ru-0.9-multi`.

## Ограничения этой версии и что подключить

1. **Озвучка.** ElevenLabs подключён, но на бесплатном тарифе оставалось около 4 300 символов, а полному тексту нужно около 9 000. Поэтому весь фильм озвучен одним локальным нейроголосом (Vosk TTS, мужской голос `male_1`, слегка понижен по тону). Чтобы переозвучить через ElevenLabs, нужен тариф с запасом не меньше 10 000 символов: `python3 scripts/tts.py --engine elevenlabs --voice-id <ID голоса>`. Тайминги, субтитры и монтаж пересоберутся автоматически.
2. **Архивные фотографии.** Wikimedia Commons отклонял автоматические запросы из облачной среды. Обходить это не стали. Вместо фото в кадре векторные иллюстрации с подписью «ИЛЛЮСТРАЦИЯ» или «ГРАФИЧЕСКИЙ ПОРТРЕТ · НЕ ФОТО». Если запустить `fetch_images.py` со своим контактным User-Agent, реальные фото со свободной лицензией подставятся автоматически, с подписью автора и лицензии в кадре.
3. **Генерация изображений и видео нейросетями** не использовалась: подходящего API в среде не было. Вся графика — код (SVG/CSS).
4. **Видеореференс** к запросу не был приложен. Стиль построен по текстовому описанию: тёмный кинематографичный, тёмно-синяя, фиолетовая и золотая палитра.
