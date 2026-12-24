"""Valida estrutura e referências do kit; não valida regras nem Foundry."""
from pathlib import Path
import json, re
root = Path(__file__).resolve().parents[1]
required = ['README.md','COMECE-AQUI.md','AGENTS.md','STATUS.md','CHANGELOG.md','docs/PROJECT.md','docs/ARCHITECTURE.md','docs/RULEBOOK.md','docs/DATA-SCHEMA.md','docs/RULE-ELEMENTS.md','docs/COMBAT-WORKFLOW.md','docs/ADVANCEMENT.md','docs/CONTENT-GUIDE.md','docs/DESIGN-SYSTEM.md','docs/FEATURES.md','docs/TESTING.md','docs/ROADMAP.md','docs/DECISIONS.md','docs/AI-WORKFLOW.md','docs/REFERENCES.md','sources/inventory.json','content/rules-catalog.json','tests/rule-vectors.json']
for path in required:
    assert (root/path).is_file(), f"Ausente: {path}"
loaded = {p.relative_to(root).as_posix():json.loads(p.read_text(encoding='utf-8')) for p in root.rglob('*.json')}
books = {b['bookId']:b for b in loaded['sources/inventory.json']['books']}
assert len(books)==3
for b in books.values():
    assert re.fullmatch(r'[0-9a-f]{64}',b['sha256'])
rules = loaded['content/rules-catalog.json']['rules']
ids = {r['id'] for r in rules}
assert len(rules)==len(ids), 'IDs duplicados'
for r in rules:
    src=r['source']; assert src['bookId'] in books
    assert src['revision']==books[src['bookId']]['revision']
    assert 1<=src['printedPage']<=books[src['bookId']]['pageCount']
    if 'pdfPage' in src: assert 1<=src['pdfPage']<=books[src['bookId']]['pageCount']
    assert r['id'] in (root/'docs/RULEBOOK.md').read_text(encoding='utf-8')
vs=loaded['tests/rule-vectors.json']
all_vectors=vs['executable']+vs['future']
assert len({v['id'] for v in all_vectors})==len(all_vectors)
for v in all_vectors:
    assert v['ruleRef'] is None or v['ruleRef'] in ids, v['id']
for path,d in loaded.items():
    if path.startswith('content/examples/'):
        assert d['format']=='proposed-not-executable' and d['automationStatus']!='supported'
        for ref in d.get('ruleRefs',[]): assert ref in ids
assert not list(root.rglob('*.pdf')), 'Livros não podem estar no kit'
print(f"OK: {len(required)} arquivos essenciais; {len(loaded)} JSON válidos; {len(rules)} regras catalogadas; {len(vs['executable'])} vetores de protótipo; {len(vs['future'])} casos futuros.")
