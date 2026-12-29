# Portfolio de Jaime Amaya

Web personal con proyectos web, diseño gráfico, 3D, fotografía y vídeo. HTML, Tailwind CSS 4 y JavaScript.

## Estructura

- `index.html`: contenido, con las clases de Tailwind
- `css/tailwind.css`: colores, tipografías, botones y animaciones. Este es el que se edita
- `css/styles.css`: lo genera Tailwind. No se toca a mano
- `js/main.js`: nombre interactivo, índice, franjas, visor, menús y botones
- `proyectos/t-hub.html`, `maximo-parra.html` y `tfg.html`: páginas con el proceso de cada proyecto
- `en/`: la misma web en inglés, con sus tres páginas de proceso. Usa los mismos estilos, imágenes y JavaScript
- `js/proyecto.js`: movimiento de esas tres páginas
- `cv-jaime-amaya.pdf` y `cv-jaime-amaya-en.pdf`: CV en español y en inglés, que se abre desde los botones. Para cambiarlo, sustitúyelo con el mismo nombre
- `img/`, `video/`, `fonts/`: imágenes, vídeos y tipografías

## Editar los estilos

Hace falta [Node.js](https://nodejs.org).

1. `npm install`, solo la primera vez.
2. `npm run dev` y déjalo abierto mientras trabajas con Live Server. Cada vez que guardas, actualiza `css/styles.css`.

Puntos de corte: `md` desde 761 px, `lg` desde 861 px y `xl` desde 901 px. `max-md`, `max-lg` y `max-xl` son lo contrario.

Los colores tienen el nombre de cada proyecto (`bg-tessera`, `text-tessera-ink`) y `gut` es el margen lateral de la web (`px-gut`).

## Cambiar un texto

Cada idioma tiene su propio archivo. Si cambias algo en `index.html` o en `proyectos/`, cámbialo también en el mismo archivo dentro de `en/`.

## Previews de las webs

Cada hueco con `data-play` es una grabación de la web real recorriéndose. Está en `video/web-nombre.mp4` y su primer fotograma en `img/vista-nombre.webp`. Solo se reproduce la que se ve en pantalla. El botón "Ver la web" abre la publicada.

NextRun, Buenos Aires Trap, Albacete y 404s to Mars tienen una copia en `proyectos/`, así se abren sin activar GitHub Pages en sus repositorios.

## Fotos y vídeos

Las fotos están en `img/foto-nombre.webp`. Los vídeos se reproducen desde Adobe Portfolio y YouTube, así que tienen que seguir publicados allí.

El scroll suave usa [Lenis](https://github.com/darkroomengineering/lenis) (licencia MIT), incluida en `js/vendor/`. Los iconos de LinkedIn y GitHub son de [Font Awesome Free](https://fontawesome.com/license/free) (CC BY 4.0).

## Verla en local

Abre `index.html` en el navegador, o usa Live Server en Visual Studio Code.

## Publicarla con GitHub Pages

1. Sube estos archivos a la raíz del repositorio, con `index.html` fuera de cualquier carpeta.
2. En el repositorio, entra en Settings y luego en Pages.
3. En Source elige "Deploy from a branch", la rama `main` y la carpeta `/ (root)`. Guarda.

## Dominio propio

1. Compra el dominio y, en Settings, Pages, escríbelo en Custom domain.
2. En la web donde lo compraste, crea los registros DNS que indica GitHub.
3. Cuando funcione, activa Enforce HTTPS y cambia `https://jaimemamalla.github.io/Portfolio/` por el dominio nuevo en la cabecera de `index.html`, de las páginas de `proyectos/` y de las de `en/`.

## Cambiar la foto de portada

Sustituye `img/retrato.webp` por otra imagen con el mismo nombre. La portada es blanca, así que la foto necesita el fondo blanco puro.
