# Portfolio de Jaime Amaya

Web personal con proyectos web, diseño gráfico, fotografía y vídeo. HTML, CSS y JavaScript, sin paso de compilación.

## Estructura

- `index.html`: contenido de la página
- `css/styles.css`: estilos, ordenados por sección
- `js/main.js`: nombre interactivo, índice de proyectos, franjas apiladas, galería y botones
- `img/`: imágenes en WebP

## Webs en directo

Los proyectos no usan capturas: cada hueco con `data-live` carga la web real.

- Máximo Parra, LT Impulsa y Plana se cargan desde su dirección publicada.
- NextRun, Buenos Aires Trap, Albacete y 404s to Mars tienen una copia ligera en `proyectos/`, así funcionan sin activar GitHub Pages en sus repositorios.

El scroll suave usa [Lenis](https://github.com/darkroomengineering/lenis) (licencia MIT), incluida en `js/vendor/`.

## Verla en local

Abre `index.html` en el navegador, o usa Live Server en Visual Studio Code.

## Publicarla con GitHub Pages

1. Sube estos archivos a la raíz del repositorio, con `index.html` fuera de cualquier carpeta.
2. En el repositorio, entra en Settings y luego en Pages.
3. En Source elige "Deploy from a branch", la rama `main` y la carpeta `/ (root)`. Guarda.

## Cambiar la foto de portada

Sustituye `img/retrato.webp` por otra imagen con el mismo nombre. El fondo de la portada es negro, así que funciona mejor una foto con fondo oscuro.
