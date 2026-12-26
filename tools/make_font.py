"""Собирает css/chertog.woff2 из глифов js/font.js (1 пиксель = 0.1em) и пишет css/font.css."""
import re, base64, io, pathlib
from fontTools.fontBuilder import FontBuilder
from fontTools.pens.ttGlyphPen import TTGlyphPen
root = pathlib.Path(__file__).resolve().parent.parent
src = re.search(r'FONT_SRC = `(.*?)`', (root / 'js/font.js').read_text(), re.S).group(1).strip()
U, BASE = 100, 9   # базовая линия под девятой строкой (отступ 2 + 7 строк)
glyphs, cmap, adv = {}, {}, {}
def draw(rows, top):
    pen = TTGlyphPen(None)
    for j, r in enumerate(rows):
        for m in re.finditer('#+', r):
            x0, x1, y1 = m.start() * U, m.end() * U, (BASE - top - j) * U; y0 = y1 - U
            pen.moveTo((x0, y0)); pen.lineTo((x0, y1)); pen.lineTo((x1, y1)); pen.lineTo((x1, y0)); pen.closePath()
    return pen.glyph()
glyphs['.notdef'] = draw(['###', '#.#', '#.#', '###'], 5); adv['.notdef'] = 4 * U
glyphs['space'] = draw([], 0); adv['space'] = 3 * U; cmap[32] = 'space'; cmap[160] = 'space'
for block in re.split(r'\n\s*\n', src):
    lines = block.split('\n'); head = lines[0].split(' '); rows = [l.split(' ') for l in lines[1:]]
    for i, ch in enumerate(head[1:]):
        g = [r[i] for r in rows]; n = 'u%04X' % ord(ch)
        glyphs[n] = draw(g, int(head[0])); adv[n] = (max(map(len, g)) + 1) * U; cmap[ord(ch)] = n
fb = FontBuilder(10 * U, isTTF=True); order = list(glyphs)
fb.setupGlyphOrder(order); fb.setupCharacterMap(cmap); fb.setupGlyf(glyphs)
fb.setupHorizontalMetrics({n: (adv[n], 0) for n in order}); fb.setupHorizontalHeader(ascent=900, descent=-300)
fb.setupNameTable({'familyName': 'Chertog', 'styleName': 'Regular'}); fb.setupOS2(sTypoAscender=900, sTypoDescender=-300, usWinAscent=900, usWinDescent=300); fb.setupPost()
fb.font.flavor = 'woff2'; out = io.BytesIO(); fb.save(out)
(root / 'css').mkdir(exist_ok=True)
(root / 'css/font.css').write_text("/* Сгенерировано tools/make_font.py */\n@font-face{font-family:Chertog;font-display:block;src:url(chertog.woff2) format('woff2'),url(data:font/woff2;base64,%s) format('woff2')}\n" % base64.b64encode(out.getvalue()).decode())
(root / 'css/chertog.woff2').write_bytes(out.getvalue())
print(len(order), 'глифов,', len(out.getvalue()), 'байт')
