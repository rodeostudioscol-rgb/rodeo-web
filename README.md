# RODEO — Memoria que se viste

Sitio estático (HTML + CSS + JS, sin dependencias ni paso de compilación) de la marca RODEO.

## Estructura

```
index.html                 Estructura y contenido de la página
assets/
├── css/
│   └── styles.css         Todos los estilos (tokens en :root, secciones numeradas)
├── js/
│   ├── js-flag.js         Añade la clase "js" a <html> antes del primer pintado (evita parpadeos)
│   └── main.js            Revelado al scroll, lookbook, tarjeta de producto, tarjetas móviles,
│                          menú móvil y validación del formulario
└── img/
    ├── hero-banner.jpg            Banner principal (1584×672)
    ├── product-jaime-garzon.jpg   Foto de producto 1 (640×640)  → clase .img-g2
    ├── product-pato-corbata.jpg   Foto de producto 2 (640×640)  → clase .img-g3
    ├── jaime-garzon.webp          Retrato de la tarjeta "Íconos" → clase .img-jaime
    ├── icon-rodeo.png             Ícono del logo (tinta negra, se invierte a blanco por CSS)
    └── look-01.webp … look-06.webp  Lookbook (720×960)
```

Todas las rutas son **relativas**, así que funciona igual en la raíz de un dominio, en una
subcarpeta (p. ej. GitHub Pages `usuario.github.io/repo/`) o abriendo `index.html` directamente.

## Probar en local

```bash
python3 -m http.server 8000     # y abrir http://localhost:8000
# (también funciona abriendo index.html con doble clic)
```

## Cómo editar

| Quiero…                         | Dónde |
|---------------------------------|-------|
| Cambiar precio/nombre de una prenda | `index.html`, sección `#drops` (`.name` y `.price`) |
| Cambiar la foto de un producto  | Reemplazar el archivo en `assets/img/` conservando nombre y tamaño |
| Añadir una foto al lookbook     | Copiar un `<figure class="look">` en `#lookTrack` y añadir `look-07.webp` (contador y flechas se ajustan solos) |
| Añadir un producto al drop      | En `styles.css` crear `.img-gN { background-image: url(../img/…) }` y copiar un bloque `<a class="product">` |
| Cambiar colores / tipografías   | Tokens en `:root` al inicio de `assets/css/styles.css` |

## Pendientes antes de publicar (ya señalados en comentarios de `index.html`)

- **Dominio real:** descomentar y completar `canonical`, `og:url`, `og:image` (1200×630) y `favicon`.
- **Formulario de contacto:** hoy valida en cliente pero **no envía nada** (marcado con `TODO producción`).
  Conectarlo a un servicio/backend y volver a validar en el servidor.
- **Enlaces de compra / VIP:** los botones "Comprar", "Quiero acceso VIP" y los de producto apuntan a `#contacto`.
- **Redes sociales:** los enlaces del footer son `#`. Si abren en pestaña nueva, usar `target="_blank" rel="noopener noreferrer"`.
- **Cita de Jaime Garzón** (`.pull`): verificar que sea textual y citar la fuente, o eliminarla.

## Cabeceras recomendadas en el servidor

Probada con este sitio (sin violaciones en consola). Se envía como cabecera HTTP, no como `<meta>`
(`frame-ancestors` solo funciona como cabecera):

```
Content-Security-Policy: default-src 'none'; script-src 'self'; style-src 'self' https://fonts.googleapis.com; font-src https://fonts.gstatic.com; img-src 'self' data:; connect-src 'self'; form-action 'self'; base-uri 'none'; frame-ancestors 'none'
X-Content-Type-Options: nosniff
Referrer-Policy: strict-origin-when-cross-origin
```

Caché sugerida: `assets/img/*` con `Cache-Control: public, max-age=31536000, immutable`
(si se reemplaza una imagen, cambiarle el nombre); `css/js` con revalidación o nombres versionados.
