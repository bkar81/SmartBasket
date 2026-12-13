"""Build Smart Basket: joins the source files into one self-contained index.html.
Usage: python build.py   (writes ../index.html next to this folder's parent)"""
import base64, json, os
HERE = os.path.dirname(os.path.abspath(__file__))
OUT = os.path.join(HERE, '..', 'index.html')
rd = lambda n: open(os.path.join(HERE, n), encoding='utf-8').read()
b64 = lambda n: base64.b64encode(open(os.path.join(HERE, n), 'rb').read()).decode()
fonts = [('SB Font1', 'fonts/BKHand-Bold.woff2', 'block', ''), ('SB Font2', 'fonts/BKHandCompact-Bold.woff2', 'block', ''),
         ('SB Tamil', 'fonts/noto-tamil-600.woff2', 'swap', 'U+0B80-0BFF,U+200C-200D,U+25CC'),
         ('SB Devanagari', 'fonts/noto-devanagari-600.woff2', 'swap', 'U+0900-097F,U+1CD0-1CFF,U+A8E0-A8FF,U+200C-200D,U+25CC')]
font_css = '\n'.join(f'@font-face{{font-family:"{f}";src:url(data:font/woff2;base64,{b64(p)}) format("woff2");font-display:{d}{";unicode-range:"+r if r else ""}}}' for f, p, d, r in fonts)
cat = json.load(open(os.path.join(HERE, 'catalog.json'), encoding='utf-8'))
data = ('window.SB_CATEGORIES=' + json.dumps(cat['cats'], ensure_ascii=False) + ';\n'
        'window.SB_CATALOG=' + json.dumps(cat['items'], ensure_ascii=False, separators=(',', ':')) + ';\n'
        'window.SB_LOGO="data:image/webp;base64,' + b64('logo.webp') + '";\n')
html = f'''<!doctype html>
<html lang="en" data-theme="dark">
<head>
<meta charset="utf-8">
<meta name="viewport" id="vp" content="width=device-width,initial-scale=1,maximum-scale=1,user-scalable=no,viewport-fit=cover">
<title>Smart Basket™ — Your Shopping Companion</title>
<meta name="description" content="Smart Basket™ — Your Shopping Companion by B.Y.K. Free, private, offline shopping lists and vendor bills for fruits and vegetables.">
<link rel="manifest" href="manifest.json">
<link rel="icon" type="image/png" href="icon-192.png">
<link rel="apple-touch-icon" href="apple-touch-icon.png">
<meta name="apple-mobile-web-app-capable" content="yes">
<meta name="mobile-web-app-capable" content="yes">
<style>
/* Fonts: BKHand Bold (Font 1) and BKHand Compact Bold (Font 2) by B.Y.K; Noto Sans Tamil and Devanagari, SIL Open Font License 1.1 */
{font_css}
{rd('style.css')}
</style>
</head>
<body>
<div class="app" id="app"></div>
<nav class="nav" id="nav" aria-label="Main"></nav>
<div id="layer"></div>
<script>
/* Smart Basket catalogue: 119 items, names in English, Tamil, Thanglish, Hindi and Hinglish, pictures embedded as WebP */
{data}</script>
<script>
{rd('export.js')}
</script>
<script>
{rd('app.js')}
</script>
</body>
</html>
'''
open(OUT, 'w', encoding='utf-8').write(html)
print('index.html', round(os.path.getsize(OUT) / 1024), 'KB')
