#!/usr/bin/env python3
"""Собирает проект в один HTML-файл (удобно отправить человеку или скинуть на флешку).
Запуск из папки проекта:  python3 tools/build_onefile.py
Результат: dist/English-2500-onefile.html"""
import re, pathlib
root = pathlib.Path(__file__).resolve().parent.parent
html = (root / 'index.html').read_text(encoding='utf-8')
html = html.replace('<link rel="stylesheet" href="css/style.css">',
                    '<style>\n' + (root / 'css/style.css').read_text(encoding='utf-8') + '\n</style>')
def inline(m):
    return '<script>\n' + (root / m.group(1)).read_text(encoding='utf-8') + '\n</script>'
html = html.replace('<link rel="icon" href="favicon.svg" type="image/svg+xml">', '<link rel="icon" href="data:image/svg+xml,' + (root / 'favicon.svg').read_text(encoding='utf-8').strip().replace('#', '%23').replace('"', "'") + '">')
html = re.sub(r'<script src="([^"]+)"></script>', inline, html)
(root / 'dist').mkdir(exist_ok=True)
out = root / 'dist' / 'English-2500-onefile.html'
out.write_text(html, encoding='utf-8')
print('Готово:', out, round(out.stat().st_size / 1024), 'КБ')
