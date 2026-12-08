# Chignahuapan · Pueblo Mágico

Página web informativa e independiente sobre **Chignahuapan, Puebla**: su laguna, el kiosco
mudéjar, la Basílica, las aguas termales, el Salto de Quetzalapan y, por supuesto, sus
talleres de esferas navideñas.

> Hecha con HTML, CSS y JavaScript puro. Sin frameworks, sin pasos de compilación:
> editas, guardas y recargas.

---

## Cómo abrirla y verla en VS Code

### 1. Abrir la carpeta del proyecto
```bash
code /home/jonaspm/chignahuapan-web
```
(o en VS Code: `Archivo → Abrir carpeta…` y elige `chignahuapan-web`).

### 2. Ver la página (dos opciones)

**Opción A — solo abrir el archivo (más simple):**
1. En el explorador de VS Code, haz clic derecho sobre `index.html`.
2. Elige **“Open with Live Server”** (se instala automáticamente al confirmar la
   extensión recomendada) o **“Reveal in File Explorer”** y abre `index.html` con
   doble clic (Firefox/Chrome).

**Opción B — servidor local (recomendado):**
VS Code te sugerirá instalar la extensión **Live Server** al abrir la carpeta
(está en `.vscode/extensions.json`). Una vez instalada:
1. Abre `index.html`.
2. Presiona el botón **“Go Live”** de la barra inferior.
3. Se abre en `http://127.0.0.1:5500` y los cambios se recargan solos al guardar.

> También puedes usar cualquier servidor, por ejemplo:
> `python3 -m http.server 8000` dentro de la carpeta y luego visitar
> `http://localhost:8000`.

---

## Estructura del proyecto

```
chignahuapan-web/
├── index.html          ← TODO el texto y la estructura de la página
├── css/
│   └── estilos.css     ← colores, tipografías, tamaños y animaciones
├── js/
│   └── app.js          ← carrusel, filtros, modal, taller de esferas, rutas, galería…
├── img/                ← todas las fotografías (y favicon.svg)
│   └── _candidatas/    ← recortes intermedios; puedes borrar esta carpeta
├── README.md           ← este archivo
└── CREDITOS.md         ← autores y licencias de las fotografías
```

---

## Guía rápida de edición

### Cambiar un texto
1. Abre `index.html` y busca la frase con `Ctrl + F` (ej. “laguna”).
2. Edita el texto y guarda (`Ctrl + S`). Eso es todo.

### Cambiar una imagen
1. Pon tu foto en la carpeta `img/`.
2. En `index.html` busca la etiqueta `<img>` que quieras reemplazar y cambia el `src`.
   Ejemplo:
   ```html
   <img src="img/atractivo-laguna.jpg" alt="...">
   ```
   →
   ```html
   <img src="img/mi-foto-nueva.jpg" alt="...">
   ```
   - **Consejo:** para que todo se vea bien, usa fotos horizontales de
     mínimo **1600 px de ancho** en las tarjetas y verticales (retrato) en las
     fotos principales de las secciones “Descubre”, “Esferas” y “Festival”.
3. Guarda y recarga. Si la imagen es muy pesada, redúcela antes (recomendado:
   menor a 400–500 KB).

### Cambiar los colores
Todo el tema vive en las variables de `css/estilos.css`, al inicio del archivo:
```css
:root {
  --forest-deep: #061c16;   /* verde casi negro (fondo) */
  --forest: #0b2b22;        /* verde bosque principal */
  --cream: #f7f2e7;         /* fondo claro */
  --gold: #c58a2a;          /* dorado */
  --terracotta: #b85c3e;    /* acento terracota */
  --wine: #7b2430;          /* vino (festival) */
  ...
}
```
Cambia un valor hexadecimal, guarda y la página completa se actualiza.

### Cambiar las fuentes
Están cargadas desde Google Fonts en el `<head>` de `index.html`
(Fraunces + Manrope). Para usar otras, cambia la línea del enlace de Google
Fonts y las variables `--serif` / `--sans` de `css/estilos.css`.

---

## Secciones y piezas interactivas

| Sección | Qué contiene |
|---|---|
| Portada (hero) | Carrusel de 3 fotos, sello giratorio, datos rápidos |
| Descubre | Historia breve + collage de fotos |
| Atractivos | 6 tarjetas con **filtros** y **ventana emergente** de detalles |
| Esferas | Proceso en 4 pasos + taller virtual |
| Festival | Festival de la Luz y la Vida + calendario de fiestas |
| Diseña tu esfera | **Canvas interactivo**: forma, color, acabado, patrón, diamantina y dedicatoria; se **descarga en PNG** |
| Sabores | Carrusel arrastrable de platillos |
| Planifica | Generador de **rutas por días y estilo** con botón **Copiar** |
| Información | Cómo llegar, clima, tips y mapa |
| Galería | Mosaico de 8 fotos con **lightbox** (teclado ← → y swipe) |

### Datos de los atractivos y rutas (si quieres editarlos)
- Detalles de las tarjetas (modal): objeto `attractions` en `js/app.js`.
- Rutas del planificador: objeto `PLANS` en `js/app.js`.

---

## Atajos útiles de VS Code
- `Ctrl + S` guardar · `Ctrl + F` buscar · `Ctrl + H` reemplazar
- `Alt + flechas` mover líneas · `Ctrl + Shift + P` paleta de comandos
- `Ctrl + B` mostrar/ocultar el explorador

## Nota legal
Sitio informativo **independiente**: no es el sitio oficial del municipio ni de la
Secretaría de Turismo. Los teléfonos y redes oficiales no se publican aquí para evitar
datos desactualizados. Las fotografías son de Wikimedia Commons; consulta
`CREDITOS.md` para autores y licencias.
