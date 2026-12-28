#!/usr/bin/env python3
"""Atalaia Endpoint · build: embute o kit (../scripts) no HTML e concatena as partes de src/.
Uso (dentro de src/): python3 build.py   → gera ../index.html
A versão exibida no sistema fica em APP.version (part3.js).
v0.2.0: também embute o SQLite (sql.js 1.17.0, MIT) de src/vendor/ como part9s.js."""
import json, pathlib, sys

ROOT = pathlib.Path(__file__).parent
KIT = ROOT.parent / 'scripts'

files = {}
for p in sorted(KIT.rglob('*')):
    rel = p.relative_to(KIT).as_posix()
    if p.is_file() and p.suffix in ('.ps1', '.sh', '.yml', '.ini') and not rel.startswith('.'):
        files[rel] = p.read_text(encoding='utf-8')
catalog = json.loads((KIT / 'catalog.json').read_text(encoding='utf-8'))
catalog.pop('_comment', None)

def js(o):  # JSON seguro dentro de <script>
    return json.dumps(o, ensure_ascii=False).replace('</', '<\\/').replace('\u2028', '\\u2028').replace('\u2029', '\\u2029')

(ROOT / 'part9k.js').write_text(
    '\n/* ===== KIT embutido pelo build.py a partir de kit/scripts (não editar aqui) ===== */\n'
    f'const KIT = {js(files)};\nconst KIT_CATALOG = {js(catalog)};\n', encoding='utf-8')

import base64
VEN = ROOT / 'vendor'
lic = (VEN / 'LICENSE-sqljs').read_text(encoding='utf-8').replace('*/', '* /')
sqljs = (VEN / 'sql-wasm.js').read_text(encoding='utf-8')
assert '</script' not in sqljs.lower()
wasm = base64.b64encode((VEN / 'sql-wasm.wasm').read_bytes()).decode('ascii')
(ROOT / 'part9s.js').write_text(
    '\n/* ===== sql.js 1.17.0 (SQLite em WebAssembly) embutido pelo build.py a partir de vendor/ (não editar aqui) =====\n'
    + lic + '\n*/\n' + sqljs + '\nconst SQL_WASM_B64 = "' + wasm + '";\n', encoding='utf-8')

order = ['part1.html', 'part2.html', 'part2b.html', 'part2c.html', 'part2d.html', 'part2e.html', 'part3.js', 'part4.js', 'part5.js', 'part6.js', 'part7.js', 'part8.js', 'part9k.js', 'part9a.js', 'part9av.js', 'part9v.js', 'part9u.js', 'part9s.js', 'part9d.js', 'part9m.js', 'part9g.js', 'part9l0.js', 'part9j.js','part9r.js', 'part9.js']
out = ROOT.parent / 'index.html'
import re
def soften(css):
    w={'900':'600','800':'600','700':'600','600':'500'}
    css=re.sub(r'(font-weight:\s*)(900|800|700|600)\b',lambda m:m[1]+w[m[2]],css)
    return re.sub(r'(\bfont:\s*)(900|800|700|600)\b',lambda m:m[1]+w[m[2]],css)
def part(f):
    s=(ROOT / f).read_text(encoding='utf-8')
    return re.sub(r'<style>.*?</style>',lambda m:soften(m[0]),s,flags=re.S) if f.endswith('.html') else s
out.write_text(''.join(part(f) for f in order), encoding='utf-8')
print(out, out.stat().st_size, 'bytes ·', len(files), 'arquivos do kit embutidos')
