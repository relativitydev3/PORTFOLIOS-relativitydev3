# Johan Rojas · Desarrollador full stack

Portafolio interactivo de Johan Andrés Rojas Naranjo, Medellín, Colombia. La cámara gira para presentar el stack. La experiencia, los proyectos freelance y el contacto siguen en orden de lectura.

![Portada del portafolio](docs/recorrido/1440-inicio.png)

## Ejecutar en local

Se probó con Node.js 24.20.0 y npm 11.4.2 en Windows. El GLB y la vista previa están incluidos. No se necesita instalar Blender ni Godot para ejecutar el sitio.

```powershell
npm ci
npm run dev
```

Abre [localhost:5173](http://localhost:5173/). El portafolio funciona sin credenciales. En [Proyectos](http://localhost:5173/#proyectos) aparecen seis sitios freelance, el análisis de mercados con IA y Menova como producto propio. La cabecera y [Hablemos](http://localhost:5173/#contacto) permiten descargar el CV.

Para generar y servir la versión de producción, detén Vite o usa otra terminal.

```powershell
npm run typecheck
npm run lint
npm test
npm run build
npm run preview
```

La salida estática queda en `dist/` para servir desde la raíz del dominio. No se ha publicado.

## Editar el contenido

La identidad, los destinos, los proyectos, la experiencia, las capacidades y los datos de ejemplo están en [src/data/portfolio.ts](src/data/portfolio.ts). Actualiza también los metadatos de [index.html](index.html) si cambia la identidad. Al definir un dominio público configura `og:image` con la URL completa de la vista previa.

El monitor presenta `stack` y `extra` en tres páginas. El scroll cambia la página en ambos sentidos. Con movimiento reducido se muestran todas las páginas en el flujo normal.

- La ficha de [Menova](https://menova-frontend.vercel.app/) está en `freelance`, junto a los demás proyectos. [El repositorio](https://github.com/relativitydev3/Menova) devolvió HTTP 404 sin sesión. El campo `codePublic` controla el aviso de acceso.
- Las direcciones de cada sitio y repositorio, las tecnologías y la descripción se editan en `freelance`. Las seis ilustraciones SVG se generan en [Projects.tsx](src/Projects.tsx) según el campo `art`.
- **Voz.** El registro de Guarne es ficticio. El botón permite alternar entre la transcripción y los campos. La cifra de más de 200 llamadas diarias procede del dato histórico aportado para el CV. Para ocultarla cambia `voice.showVolume` a `false`. No se inician llamadas.
- **Mercados.** La serie, el umbral y el último valor son ficticios. El ejemplo ilustra una señal que falla al compararla con el siguiente dato. No opera con dinero real.
- En «Hablemos», `email` y `phone` generan enlaces de correo y llamada. El teléfono del sitio se configura por separado del que aparece en el CV.
- Para actualizar la descarga, reemplaza [public/Johan-Rojas-CV.pdf](public/Johan-Rojas-CV.pdf). Si cambia el nombre del archivo, ajusta también `cv`. Al publicar el sitio, el PDF completo quedará disponible para cualquier visitante.

## Escena, animación y accesibilidad

[App.tsx](src/App.tsx) monta una única instancia de Lenis en escritorio y la sincroniza con el ticker de GSAP. La sección usa posición sticky durante 4,5 alturas de ventana. ScrollTrigger controla el recorrido y el cambio de página reversible. En pantallas estrechas se fija un panel de lectura durante el cambio de páginas. [Scene.tsx](src/scene/Scene.tsx) se importa aparte y utiliza un único Canvas de React Three Fiber con Suspense y límites de error.

- La carga mide fases reales. Empieza en 0 %, presenta la imagen al 25 %, comprueba el GLB al 55 %, configura el rig al 80 % y llega al 100 % con el primer render. Con caché pueden omitirse pasos visibles. No se bloquea el scroll. **Saltar intro**, un fallo o cinco segundos de espera en la portada activan la vista estática.
- La portada coloca el avatar a la derecha desde 1000 px de ancho con una relación de aspecto mínima de 6:5. Si quedan menos de 560 px de alto, conserva ese encuadre y deja el stack en el flujo normal. En pantallas estrechas el personaje va debajo del texto. El DPR se limita a 1 en compacto y 1,5 en escritorio. Con movimiento reducido o sin WebGL2 se muestra [studio.webp](public/studio.webp). Si la imagen falla, se utiliza la [ilustración SVG](public/studio.svg).
- El control de pausa detiene el movimiento continuo. Puedes seguir navegando con el scroll y los enlaces. El render se suspende fuera del tramo visible y en pestañas ocultas. El menú móvil admite Escape y foco por teclado.

## Avatar y herramientas

El personaje de gafas es una propuesta original editable, sin referencia fotográfica. Están incluidos el [archivo Blender](art/johan.blend), el [GLB estándar](public/models/johan.glb), el [generador](tools/blender/build_avatar.py) y la [guía de arte y sustitución](docs/arte.md). La guía conserva también el texto opcional para Meshy o Rodin. No se usaron proveedores de generación.

Para reconstruir desde la raíz, con Blender 4.5.4 LTS disponible en el PATH, ejecuta lo siguiente. El script guarda copias previas en `art/backups/`, excluidas de Git.

```powershell
blender --background --factory-startup --python-exit-code 1 --python tools/blender/build_avatar.py
```

En el equipo de desarrollo se usaron herramientas portátiles en la carpeta temporal. Si siguen disponibles, estos comandos de PowerShell reproducen la exportación y la validación en un proyecto Godot aislado.

```powershell
$tools = Join-Path $env:TEMP 'jr-portfolio-tools'
& "$tools\blender-4.5.4-windows-x64\blender.exe" --background --factory-startup --python-exit-code 1 --python tools/blender/build_avatar.py
& .\tools\godot\check.ps1 -Godot "$tools\Godot_v4.5.1-stable_win64_console.exe"
```

Para instalar otro personaje, reemplaza el GLB y ajusta `avatarUrl`, los alias y los ejes en [avatar.config.ts](src/scene/avatar.config.ts). Mantén el esqueleto separado de la escena. La pose de trabajo es sentada y la acción adicional `DePie` se guarda solo en Blender. Para Godot copia el GLB al proyecto, abre la escena importada y revisa `Skeleton3D` y `AnimationPlayer`. Los muebles y la iluminación se crean en Three.js.

| Acción del GLB | Duración | Control |
| --- | ---: | --- |
| Intro | 1,20 s | Cabeza, una vez |
| Idle | 5,00 s | Columna y cuello en bucle |
| Typing | 2,40 s | Muñecas y dedos en bucle |
| Blink | 0,15 s | Párpados a intervalos irregulares |
| BrowRaise | 0,55 s | Ceja izquierda al pasar por el rostro |

## Repetir las pruebas visuales

Con `npm run dev` activo en otra terminal, instala el navegador de prueba si hace falta.

```powershell
$env:PLAYWRIGHT_SKIP_BROWSER_GC = '1'
npx playwright install chromium --only-shell
npm run check:browser
```

Para verificar la compilación ya servida con `npm run preview`, en otra terminal usa el puerto de vista previa.

```powershell
$env:BASE_URL = 'http://localhost:4173/'
npm run check:browser
```

[tools/browser.mjs](tools/browser.mjs) guarda las [capturas](docs/recorrido) de las cinco secciones. Para repetir un caso usa `npm run check:browser -- 390`. También puedes elegir `1534`, `1440`, `1366`, `768`, `reduce` o `fallback`. La variable `CAPTURES` cambia la carpeta y `npm run check:browser -- video` genera la [grabación de escritorio](docs/recorrido/scroll.webm). Los archivos en docs/capturas corresponden a una versión anterior.

### Revisión del recorrido

El desplazamiento pasa del [perfil](docs/recorrido/1440-perfil.png) al [plano sobre el hombro](docs/recorrido/1440-hombro.png) y al [monitor con el stack](docs/recorrido/1440-monitor.png).

| Ventana | Capturas |
| --- | --- |
| 1534 × 696 al 125 % | [Inicio](docs/recorrido/1534-inicio.png) · [Stack](docs/recorrido/1534-stack.png) · [Freelance](docs/recorrido/1534-proyectos.png) |
| 1440 × 900 | [Inicio](docs/recorrido/1440-inicio.png) · [Stack](docs/recorrido/1440-stack.png) · [Experiencia](docs/recorrido/1440-experiencia.png) · [Freelance](docs/recorrido/1440-proyectos.png) · [Contacto](docs/recorrido/1440-contacto.png) |
| 1366 × 768 | [Stack](docs/recorrido/1366-stack.png) · [Enlaces de los proyectos](docs/recorrido/1366-proyectos.png) |
| 768 × 1024 | [Inicio](docs/recorrido/768-inicio.png) · [Experiencia](docs/recorrido/768-experiencia.png) |
| 390 × 844 | [Lenguajes](docs/recorrido/390-inicio.png) · [Freelance](docs/recorrido/390-proyectos.png) · [Contacto](docs/recorrido/390-contacto.png) |
| Vista estática | [Movimiento reducido](docs/recorrido/reduce-inicio.png) · [Sin WebGL2](docs/recorrido/fallback-inicio.png) |

Las pruebas de Chromium comprueban el orden de los enlaces, el foco tras navegar, el historial, la recarga en `#proyectos`, los detalles opcionales, el encuadre del stack al acercar y alejar la cámara y los errores de consola. También validan los destinos de los proyectos, el correo y el teléfono, y comparan las dos descargas con el archivo local byte por byte. Los tamaños son ventanas emuladas.

## Tamaños, procedencia y licencias

| Recurso medido | Tamaño |
| --- | ---: |
| GLB sin compresión adicional | 3 210 604 bytes |
| Fuente .blend | 1 425 184 bytes |
| Vista previa WebP de 1440 × 900 | 85 558 bytes |
| CV en PDF, bajo demanda | 335 970 bytes |
| JavaScript inicial | 386,55 kB, 130,17 kB gzip |
| JavaScript 3D diferido | 1 014,65 kB, 271,36 kB gzip |
| CSS | 18,17 kB, 5,05 kB gzip |

La textura del paisaje se genera localmente a 1536 × 768 para cubrir la ventana panorámica sin repetir edificios. La pantalla usa 2048 × 1024 en el recorrido de escritorio y 1024 × 512 en la vista compacta y las sombras 128 × 128. No hay texturas, modelos, iconos ni fuentes descargados de terceros. El monograma, los dibujos, el personaje, los escenarios y los datos ficticios se crearon para este repositorio. El contenido profesional procede del encargo de Johan. No se añade una licencia de redistribución para la identidad y los recursos propios.

Dependencias comprobadas con el [archivo de bloqueo](package-lock.json). React y React DOM 19.3.1, Three.js 0.188.0, React Three Fiber 9.8.2, Drei 10.7.9 y Lenis 1.3.32 declaran licencia MIT. GSAP 3.15.1 y @gsap/react 2.1.2 usan la [licencia estándar de GSAP](https://gsap.com/standard-license). Se usaron Vite 8.4.6 y TypeScript 6.0.3. Las versiones y licencias de paquetes indirectos están registradas en el lockfile.

[Texto de bienvenida original del repositorio](docs/bienvenida-original.md)
