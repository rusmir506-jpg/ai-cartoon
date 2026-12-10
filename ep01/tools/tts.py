# Озвучка серии через ElevenLabs: по одной реплике, с таймингами символов.
import json, sys, base64, urllib.request, os
ADAM, CALLUM = "pNInz6obpgDQGcFmaJgB", "N2lVS1w4EtoT3dr4eOWO"
SEG = [
 ("01", ADAM, "В списке смены его имя было... А сам он — нет."),
 ("02", ADAM, "Мой сын Миша. Десять лет. Лагерь «Сосновый», рассвет."),
 ("03", ADAM, "Я сантехник. Привык всё снимать на телефон... Сегодня снимаю, как ищу сына."),
 ("04", ADAM, "Со мной Ольга. Когда-то сидели за одной партой. Теперь она в полиции."),
 ("05", ADAM, "Ольга поднимает из травы телефон. Это телефон Кирилла, моего старшего."),
 ("06", ADAM, "Но Кирилл должен быть дома. В городе."),
 ("07", ADAM, "Последнее голосовое... Чужой голос:"),
 ("07v", CALLUM, "Смена ещё не закончилась."),
 ("08", ADAM, "Ольга звонит своим. Ответ: «Ждите группу. Три часа»."),
 ("09", ADAM, "У меня нет трёх часов."),
 ("10", ADAM, "За забором старый цех. Фонарик почти сел."),
 ("11", ADAM, "На стене стрелки... И маленький кран. Так рисует только Миша."),
 ("12", ADAM, "Фонарик гаснет... Но телефон успел снять."),
 ("13", ADAM, "У ворот вожатая шепчет: «Не здесь. В шесть, у котельной»."),
 ("14", ADAM, "В шесть она говорит: «Их никто не забирал. Они ушли сами»."),
 ("15", ADAM, "«За Денисом. Он пропал в прошлую смену. Про него запретили говорить»."),
 ("16", ADAM, "Вечером лагерь закрывают. Цепь на воротах... Ни души."),
 ("17", ADAM, "Ночью я снимаю лагерь с дороги."),
 ("18", ADAM, "В корпусе, где жил Миша... горит свет."),
 ("19v", CALLUM, "Тебя в списке нет, Захар."),
]
out = sys.argv[1]; only = set(sys.argv[2:])
for name, vid, text in SEG:
    if only and name not in only: continue
    st = {"stability":0.3,"similarity_boost":0.75,"style":0.1} if vid==CALLUM else {"stability":0.55,"similarity_boost":0.8,"style":0.25}
    body = json.dumps({"text":text,"model_id":"eleven_multilingual_v2","voice_settings":st}).encode()
    req = urllib.request.Request(f"https://api.elevenlabs.io/v1/text-to-speech/{vid}/with-timestamps?output_format=mp3_44100_128",
        data=body, headers={"xi-api-key":"dummy","Content-Type":"application/json"})
    d = json.load(urllib.request.urlopen(req))
    open(f"{out}/{name}.mp3","wb").write(base64.b64decode(d["audio_base64"]))
    json.dump({"text":text,"voice":vid,"alignment":d["alignment"]}, open(f"{out}/{name}.json","w"), ensure_ascii=False)
    print(name, len(text))
