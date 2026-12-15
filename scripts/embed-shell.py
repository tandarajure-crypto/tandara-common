"""Run before publishing: python3 tandara-common/scripts/embed-shell.py Tandara PRIVAT"""
import re
import sys
from pathlib import Path

common = Path(__file__).resolve().parents[1]
template = (common / 'templates/site-shell.html').read_text(encoding='utf-8')
markup = re.search(r'<template id="tandara-site-shell">.*?</template>', template, re.S)[0]
markup = re.sub(r'>\s+<', '><', markup)
markup = re.sub(r'\n\s*', ' ', markup)
block = '<!-- shared-menu -->' + markup + '<!-- /shared-menu -->'
for site in sys.argv[1:]:
    for path in Path(site).glob('*.html'):
        source = path.read_bytes().decode()
        if 'js/site-shell.js' not in source:
            continue
        if '<!-- shared-menu -->' in source:
            result = re.sub(r'<!-- shared-menu -->.*?<!-- /shared-menu -->', lambda _: block, source, count=1, flags=re.S)
        else:
            result = re.sub(r'<body\b[^>]*>', lambda m: m[0] + '\n' + block, source, count=1, flags=re.I)
        assert result.count(block) == 1, path
        if result != source:
            path.write_bytes(result.encode())
