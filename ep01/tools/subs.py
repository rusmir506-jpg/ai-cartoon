# Из timeline.json делает anim/timeline.js: слова, реплики и куски субтитров с цветными ключевыми словами.
import json, re, sys
base = '/home/user/ai-cartoon/ep01'
d = json.load(open(f'{base}/audio/timeline.json'))
RED = {'нет','смена','закончилась','чужой','голос','пропал','запретили','свет','гаснет','захар','ушли','сами','трёх','часов'}
YEL = {'миша','сына','ольга','кирилла','кирилл','телефон','стрелки','кран','фонарик','цех','денисом','котельной','шепчет','снять','дома','имя','сосновый','три','часа'}
chunks = []
for L in d['lines']:
    n = L['n']; text = json.load(open(f'{base}/audio/lines/{n}.json'))['text']
    toks = re.findall(r'[\wё-]+[^\wё\s-]*', text)
    ws = [w for w in d['words'] if w['line'] == n]
    assert len(toks) == len(ws), (n, toks, [w['w'] for w in ws])
    cur = []
    for tok, w in zip(toks, ws):
        lw = w['w'].lower()
        # «нет» красный только как ответ, не в «нет трёх часов»
        col = 'r' if lw in RED else 'y' if lw in YEL else ''
        cur.append({'w': w['w'].upper(), 's': w['s'], 'e': w['e'], 'c': col})
        end = bool(re.search(r'[.:…!?»]$', tok)) or tok.endswith('...')
        comma = tok.endswith(',') and len(cur) >= 2
        short = len(w['w']) <= 2 and not end
        if end or comma or (not short and (len(cur) >= 3 or sum(len(x['w']) for x in cur) >= 15)) or len(cur) >= 4:
            chunks.append({'line': n, 'words': cur}); cur = []
    if cur: chunks.append({'line': n, 'words': cur})
for c in chunks: c['s'] = c['words'][0]['s'] - 0.05
for i, c in enumerate(chunks):
    nxt = chunks[i + 1]['s'] - 0.05 if i + 1 < len(chunks) else 99
    c['e'] = min(nxt, c['words'][-1]['e'] + 0.6)
starts = {L['n']: L['start'] for L in d['lines']}
open(f'{base}/anim/timeline.js', 'w').write('window.TL=' + json.dumps({'total': d['total'], 'lines': starts, 'words': d['words'], 'chunks': chunks}, ensure_ascii=False) + ';')
print(len(chunks), 'chunks')
for c in chunks: print(round(c['s'],2), ' '.join(w['w'] + ('*' + w['c'] if w['c'] else '') for w in c['words']))
