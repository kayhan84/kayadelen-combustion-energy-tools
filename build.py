from pathlib import Path
import json
p=Path(__file__).resolve().parent
coeff=json.loads((p/'src/coefficients.json').read_text(encoding='utf-8'))
assert [sum(len(x) for x in coeff['gulder']),len(coeff['dry']),len(coeff['steam'])]==[52,280,1344]
s=(p/'src/page.html').read_text(encoding='utf-8').replace('.confirm input{','[hidden]{display:none!important}.confirm input{')
s=s.replace('/*__COEFFICIENTS__*/','const AFT_COEFFICIENTS = '+json.dumps(coeff,separators=(',',':'))+';').replace('/*__ENGINE__*/',(p/'src/engine.js').read_text(encoding='utf-8'))
s=s.replace('/*__STEAM__*/',(p/'src/steam.js').read_text(encoding='utf-8'))
(p/'index.html').write_text(s,encoding='utf-8')
