# Web de Rampio (rampio.me)

Sitio estático: HTML, CSS y JS sin dependencias ni paso de compilación obligatorio.

## Páginas

| Ruta | Contenido |
|---|---|
| `/` | Hero, cifras del art. 22, problema frente a solución, galería Móvil/Ordenador, servicio tipo, para quién, pruebas |
| `/como-funciona/` | El flujo en 7 pasos, con capturas reales, y la sección de pruebas y seguridad |
| `/empresas/` | Panel web de empresa con pestañas (Resumen, Servicios, Cobros, Almacenes, Conductores) |
| `/calculadora/` | Calculadora interactiva del art. 22 (misma regla que `app/server/lib/calc.js`) |
| `/preguntas/` | Preguntas frecuentes con filtro y formulario de contacto (`#contacto`) |
| `/404.html` | Página de error |

## Editar

- Los textos están en `_src/paginas/*.html`. La cabecera, el pie y el `<head>` son comunes y están en `_src/build.py`.
- Después de editar, regenera con: `python _src/build.py` (desde esta carpeta).
- Estilos: `css/site.css` (los colores y la tipografía son los tokens de la app). Comportamiento: `js/site.js`.
- El correo de contacto se cambia en un solo sitio: la constante `CONTACTO` de `js/site.js`.

## Probar en local

```
python -m http.server 8090
```
y abre http://127.0.0.1:8090 (los enlaces son absolutos desde la raíz, así que abrir el HTML con doble clic no funciona bien).

## Publicar

Sube todo **excepto** `_src/` y este `README.md` a la raíz del alojamiento de rampio.me.
Incluye `sitemap.xml` y `robots.txt`, y configura `404.html` como página de error si el alojamiento lo permite.

## Capturas

`img/m/` (móvil, 390×844 a 2×) e `img/d/` (escritorio, 1440×900 a 1,5×) se tomaron de la app real
(`app/`) con datos de demostración, sobre una copia de `data/`.
