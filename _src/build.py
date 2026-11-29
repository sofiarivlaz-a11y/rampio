"""Genera la web de Rampio: inserta cabecera, pie y <head> comunes en cada página.

Uso:  python _src/build.py      (desde la carpeta web)
Las páginas fuente están en _src/paginas/*.html. La salida va a la raíz de web/.
"""
import pathlib, re

RAIZ = pathlib.Path(__file__).resolve().parent.parent
SRC = RAIZ / '_src' / 'paginas'
DOMINIO = 'https://rampio.me'

# (fuente, salida, ruta pública, clave de menú)
PAGINAS = [
    ('index.html', 'index.html', '/', 'inicio'),
    ('como-funciona.html', 'como-funciona/index.html', '/como-funciona/', 'como'),
    ('empresas.html', 'empresas/index.html', '/empresas/', 'empresas'),
    ('calculadora.html', 'calculadora/index.html', '/calculadora/', 'calc'),
    ('preguntas.html', 'preguntas/index.html', '/preguntas/', 'faq'),
    ('404.html', '404.html', '/404.html', ''),
]
MENU = [('inicio', '/', 'Inicio'), ('como', '/como-funciona/', 'Cómo funciona'), ('empresas', '/empresas/', 'Para empresas'),
        ('calc', '/calculadora/', 'Calculadora'), ('faq', '/preguntas/', 'Preguntas')]

ICONO = '''<svg viewBox="0 0 64 64" aria-hidden="true"><rect width="64" height="64" rx="10" fill="#0B1220"/><path d="M20 13H44V40H20Z" fill="none" stroke="#FFFFFF" stroke-width="3.2" stroke-linejoin="round"/><path d="M20 13L10 10V42L20 40M44 13L54 10V42L44 40" fill="#FFFFFF" fill-opacity="0.2" stroke="#FFFFFF" stroke-width="3.2" stroke-linejoin="round"/><rect x="30" y="26" width="10" height="10" fill="#5B8CF0"/><path d="M20 45H44" stroke="#FFFFFF" stroke-width="3.2" stroke-linecap="round"/><rect x="20" y="47.5" width="7" height="6.5" rx="1" fill="#FFFFFF"/><rect x="37" y="47.5" width="7" height="6.5" rx="1" fill="#FFFFFF"/></svg>'''
ICONO_CLARO = ICONO.replace('fill="#0B1220"', 'fill="#FFFFFF"', 1).replace('stroke="#FFFFFF"', 'stroke="#0B1220"').replace('fill="#FFFFFF" fill-opacity', 'fill="#0B1220" fill-opacity').replace('rx="1" fill="#FFFFFF"', 'rx="1" fill="#0B1220"').replace('#5B8CF0', '#1D5BD8')


def head(titulo, desc, ruta):
    return f'''<!doctype html>
<html lang="es">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>{titulo}</title>
<meta name="description" content="{desc}">
<link rel="canonical" href="{DOMINIO}{ruta}">
<meta name="theme-color" content="#0B1220">
<meta property="og:type" content="website">
<meta property="og:site_name" content="Rampio">
<meta property="og:locale" content="es_ES">
<meta property="og:title" content="{titulo}">
<meta property="og:description" content="{desc}">
<meta property="og:url" content="{DOMINIO}{ruta}">
<meta property="og:image" content="{DOMINIO}/img/og.png">
<meta name="twitter:card" content="summary_large_image">
<link rel="icon" href="/img/logo/Rampio-icono-app-oscuro.svg" type="image/svg+xml">
<link rel="apple-touch-icon" href="/img/apple-touch-icon.png">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=DM+Sans:opsz,wght@9..40,400;9..40,500;9..40,600;9..40,700&amp;family=JetBrains+Mono:wght@400;500&amp;display=swap">
<link rel="stylesheet" href="/css/site.css">
<script src="/js/site.js" defer></script>
</head>
<body>
<a class="skip" href="#main">Saltar al contenido</a>'''


def cabecera(clave):
    actual = ' aria-current="page"'
    enlaces = ''.join(
        f'<a href="{href}"{actual if k == clave else ""}>{txt}</a>' for k, href, txt in MENU)
    return f'''
<header class="site-header">
  <div class="wrap">
    <a class="brand" href="/" aria-label="Rampio, inicio">{ICONO}<span>Rampio</span></a>
    <nav class="nav" id="menu" aria-label="Principal">{enlaces}<a class="btn btn-primary" href="/preguntas/#contacto">Solicitar acceso</a></nav>
    <a class="btn btn-primary header-cta" href="/preguntas/#contacto">Solicitar acceso</a>
    <button class="menu-btn" type="button" aria-label="Menú" aria-controls="menu" aria-expanded="false"><span></span></button>
  </div>
</header>'''


PIE = f'''
<footer class="site-footer">
  <div class="wrap">
    <div class="foot-grid">
      <div>
        <a class="brand" href="/" aria-label="Rampio, inicio">{ICONO_CLARO}<span>Rampio</span></a>
        <p style="margin:18px 0 0;max-width:320px">Registro verificable de esperas en muelle e indemnización por paralización (art. 22 de la Ley 15/2009).</p>
      </div>
      <div><h4>Producto</h4><ul><li><a href="/como-funciona/">Cómo funciona</a></li><li><a href="/como-funciona/#mapa">Mapa de almacenes</a></li><li><a href="/como-funciona/#pruebas">Pruebas y seguridad</a></li><li><a href="/calculadora/">Calculadora</a></li></ul></div>
      <div><h4>Para quién</h4><ul><li><a href="/#para-quien">Autónomos</a></li><li><a href="/#para-quien">Conductores asalariados</a></li><li><a href="/empresas/">Empresas de transporte</a></li></ul></div>
      <div><h4>Ayuda</h4><ul><li><a href="/preguntas/">Preguntas frecuentes</a></li><li><a href="/preguntas/#contacto">Contacto</a></li><li><a data-mail href="#"></a></li></ul></div>
    </div>
    <div class="foot-bottom"><span>© <span data-year>2026</span> Rampio</span><span>Las cifras son estimaciones; la aplicación de la norma a cada caso concreto debe revisarla un profesional.</span></div>
  </div>
</footer>
</body>
</html>
'''


def construir():
    urls = []
    for fuente, salida, ruta, clave in PAGINAS:
        txt = (SRC / fuente).read_text(encoding='utf-8')
        m = re.match(r'<!--\s*titulo:\s*(.*?)\s*\|\s*descripcion:\s*(.*?)\s*-->\s*', txt, re.S)
        titulo, desc = m.group(1), m.group(2)
        cuerpo = txt[m.end():]
        html = head(titulo, desc, ruta) + cabecera(clave) + '\n<main id="main">\n' + cuerpo.strip() + '\n</main>' + PIE
        # Rutas relativas: así la web funciona igual en la raíz de rampio.me que en
        # una subcarpeta (GitHub Pages publica los proyectos en usuario.github.io/rampio/).
        pre = '../' * salida.count('/')
        html = re.sub(r'((?:href|src|data-src)=")/(?!/)', lambda m: m.group(1) + (pre or ''), html)
        html = html.replace('href=""', 'href="./"').replace('href="#', 'href="#')
        destino = RAIZ / salida
        destino.parent.mkdir(parents=True, exist_ok=True)
        destino.write_text(html, encoding='utf-8')
        if fuente != '404.html':
            urls.append(ruta)
        print('ok', salida)
    (RAIZ / 'sitemap.xml').write_text(
        '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n'
        + ''.join(f'  <url><loc>{DOMINIO}{u}</loc></url>\n' for u in urls) + '</urlset>\n', encoding='utf-8')
    (RAIZ / 'robots.txt').write_text(f'User-agent: *\nAllow: /\n\nSitemap: {DOMINIO}/sitemap.xml\n', encoding='utf-8')


if __name__ == '__main__':
    construir()
