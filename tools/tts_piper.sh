#!/usr/bin/env bash
# Бесплатная русская озвучка (Piper TTS). Использование:
#   tools/tts_piper.sh <персонаж: tikhon|ping|lyova|lada> "<текст>" <выход.mp3>
# Требуется: pip install piper-tts; ffmpeg; голоса в $PIPER_VOICES (ru_RU-*-medium.onnx + .onnx.json)
#   скачать: https://huggingface.co/rhasspy/piper-voices/tree/main/ru/ru_RU
set -e
VOICES=${PIPER_VOICES:-./voices}
case "$1" in
  tikhon) V=ruslan; L=1.2;  P=0.92 ;;   # низко, медленно
  ping)   V=denis;  L=0.85; P=1.08 ;;   # быстро, выше
  lyova)  V=dmitri; L=1.05; P=1.0  ;;
  lada)   V=irina;  L=1.1;  P=0.97 ;;
  *) echo "unknown character"; exit 1 ;;
esac
TMP=$(mktemp --suffix=.wav)
echo "$2" | piper -m "$VOICES/ru_RU-$V-medium.onnx" --length-scale $L --sentence-silence 0.35 -f "$TMP"
R=$(python3 -c "print(int(22050*$P))"); T=$(python3 -c "print(1/$P)")
ffmpeg -loglevel error -y -i "$TMP" -af "asetrate=$R,aresample=44100,atempo=$T" -b:a 128k "$3"
rm -f "$TMP"
