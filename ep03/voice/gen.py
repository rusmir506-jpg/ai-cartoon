#!/usr/bin/env python3
"""Генерация реплик серии 3 через ElevenLabs (eleven_v3). Тратит символы! Запускать только после «да»."""
import json, subprocess, base64, os
HERE = os.path.dirname(os.path.abspath(__file__)); EP = os.path.dirname(HERE)
V = {'N': 'cgSgspJ2msm6clMCkdW9', 'T': 'pqHfZKP75CvOlQylNhV4', 'C': 'bIHbv24MWmeRgasZH58o', 'L': 'nPczCjzI2devNBz1zQrb', 'R': 'nPczCjzI2devNBz1zQrb'}
os.makedirs(os.path.join(HERE, 'seg'), exist_ok=True)
for i, (who, txt) in enumerate(json.load(open(os.path.join(EP, 'segments.json')))):
    if os.path.exists(os.path.join(HERE, 'seg', f'{i:02d}.mp3')): continue
    body = json.dumps({"text": txt, "model_id": "eleven_v3", "language_code": "ru", "voice_settings": {"stability": 0.5, "similarity_boost": 0.75}}, ensure_ascii=False)
    r = subprocess.run(['curl', '-s', '-X', 'POST', f"https://api.elevenlabs.io/v1/text-to-speech/{V[who]}/with-timestamps?output_format=mp3_44100_128",
                        '-H', 'xi-api-key: dummy', '-H', 'Content-Type: application/json', '--data-binary', '@-'], input=body.encode(), capture_output=True)
    d = json.loads(r.stdout)
    if 'audio_base64' not in d: print(i, 'FAIL', str(d)[:200]); break
    open(os.path.join(HERE, 'seg', f'{i:02d}.mp3'), 'wb').write(base64.b64decode(d['audio_base64']))
    json.dump(d['alignment'], open(os.path.join(HERE, 'seg', f'{i:02d}.json'), 'w'), ensure_ascii=False)
    print(i, who, round(d['alignment']['character_end_times_seconds'][-1], 2))
