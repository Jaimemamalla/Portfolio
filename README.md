# Portfolio de Jaime Amaya

Web personal con proyectos web, diseño gráfico, fotografía y vídeo. HTML, CSS y JavaScript, sin paso de compilación.

## Estructura

- `index.html`: contenido de la página
- `css/styles.css`: estilos, ordenados por sección
- `js/main.js`: nombre interactivo, índice de proyectos, franjas apiladas, galería y botones
- `img/`: imágenes en WebP

## Previews de las webs

Cada hueco con `data-play` es una grabación de la web real recorriéndose. Está en `video/web-nombre.mp4` y su primer fotograma en `img/vista-nombre.webp`. Solo se reproduce la que se ve en pantalla. El botón "Ver la web" abre la publicada.

NextRun, Buenos Aires Trap, Albacete y 404s to Mars tienen una copia en `proyectos/`, así se abren sin activar GitHub Pages en sus repositorios.

## Fotos y vídeos

Las fotos están en `img/foto-nombre.webp`. Los vídeos se reproducen desde Adobe Portfolio y YouTube, así que tienen que seguir publicados allí.

El scroll suave usa [Lenis](https://github.com/darkroomengineering/lenis) (licencia MIT), incluida en `js/vendor/`.

## Verla en local

Abre `index.html` en el navegador, o usa Live Server en Visual Studio Code.

## Publicarla con GitHub Pages

1. Sube estos archivos a la raíz del repositorio, con `index.html` fuera de cualquier carpeta.
2. En el repositorio, entra en Settings y luego en Pages.
3. En Source elige "Deploy from a branch", la rama `main` y la carpeta `/ (root)`. Guarda.

## Cambiar la foto de portada

Sustituye `img/retrato.webp` por otra imagen con el mismo nombre. La portada es blanca, así que la foto necesita el fondo blanco puro.
